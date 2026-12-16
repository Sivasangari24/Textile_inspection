const getModels = require('../models/getStore');
const { buildDateRangeFilter } = require('../utils/queryHelpers');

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

exports.getNextBatchId = async (req, res, next) => {
  try {
    const nextId = await generateUniqueBatchId();
    res.json({ success: true, nextId });
  } catch (err) {
    next(err);
  }
};

exports.getProductions = async (req, res, next) => {
  try {
    const { Production } = getModels();
    const {
      search,
      status,
      fabricType,
      batchId,
      startDate,
      endDate,
      sort = '-createdAt',
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};
    if (status && status !== 'All Statuses' && status !== 'all') {
      query.status = status;
    }
    if (fabricType && fabricType !== 'All Types' && fabricType !== 'all') {
      query.fabricType = fabricType;
    }
    if (batchId && batchId !== 'all') {
      query.batchId = { $regex: batchId, $options: 'i' };
    }
    const dateRange = buildDateRangeFilter(startDate, endDate);
    if (dateRange) {
      query.productionDate = dateRange;
    }
    if (search) {
      query.$or = [
        { batchId: { $regex: search, $options: 'i' } },
        { fabricName: { $regex: search, $options: 'i' } },
        { yarnDetails: { $regex: search, $options: 'i' } },
        { color: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await Production.countDocuments(query);

    const productions = await Production.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      count: productions.length,
      total,
      data: productions,
    });
  } catch (err) {
    next(err);
  }
};

exports.getProductionById = async (req, res, next) => {
  try {
    const { Production, QualityInspection } = getModels();
    const production = await Production.findById(req.params.id).populate('createdBy', 'name email');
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
    next(err);
  }
};

exports.createProduction = async (req, res, next) => {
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

    if (!fabricName || !fabricName.trim()) {
      return res.status(400).json({ success: false, message: 'Fabric name is required' });
    }
    if (!yarnDetails || !yarnDetails.trim()) {
      return res.status(400).json({ success: false, message: 'Yarn material details are required' });
    }
    if (!quantityProduced || Number(quantityProduced) <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity produced must be greater than 0' });
    }
    if (!fabricGSM || Number(fabricGSM) < 20 || Number(fabricGSM) > 1000) {
      return res.status(400).json({ success: false, message: 'Fabric weight (GSM) must be between 20 and 1000' });
    }
    if (!color || !color.trim() || !rollWidth || !rollWidth.trim()) {
      return res.status(400).json({ success: false, message: 'Fabric colour and roll width details are required' });
    }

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
      fabricName: fabricName.trim(),
      fabricType: fabricType || 'Cotton Twill',
      yarnDetails: yarnDetails.trim(),
      yarnLotNumber: yarnLotNumber ? yarnLotNumber.trim() : '',
      productionDate: productionDate || Date.now(),
      quantityProduced: Number(quantityProduced),
      fabricGSM: Number(fabricGSM),
      color: color.trim(),
      rollWidth: rollWidth.trim(),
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
    next(err);
  }
};

exports.updateProduction = async (req, res, next) => {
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

    if (req.body.quantityProduced !== undefined) {
      req.body.quantityProduced = Number(req.body.quantityProduced);
    }
    if (req.body.fabricGSM !== undefined) {
      req.body.fabricGSM = Number(req.body.fabricGSM);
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
    next(err);
  }
};

exports.deleteProduction = async (req, res, next) => {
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
    next(err);
  }
};
