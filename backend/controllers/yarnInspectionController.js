const getModels = require('../models/getStore');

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

exports.getNextYarnId = async (req, res) => {
  try {
    const nextId = await generateUniqueYarnId();
    res.json({ success: true, nextId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getYarnInspections = async (req, res) => {
  try {
    const { YarnInspection } = getModels();
    const { search, status, yarnType, sort = '-createdAt', page = 1, limit = 50 } = req.query;

    const query = {};
    if (status && status !== 'all' && status !== 'All Statuses') {
      query.status = status;
    }
    if (yarnType && yarnType !== 'all' && yarnType !== 'All Types') {
      query.yarnType = yarnType;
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

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await YarnInspection.countDocuments(query);

    const records = await YarnInspection.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      count: records.length,
      total,
      data: records,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getYarnInspectionById = async (req, res) => {
  try {
    const { YarnInspection } = getModels();
    const record = await YarnInspection.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Yarn inspection record not found' });
    }

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createYarnInspection = async (req, res) => {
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
    } = req.body;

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

    if (!status) {
      if (Number(yarnStrength) < 14 || Number(yarnUniformity) > 16) {
        status = 'Rejected';
      } else {
        status = 'Approved';
      }
    }

    const record = await YarnInspection.create({
      yarnInspectionId,
      yarnType: yarnType || 'Ring Spun Combed',
      yarnMaterial,
      yarnCount,
      yarnColor,
      lotNumber,
      supplierName,
      supplierDetails: supplierDetails || '',
      yarnStrength: Number(yarnStrength),
      yarnUniformity: Number(yarnUniformity),
      hairinessIndex: Number(hairinessIndex) || 4.8,
      defectsObservations: defectsObservations || '',
      inspectionDate: inspectionDate || Date.now(),
      status,
      inspectorRemarks: inspectorRemarks || '',
      inspectorName: inspectorName || req.user?.name || 'Yarn QA Specialist',
      createdBy: req.user?._id || req.user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Yarn inspection record saved successfully',
      data: record,
    });
  } catch (err) {
    console.error('Create yarn inspection error:', err);
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateYarnInspection = async (req, res) => {
  try {
    const { YarnInspection } = getModels();
    let record = await YarnInspection.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Yarn inspection record not found' });
    }

    if (req.body.yarnInspectionId && req.body.yarnInspectionId.toUpperCase() !== record.yarnInspectionId) {
      const existing = await YarnInspection.findOne({ yarnInspectionId: req.body.yarnInspectionId.toUpperCase() });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Yarn inspection ID ${req.body.yarnInspectionId} already exists`,
        });
      }
      req.body.yarnInspectionId = req.body.yarnInspectionId.toUpperCase();
    }

    record = await YarnInspection.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Yarn inspection record updated successfully',
      data: record,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteYarnInspection = async (req, res) => {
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
    res.status(500).json({ success: false, message: err.message });
  }
};
