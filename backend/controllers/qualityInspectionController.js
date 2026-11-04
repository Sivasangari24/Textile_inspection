const getModels = require('../models/getStore');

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

exports.getNextInspectionId = async (req, res) => {
  try {
    const nextId = await generateUniqueInspectionId();
    res.json({ success: true, nextId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getInspections = async (req, res) => {
  try {
    const { QualityInspection } = getModels();
    const { search, result, batchId, sort = '-createdAt', page = 1, limit = 50 } = req.query;

    const query = {};
    if (result && result !== 'all' && result !== 'All Results') {
      query.result = result;
    }
    if (batchId) {
      query.batchId = batchId;
    }
    if (search) {
      query.$or = [
        { inspectionId: { $regex: search, $options: 'i' } },
        { batchId: { $regex: search, $options: 'i' } },
        { fabricName: { $regex: search, $options: 'i' } },
        { inspectorName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await QualityInspection.countDocuments(query);

    const inspections = await QualityInspection.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('productionBatch', 'batchId fabricName fabricType fabricGSM color rollWidth quantityProduced')
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      count: inspections.length,
      total,
      data: inspections,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getInspectionById = async (req, res) => {
  try {
    const { QualityInspection } = getModels();
    const inspection = await QualityInspection.findById(req.params.id);

    if (!inspection) {
      return res.status(404).json({ success: false, message: 'Inspection record not found' });
    }

    res.json({ success: true, data: inspection });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createInspection = async (req, res) => {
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
      measuredGSM,
      tensileStrength,
      colorFastness,
      shrinkagePercent,
      warpDefects,
      weftDefects,
      stainDefects,
      fourPointScore,
      result,
      qualityRemarks,
      images,
    } = req.body;

    const batch = await Production.findById(productionBatch);
    if (!batch) {
      return res.status(400).json({
        success: false,
        message: 'Selected production batch does not exist',
      });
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

    let imagePaths = [];
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (images) {
      if (Array.isArray(images)) {
        imagePaths = images;
      } else if (typeof images === 'string') {
        try {
          imagePaths = JSON.parse(images);
        } catch {
          imagePaths = [images];
        }
      }
    }

    if (!result) {
      const totalDefects = (Number(warpDefects) || 0) + (Number(weftDefects) || 0) + (Number(stainDefects) || 0);
      result = totalDefects > 15 || Number(fourPointScore) > 28 ? 'Fail' : 'Pass';
    }

    const inspection = await QualityInspection.create({
      inspectionId,
      productionBatch: batch._id,
      batchId,
      fabricName,
      fabricType,
      inspectionDate: inspectionDate || Date.now(),
      inspectorName: inspectorName || req.user?.name || 'Lead Inspector',
      fabricLengthInspected: Number(fabricLengthInspected),
      measuredGSM: Number(measuredGSM),
      tensileStrength: Number(tensileStrength) || 320,
      colorFastness: Number(colorFastness) || 4.5,
      shrinkagePercent: Number(shrinkagePercent) || 1.8,
      warpDefects: Number(warpDefects) || 0,
      weftDefects: Number(weftDefects) || 0,
      stainDefects: Number(stainDefects) || 0,
      fourPointScore: Number(fourPointScore) || 12,
      result,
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
    console.error('Create inspection error:', err);
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateInspection = async (req, res) => {
  try {
    const { QualityInspection } = getModels();
    let inspection = await QualityInspection.findById(req.params.id);
    if (!inspection) {
      return res.status(404).json({ success: false, message: 'Inspection record not found' });
    }

    if (req.body.inspectionId && req.body.inspectionId.toUpperCase() !== inspection.inspectionId) {
      const existing = await QualityInspection.findOne({ inspectionId: req.body.inspectionId.toUpperCase() });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Inspection ID ${req.body.inspectionId} already exists`,
        });
      }
      req.body.inspectionId = req.body.inspectionId.toUpperCase();
    }

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      req.body.images = [...(inspection.images || []), ...newImages];
    }

    inspection = await QualityInspection.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Inspection record updated successfully',
      data: inspection,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteInspection = async (req, res) => {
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
    res.status(500).json({ success: false, message: err.message });
  }
};
