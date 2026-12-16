const getModels = require('../models/getStore');
const { buildDateRangeFilter, parseImagesPayload } = require('../utils/queryHelpers');

const generateUniqueYarnId = async () => {
  const { YarnInspection } = getModels();
  const year = new Date().getFullYear();
  const count = await YarnInspection.countDocuments();
  const sequence = String(count + 1).padStart(4, '0');
  const candidateId = `YARN-${year}-${sequence}`;

  const exists = await YarnInspection.findOne({ yarnInspectionId: candidateId });
  if (exists) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `YARN-${year}-${randomSuffix}`;
  }
  return candidateId;
};

exports.getNextYarnId = async (req, res, next) => {
  try {
    const nextId = await generateUniqueYarnId();
    res.json({ success: true, nextId });
  } catch (err) {
    next(err);
  }
};

exports.getYarnInspections = async (req, res, next) => {
  try {
    const { YarnInspection } = getModels();
    const {
      search,
      status,
      yarnType,
      lotNumber,
      startDate,
      endDate,
      sort = '-createdAt',
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};
    if (status && status !== 'all' && status !== 'All Statuses') {
      query.status = status;
    }
    if (yarnType && yarnType !== 'all' && yarnType !== 'All Types') {
      query.yarnType = yarnType;
    }
    if (lotNumber && lotNumber !== 'all') {
      query.lotNumber = { $regex: lotNumber, $options: 'i' };
    }
    const dateRange = buildDateRangeFilter(startDate, endDate);
    if (dateRange) {
      query.inspectionDate = dateRange;
    }
    if (search) {
      query.$or = [
        { yarnInspectionId: { $regex: search, $options: 'i' } },
        { yarnMaterial: { $regex: search, $options: 'i' } },
        { yarnCount: { $regex: search, $options: 'i' } },
        { lotNumber: { $regex: search, $options: 'i' } },
        { supplierName: { $regex: search, $options: 'i' } },
        { inspectorName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await YarnInspection.countDocuments(query);

    const records = await YarnInspection.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      count: records.length,
      total,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

exports.getYarnInspectionById = async (req, res, next) => {
  try {
    const { YarnInspection } = getModels();
    const record = await YarnInspection.findById(req.params.id).populate('createdBy', 'name email');
    if (!record) {
      return res.status(404).json({ success: false, message: 'Yarn inspection record not found' });
    }

    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

exports.createYarnInspection = async (req, res, next) => {
  try {
    const { YarnInspection } = getModels();
    let {
      yarnInspectionId,
      yarnType,
      yarnMaterial,
      yarnCount,
      yarnColor,
      lotNumber,
      supplierName,
      supplierDetails,
      yarnStrength,
      yarnUniformity,
      hairinessIndex,
      defectsObservations,
      inspectionDate,
      status,
      inspectorRemarks,
      inspectorName,
      images,
    } = req.body;

    // Strict server-side validation
    if (!yarnMaterial || !yarnMaterial.trim()) {
      return res.status(400).json({ success: false, message: 'Yarn material composition is required' });
    }
    if (!yarnCount || !yarnCount.trim()) {
      return res.status(400).json({ success: false, message: 'Yarn count is required' });
    }
    if (!yarnColor || !yarnColor.trim()) {
      return res.status(400).json({ success: false, message: 'Yarn colour is required' });
    }
    if (!lotNumber || !lotNumber.trim()) {
      return res.status(400).json({ success: false, message: 'Yarn lot/batch number is required' });
    }
    if (!supplierName || !supplierName.trim()) {
      return res.status(400).json({ success: false, message: 'Supplier name is required' });
    }
    if (yarnStrength === undefined || yarnStrength === '' || Number(yarnStrength) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid recorded yarn strength (RKM / cN/tex) is required' });
    }
    if (yarnUniformity === undefined || yarnUniformity === '' || Number(yarnUniformity) < 0) {
      return res.status(400).json({ success: false, message: 'Valid recorded yarn uniformity (CVm%) is required' });
    }
    if (!inspectorName || !inspectorName.trim()) {
      return res.status(400).json({ success: false, message: 'Inspector name is required' });
    }

    // Collect uploaded images from Multer + any valid existing upload references
    const uploadedPaths = req.files && req.files.length > 0
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    const retainedPaths = parseImagesPayload(images).filter((p) => p.startsWith('/uploads/'));
    const imagePaths = [...retainedPaths, ...uploadedPaths];

    if (imagePaths.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one yarn inspection image (JPG, JPEG, PNG, or WEBP) is mandatory.',
      });
    }

    if (!yarnInspectionId || yarnInspectionId.trim() === '') {
      yarnInspectionId = await generateUniqueYarnId();
    } else {
      yarnInspectionId = yarnInspectionId.trim().toUpperCase();
      const existing = await YarnInspection.findOne({ yarnInspectionId });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Yarn inspection ID ${yarnInspectionId} already exists. Please choose a unique ID.`,
        });
      }
    }

    const validStatus = ['Approved', 'Rejected', 'Pending'].includes(status) ? status : 'Pending';

    const record = await YarnInspection.create({
      yarnInspectionId,
      yarnType: yarnType || 'Ring Spun Combed',
      yarnMaterial: yarnMaterial.trim(),
      yarnCount: yarnCount.trim(),
      yarnColor: yarnColor.trim(),
      lotNumber: lotNumber.trim(),
      supplierName: supplierName.trim(),
      supplierDetails: supplierDetails ? supplierDetails.trim() : '',
      yarnStrength: Number(yarnStrength),
      yarnUniformity: Number(yarnUniformity),
      hairinessIndex: hairinessIndex !== undefined && hairinessIndex !== '' ? Number(hairinessIndex) : 0,
      defectsObservations: defectsObservations ? defectsObservations.trim() : '',
      inspectionDate: inspectionDate || Date.now(),
      status: validStatus,
      inspectorRemarks: inspectorRemarks ? inspectorRemarks.trim() : '',
      inspectorName: inspectorName.trim(),
      images: imagePaths,
      createdBy: req.user?._id || req.user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Yarn inspection record saved successfully',
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateYarnInspection = async (req, res, next) => {
  try {
    const { YarnInspection } = getModels();
    let record = await YarnInspection.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Yarn inspection record not found' });
    }

    const updates = { ...req.body };

    if (updates.yarnInspectionId && updates.yarnInspectionId.toUpperCase() !== record.yarnInspectionId) {
      const existing = await YarnInspection.findOne({ yarnInspectionId: updates.yarnInspectionId.toUpperCase() });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Yarn inspection ID ${updates.yarnInspectionId} already exists`,
        });
      }
      updates.yarnInspectionId = updates.yarnInspectionId.toUpperCase();
    }

    if (updates.yarnStrength !== undefined && updates.yarnStrength !== '') {
      updates.yarnStrength = Number(updates.yarnStrength);
    }
    if (updates.yarnUniformity !== undefined && updates.yarnUniformity !== '') {
      updates.yarnUniformity = Number(updates.yarnUniformity);
    }
    if (updates.hairinessIndex !== undefined && updates.hairinessIndex !== '') {
      updates.hairinessIndex = Number(updates.hairinessIndex);
    }

    // Preserve retained images and append newly uploaded images
    const retainedImages = updates.images !== undefined
      ? parseImagesPayload(updates.images).filter((p) => p.startsWith('/uploads/'))
      : (record.images || []);
    const newImages = req.files && req.files.length > 0
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    updates.images = [...retainedImages, ...newImages];

    // If the record previously had images, ensure at least 1 remains when edited
    if ((record.images && record.images.length > 0) && updates.images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one yarn inspection image must remain attached.',
      });
    }

    record = await YarnInspection.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Yarn inspection record updated successfully',
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteYarnInspection = async (req, res, next) => {
  try {
    const { YarnInspection } = getModels();
    const record = await YarnInspection.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Yarn inspection record not found' });
    }

    await record.deleteOne();

    res.json({
      success: true,
      message: 'Yarn inspection record deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
