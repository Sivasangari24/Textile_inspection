const getModels = require('../models/getStore');

const generateUniqueBatchId = async () => {
  const { Production } = getModels();
  const year = new Date().getFullYear();
  const count = await Production.countDocuments();
  const sequence = String(count + 1).padStart(4, '0');
  const candidateId = `BATCH-${year}-${sequence}`;

  const exists = await Production.findOne({ batchId: candidateId });
  if (exists) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `BATCH-${year}-${randomSuffix}`;
  }
  return candidateId;
};

exports.getNextBatchId = async (req, res) => {
  try {
    const nextId = await generateUniqueBatchId();
    res.json({ success: true, nextId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProductions = async (req, res) => {
  try {
    const { Production } = getModels();
    const { search, status, fabricType, sort = '-createdAt', page = 1, limit = 50 } = req.query;

    const query = {};
    if (status && status !== 'All Statuses' && status !== 'all') {
      query.status = status;
    }
    if (fabricType && fabricType !== 'All Types' && fabricType !== 'all') {
      query.fabricType = fabricType;
    }
    if (search) {
      query.$or = [
        { batchId: { $regex: search, $options: 'i' } },
        { fabricName: { $regex: search, $options: 'i' } },
        { yarnDetails: { $regex: search, $options: 'i' } },
        { color: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Production.countDocuments(query);

    const productions = await Production.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      count: productions.length,
      total,
      data: productions,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProductionById = async (req, res) => {
  try {
    const { Production, QualityInspection } = getModels();
    const production = await Production.findById(req.params.id);
    if (!production) {
      return res.status(404).json({ success: false, message: 'Production record not found' });
    }

    const inspections = await QualityInspection.find({ productionBatch: production._id });

    res.json({
      success: true,
      data: production,
      inspections,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createProduction = async (req, res) => {
  try {
    const { Production } = getModels();
    let {
      batchId,
      fabricName,
      fabricType,
      yarnDetails,
      yarnLotNumber,
      productionDate,
      quantityProduced,
      fabricGSM,
      color,
      rollWidth,
      status,
      loomMachineNo,
      productionSupervisor,
      remarks,
    } = req.body;

    if (!batchId || batchId.trim() === '') {
      batchId = await generateUniqueBatchId();
    } else {
      batchId = batchId.trim().toUpperCase();
      const existing = await Production.findOne({ batchId });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Production Batch ID ${batchId} already exists. Please choose a unique batch ID.`,
        });
      }
    }

    const production = await Production.create({
      batchId,
      fabricName,
      fabricType,
      yarnDetails,
      yarnLotNumber,
      productionDate: productionDate || Date.now(),
      quantityProduced: Number(quantityProduced),
      fabricGSM: Number(fabricGSM),
      color,
      rollWidth,
      status: status || 'Completed',
      loomMachineNo: loomMachineNo || 'Loom-01',
      productionSupervisor: productionSupervisor || req.user?.name || '',
      remarks: remarks || '',
      createdBy: req.user?._id || req.user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Production record created successfully',
      data: production,
    });
  } catch (err) {
    console.error('Create production error:', err);
    res.status(400).json({
      success: false,
      message: err.message || 'Error creating production record',
    });
  }
};

exports.updateProduction = async (req, res) => {
  try {
    const { Production } = getModels();
    let production = await Production.findById(req.params.id);
    if (!production) {
      return res.status(404).json({ success: false, message: 'Production record not found' });
    }

    if (req.body.batchId && req.body.batchId.toUpperCase() !== production.batchId) {
      const existing = await Production.findOne({ batchId: req.body.batchId.toUpperCase() });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Batch ID ${req.body.batchId} is already in use by another record`,
        });
      }
      req.body.batchId = req.body.batchId.toUpperCase();
    }

    production = await Production.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Production record updated successfully',
      data: production,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteProduction = async (req, res) => {
  try {
    const { Production, QualityInspection } = getModels();
    const production = await Production.findById(req.params.id);
    if (!production) {
      return res.status(404).json({ success: false, message: 'Production record not found' });
    }

    await QualityInspection.deleteMany({ productionBatch: production._id });
    await production.deleteOne();

    res.json({
      success: true,
      message: 'Production record and associated inspections deleted successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
