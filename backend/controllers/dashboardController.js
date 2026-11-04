const getModels = require('../models/getStore');

exports.getDashboardStats = async (req, res) => {
  try {
    const { Production, QualityInspection, YarnInspection } = getModels();

    const [
      totalProductionBatches,
      totalFabricInspections,
      totalYarnInspections,
      fabricPassCount,
      fabricFailCount,
      yarnApprovedCount,
      yarnRejectedCount,
      yarnPendingCount,
      recentProductions,
      recentFabricInspections,
      recentYarnInspections,
    ] = await Promise.all([
      Production.countDocuments(),
      QualityInspection.countDocuments(),
      YarnInspection.countDocuments(),
      QualityInspection.countDocuments({ result: 'Pass' }),
      QualityInspection.countDocuments({ result: 'Fail' }),
      YarnInspection.countDocuments({ status: 'Approved' }),
      YarnInspection.countDocuments({ status: 'Rejected' }),
      YarnInspection.countDocuments({ status: 'Pending' }),
      Production.find().sort('-createdAt').limit(5),
      QualityInspection.find().sort('-createdAt').limit(5),
      YarnInspection.find().sort('-createdAt').limit(5),
    ]);

    // Calculate production volume
    const allBatches = await Production.find();
    const totalProductionMeters = allBatches.reduce((acc, b) => acc + (Number(b.quantityProduced) || 0), 0);
    const avgFabricGSM = allBatches.length > 0
      ? Math.round(allBatches.reduce((acc, b) => acc + (Number(b.fabricGSM) || 0), 0) / allBatches.length)
      : 0;

    // Calculate defect telemetry
    const allFabricInspections = await QualityInspection.find();
    const defectDistribution = {
      totalWarpDefects: allFabricInspections.reduce((acc, f) => acc + (Number(f.warpDefects) || 0), 0),
      totalWeftDefects: allFabricInspections.reduce((acc, f) => acc + (Number(f.weftDefects) || 0), 0),
      totalStainDefects: allFabricInspections.reduce((acc, f) => acc + (Number(f.stainDefects) || 0), 0),
    };

    // Fabric types breakdown
    const fabricTypeMap = {};
    allBatches.forEach((b) => {
      fabricTypeMap[b.fabricType] = (fabricTypeMap[b.fabricType] || 0) + (Number(b.quantityProduced) || 0);
    });
    const fabricTypeBreakdown = Object.keys(fabricTypeMap).map((k) => ({
      _id: k,
      totalMeters: fabricTypeMap[k],
    }));

    // Combined recent activities
    const activities = [
      ...recentFabricInspections.map((f) => ({
        id: f._id,
        type: 'FABRIC_INSPECTION',
        title: `Fabric Inspection ${f.inspectionId}`,
        subtitle: `${f.fabricName} (${f.batchId}) - ${f.result}`,
        status: f.result,
        date: f.inspectionDate || f.createdAt,
        inspector: f.inspectorName,
      })),
      ...recentYarnInspections.map((y) => ({
        id: y._id,
        type: 'YARN_INSPECTION',
        title: `Yarn Inspection ${y.yarnInspectionId}`,
        subtitle: `${y.yarnCount} ${y.yarnMaterial} (${y.supplierName})`,
        status: y.status,
        date: y.inspectionDate || y.createdAt,
        inspector: y.inspectorName,
      })),
      ...recentProductions.map((p) => ({
        id: p._id,
        type: 'PRODUCTION_BATCH',
        title: `Production Batch ${p.batchId}`,
        subtitle: `${p.fabricName} - ${p.quantityProduced} Meters`,
        status: p.status,
        date: p.productionDate || p.createdAt,
        inspector: p.productionSupervisor || 'Production Line',
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    res.json({
      success: true,
      data: {
        summary: {
          totalProductionBatches,
          totalFabricInspections,
          totalYarnInspections,
          approvedInspections: fabricPassCount + yarnApprovedCount,
          rejectedInspections: fabricFailCount + yarnRejectedCount,
          fabricPassCount,
          fabricFailCount,
          yarnApprovedCount,
          yarnRejectedCount,
          yarnPendingCount,
          totalProductionMeters,
          avgFabricGSM,
        },
        charts: {
          defectDistribution,
          fabricTypeBreakdown,
        },
        recentProductions,
        recentActivities: activities,
      },
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
