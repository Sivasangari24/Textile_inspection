const getModels = require('../models/getStore');
const { buildDateRangeFilter, parseImagesPayload } = require('../utils/queryHelpers');
const { calculateASTMFourPoint } = require('../utils/astmCalculator');

const generateUniqueInspectionId = async () => {
  const { QualityInspection } = getModels();
  const year = new Date().getFullYear();
  const count = await QualityInspection.countDocuments();
  const sequence = String(count + 1).padStart(4, '0');
  const candidateId = `INSP-${year}-${sequence}`;

  const exists = await QualityInspection.findOne({ inspectionId: candidateId });
  if (exists) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `INSP-${year}-${randomSuffix}`;
  }
  return candidateId;
};

exports.getNextInspectionId = async (req, res, next) => {
  try {
    const nextId = await generateUniqueInspectionId();
    res.json({ success: true, nextId });
  } catch (err) {
    next(err);
  }
};

exports.getInspections = async (req, res, next) => {
  try {
    const { QualityInspection } = getModels();
    const {
      search,
      result,
      batchId,
      startDate,
      endDate,
      sort = '-createdAt',
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};
    if (result && result !== 'all' && result !== 'All Results') {
      query.result = result;
    }
    if (batchId && batchId !== 'all') {
      query.batchId = batchId;
    }
    const dateRange = buildDateRangeFilter(startDate, endDate);
    if (dateRange) {
      query.inspectionDate = dateRange;
    }
    if (search) {
      query.$or = [
        { inspectionId: { $regex: search, $options: 'i' } },
        { batchId: { $regex: search, $options: 'i' } },
        { fabricName: { $regex: search, $options: 'i' } },
        { inspectorName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await QualityInspection.countDocuments(query);

    const inspections = await QualityInspection.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('productionBatch', 'batchId fabricName fabricType fabricGSM color rollWidth quantityProduced')
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      count: inspections.length,
      total,
      data: inspections,
    });
  } catch (err) {
    next(err);
  }
};

exports.getInspectionById = async (req, res, next) => {
  try {
    const { QualityInspection } = getModels();
    const inspection = await QualityInspection.findById(req.params.id)
      .populate('productionBatch', 'batchId fabricName fabricType fabricGSM color rollWidth quantityProduced')
      .populate('createdBy', 'name email');

    if (!inspection) {
      return res.status(404).json({ success: false, message: 'Inspection record not found' });
    }

    res.json({ success: true, data: inspection });
  } catch (err) {
    next(err);
  }
};

exports.createInspection = async (req, res, next) => {
  try {
    const { QualityInspection, Production } = getModels();
    let {
      inspectionId,
      productionBatch,
      batchId,
      fabricName,
      fabricType,
      inspectionDate,
      inspectorName,
      fabricLengthInspected,
      fabricWidthInches,
      measuredGSM,
      tensileStrength,
      colorFastness,
      shrinkagePercent,
      warpDefects,
      weftDefects,
      stainDefects,
      defects1Pt,
      defects2Pt,
      defects3Pt,
      defects4Pt,
      maxAllowedScore,
      maxShrinkageLimit,
      minColorFastnessLimit,
      result,
      qualityRemarks,
      images,
    } = req.body;

    if (!productionBatch) {
      return res.status(400).json({ success: false, message: 'Production batch selection is required' });
    }

    const batch = await Production.findById(productionBatch);
    if (!batch) {
      return res.status(400).json({
        success: false,
        message: 'Selected production batch does not exist',
      });
    }

    if (!inspectorName || !inspectorName.trim()) {
      return res.status(400).json({ success: false, message: 'Inspector name is required' });
    }
    if (!fabricLengthInspected || Number(fabricLengthInspected) <= 0) {
      return res.status(400).json({ success: false, message: 'Inspected fabric length must be greater than 0' });
    }
    if (!measuredGSM || Number(measuredGSM) < 10) {
      return res.status(400).json({ success: false, message: 'Measured GSM must be at least 10' });
    }
    if (!tensileStrength || Number(tensileStrength) <= 0) {
      return res.status(400).json({ success: false, message: 'Recorded tensile strength (N) is required' });
    }
    if (colorFastness === undefined || colorFastness === '' || Number(colorFastness) < 1 || Number(colorFastness) > 5) {
      return res.status(400).json({ success: false, message: 'Color fastness grade must be between 1 and 5' });
    }
    if (shrinkagePercent === undefined || shrinkagePercent === '' || Number(shrinkagePercent) < 0) {
      return res.status(400).json({ success: false, message: 'Recorded shrinkage percentage is required' });
    }

    if (!batchId) batchId = batch.batchId;
    if (!fabricName) fabricName = batch.fabricName;
    if (!fabricType) fabricType = batch.fabricType;

    if (!inspectionId || inspectionId.trim() === '') {
      inspectionId = await generateUniqueInspectionId();
    } else {
      inspectionId = inspectionId.trim().toUpperCase();
      const existing = await QualityInspection.findOne({ inspectionId });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Inspection ID ${inspectionId} already exists. Please provide a unique ID.`,
        });
      }
    }

    // Handle uploaded files from Multer + existing/retained paths
    const uploadedPaths = req.files && req.files.length > 0
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    const retainedPaths = parseImagesPayload(images).filter((p) => p.startsWith('/uploads/'));
    const imagePaths = [...retainedPaths, ...uploadedPaths];

    // Server-side ASTM D5430 4-Point Calculation
    const astm = calculateASTMFourPoint({
      fabricLengthInspected,
      fabricWidthInches: fabricWidthInches || 58,
      defects1Pt,
      defects2Pt,
      defects3Pt,
      defects4Pt,
      maxAllowedScore,
      maxShrinkageLimit,
      minColorFastnessLimit,
      shrinkagePercent,
      colorFastness,
    });

    const finalResult = result === 'Pass' || result === 'Fail' ? result : astm.calculatedResult;

    const inspection = await QualityInspection.create({
      inspectionId,
      productionBatch: batch._id,
      batchId,
      fabricName,
      fabricType,
      inspectionDate: inspectionDate || Date.now(),
      inspectorName: inspectorName.trim(),
      fabricLengthInspected: Number(fabricLengthInspected),
      fabricWidthInches: Number(fabricWidthInches) || 58,
      measuredGSM: Number(measuredGSM),
      tensileStrength: Number(tensileStrength),
      colorFastness: Number(colorFastness),
      shrinkagePercent: Number(shrinkagePercent),
      warpDefects: Number(warpDefects) || 0,
      weftDefects: Number(weftDefects) || 0,
      stainDefects: Number(stainDefects) || 0,
      defects1Pt: Number(defects1Pt) || 0,
      defects2Pt: Number(defects2Pt) || 0,
      defects3Pt: Number(defects3Pt) || 0,
      defects4Pt: Number(defects4Pt) || 0,
      totalPenaltyPoints: astm.totalPenaltyPoints,
      fourPointScore: astm.fourPointScore,
      maxAllowedScore: astm.maxAllowedScore,
      maxShrinkageLimit: astm.maxShrinkageLimit,
      minColorFastnessLimit: astm.minColorFastnessLimit,
      result: finalResult,
      qualityRemarks: qualityRemarks || '',
      images: imagePaths,
      createdBy: req.user?._id || req.user?.id,
    });

    if (batch.status === 'Planned' || batch.status === 'Completed') {
      batch.status = 'Under Inspection';
      if (batch.save) await batch.save();
    }

    res.status(201).json({
      success: true,
      message: 'Quality inspection record saved successfully',
      data: inspection,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateInspection = async (req, res, next) => {
  try {
    const { QualityInspection, Production } = getModels();
    let inspection = await QualityInspection.findById(req.params.id);
    if (!inspection) {
      return res.status(404).json({ success: false, message: 'Inspection record not found' });
    }

    const updates = { ...req.body };

    if (updates.inspectionId && updates.inspectionId.toUpperCase() !== inspection.inspectionId) {
      const existing = await QualityInspection.findOne({ inspectionId: updates.inspectionId.toUpperCase() });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Inspection ID ${updates.inspectionId} already exists`,
        });
      }
      updates.inspectionId = updates.inspectionId.toUpperCase();
    }

    if (updates.productionBatch && String(updates.productionBatch) !== String(inspection.productionBatch)) {
      const batch = await Production.findById(updates.productionBatch);
      if (!batch) {
        return res.status(400).json({ success: false, message: 'Selected production batch does not exist' });
      }
      updates.batchId = batch.batchId;
      updates.fabricName = batch.fabricName;
      updates.fabricType = batch.fabricType;
    }

    // Parse numeric fields cleanly (FormData transmits numbers as strings)
    const numericFields = [
      'fabricLengthInspected',
      'fabricWidthInches',
      'measuredGSM',
      'tensileStrength',
      'colorFastness',
      'shrinkagePercent',
      'warpDefects',
      'weftDefects',
      'stainDefects',
      'defects1Pt',
      'defects2Pt',
      'defects3Pt',
      'defects4Pt',
      'maxAllowedScore',
      'maxShrinkageLimit',
      'minColorFastnessLimit',
    ];
    numericFields.forEach((field) => {
      if (updates[field] !== undefined && updates[field] !== '') {
        updates[field] = Number(updates[field]);
      }
    });

    // Recompute ASTM 4-Point metrics server-side
    const astm = calculateASTMFourPoint({
      fabricLengthInspected: updates.fabricLengthInspected ?? inspection.fabricLengthInspected,
      fabricWidthInches: updates.fabricWidthInches ?? inspection.fabricWidthInches,
      defects1Pt: updates.defects1Pt ?? inspection.defects1Pt,
      defects2Pt: updates.defects2Pt ?? inspection.defects2Pt,
      defects3Pt: updates.defects3Pt ?? inspection.defects3Pt,
      defects4Pt: updates.defects4Pt ?? inspection.defects4Pt,
      maxAllowedScore: updates.maxAllowedScore ?? inspection.maxAllowedScore,
      maxShrinkageLimit: updates.maxShrinkageLimit ?? inspection.maxShrinkageLimit,
      minColorFastnessLimit: updates.minColorFastnessLimit ?? inspection.minColorFastnessLimit,
      shrinkagePercent: updates.shrinkagePercent ?? inspection.shrinkagePercent,
      colorFastness: updates.colorFastness ?? inspection.colorFastness,
    });
    updates.totalPenaltyPoints = astm.totalPenaltyPoints;
    updates.fourPointScore = astm.fourPointScore;

    // Handle existing + newly uploaded files cleanly
    const retainedImages = updates.images !== undefined
      ? parseImagesPayload(updates.images).filter((p) => p.startsWith('/uploads/'))
      : (inspection.images || []);
    const newImages = req.files && req.files.length > 0
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    updates.images = [...retainedImages, ...newImages];

    inspection = await QualityInspection.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Inspection record updated successfully',
      data: inspection,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteInspection = async (req, res, next) => {
  try {
    const { QualityInspection } = getModels();
    const inspection = await QualityInspection.findById(req.params.id);
    if (!inspection) {
      return res.status(404).json({ success: false, message: 'Inspection record not found' });
    }

    await inspection.deleteOne();

    res.json({
      success: true,
      message: 'Inspection record deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
