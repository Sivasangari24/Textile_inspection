const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Production = require('../models/Production');
const QualityInspection = require('../models/QualityInspection');
const YarnInspection = require('../models/YarnInspection');
const memoryDB = require('./memoryStore');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const seedDatabase = async () => {
  try {
    const isMongooseActive = mongoose.connection.readyState === 1;
    const targetUser = isMongooseActive ? User : memoryDB.users;
    const targetProd = isMongooseActive ? Production : memoryDB.productions;
    const targetQI = isMongooseActive ? QualityInspection : memoryDB.qualityInspections;
    const targetYarn = isMongooseActive ? YarnInspection : memoryDB.yarnInspections;

    const existingCount = await targetUser.countDocuments();
    if (existingCount > 0) {
      console.log(`[Seeder] Data store already populated (${existingCount} users).`);
      return;
    }

    console.log('[Seeder] Seeding initial textile quality management records...');

    // 1. Create Users
    const users = await targetUser.create([
      {
        name: 'Alexander Vance',
        email: 'admin@textile-qms.com',
        password: 'admin123',
        role: 'Admin',
        department: 'Textile Operations Executive',
        phone: '+1 (555) 234-5678',
      },
      {
        name: 'Elena Rostova',
        email: 'inspector@textile-qms.com',
        password: 'inspector123',
        role: 'Quality Inspector',
        department: 'Fabric Quality Assurance',
        phone: '+1 (555) 345-6789',
      },
      {
        name: 'David Chen',
        email: 'manager@textile-qms.com',
        password: 'manager123',
        role: 'Production Manager',
        department: 'Weaving & Spinning Mills',
        phone: '+1 (555) 456-7890',
      },
    ]);

    const adminUser = users[0];
    const inspectorUser = users[1];

    // 2. Create Yarn Inspection Records (Pre-Production Stage)
    await targetYarn.create([
      {
        yarnInspectionId: 'YARN-2026-0001',
        yarnType: 'Ring Spun Combed',
        yarnMaterial: '100% Long-Staple Giza Cotton',
        yarnCount: '40s Ne Compact',
        yarnColor: 'Natural Greige / Raw White',
        lotNumber: 'LOT-GZ-8821',
        supplierName: 'Nile Valley Spinners Ltd',
        supplierDetails: 'Alexandria Mill #4, ISO 9001:2015 certified',
        yarnStrength: 21.4,
        yarnUniformity: 10.8,
        hairinessIndex: 4.1,
        defectsObservations: 'Excellent twist uniformity; neps count < 15 per 1000m. Ideal for high-density shirting.',
        inspectionDate: new Date('2026-10-15'),
        status: 'Approved',
        inspectorRemarks: 'All parameters conform to Uster 5% percentile benchmark.',
        inspectorName: 'Elena Rostova',
        createdBy: inspectorUser._id,
      },
      {
        yarnInspectionId: 'YARN-2026-0002',
        yarnType: 'Ring Spun Carded',
        yarnMaterial: '100% Upland Ring-Spun Cotton',
        yarnCount: '16s Ne Coarse Ring',
        yarnColor: 'Deep Indigo Dyed',
        lotNumber: 'LOT-DN-4402',
        supplierName: 'Blue Ridge Textile Mills',
        supplierDetails: 'Greensboro Spinning Div, Lot Cert #9012',
        yarnStrength: 18.2,
        yarnUniformity: 13.5,
        hairinessIndex: 5.6,
        defectsObservations: 'Slightly elevated hairiness; acceptable for 13.5oz ring denim warp.',
        inspectionDate: new Date('2026-10-18'),
        status: 'Approved',
        inspectorRemarks: 'Passed tensile pull test; approved for denim warping beam.',
        inspectorName: 'Elena Rostova',
        createdBy: inspectorUser._id,
      },
      {
        yarnInspectionId: 'YARN-2026-0003',
        yarnType: 'Open-End Rotor',
        yarnMaterial: '65/35 Recycled Poly-Cotton Blend',
        yarnCount: '24s Ne Rotor',
        yarnColor: 'Heather Grey',
        lotNumber: 'LOT-OE-7109',
        supplierName: 'EcoThread Global Ltd',
        supplierDetails: 'Dhaka Eco Park, Batch E-19',
        yarnStrength: 13.2,
        yarnUniformity: 17.8,
        hairinessIndex: 6.9,
        defectsObservations: 'Frequent thin places and uneven tensile strength. Rotor slubs detected on test skein.',
        inspectionDate: new Date('2026-10-22'),
        status: 'Rejected',
        inspectorRemarks: 'Fails minimum RKM requirement of 15.0. High risk of warp breakage during high-speed air-jet weaving.',
        inspectorName: 'Elena Rostova',
        createdBy: inspectorUser._id,
      },
      {
        yarnInspectionId: 'YARN-2026-0004',
        yarnType: 'Filament Yarn',
        yarnMaterial: 'Grade 6A Pure Mulberry Silk',
        yarnCount: '20/22 Denier',
        yarnColor: 'Raw Pearl White',
        lotNumber: 'LOT-SLK-1090',
        supplierName: 'Hangzhou Silk Heritage Co.',
        supplierDetails: 'Zhejiang Silks Co-op, Lot #884',
        yarnStrength: 24.8,
        yarnUniformity: 8.9,
        hairinessIndex: 1.2,
        defectsObservations: 'Lustrous, high tensile elasticity with virtually zero slubs or cleanness flaws.',
        inspectionDate: new Date('2026-10-28'),
        status: 'Approved',
        inspectorRemarks: 'Premium grade. Cleared for luxury bridal satin warp.',
        inspectorName: 'Elena Rostova',
        createdBy: inspectorUser._id,
      },
      {
        yarnInspectionId: 'YARN-2026-0005',
        yarnType: 'Vortex / Air Jet',
        yarnMaterial: 'Micro-Modal / Combed Cotton 50/50',
        yarnCount: '30s Ne Air-Jet',
        yarnColor: 'Soft Lavender',
        lotNumber: 'LOT-VX-3021',
        supplierName: 'Lenzing Partner Spinning Co.',
        supplierDetails: 'Austria Mill 2, Batch 994',
        yarnStrength: 16.5,
        yarnUniformity: 12.1,
        hairinessIndex: 3.4,
        defectsObservations: 'Low pilling resistance index, test results pending moisture conditioning.',
        inspectionDate: new Date('2026-11-02'),
        status: 'Pending',
        inspectorRemarks: 'Awaiting secondary tenacity test after 24h conditioning chamber.',
        inspectorName: 'Elena Rostova',
        createdBy: inspectorUser._id,
      },
    ]);

    // 3. Create Production Batches
    const productions = await targetProd.create([
      {
        batchId: 'BATCH-2026-0001',
        fabricName: 'Premium Oxford Shirting',
        fabricType: 'Cotton Twill',
        yarnDetails: '40s Compact Ring-Spun Cotton / Giza 88',
        yarnLotNumber: 'LOT-GZ-8821',
        productionDate: new Date('2026-10-20'),
        quantityProduced: 4500,
        fabricGSM: 135,
        color: 'Classic Navy Blue',
        rollWidth: '58 inches (148 cm)',
        status: 'Completed',
        loomMachineNo: 'Air-Jet Loom #04',
        productionSupervisor: 'David Chen',
        remarks: 'Export quality roll specifications for European apparel client.',
        createdBy: adminUser._id,
      },
      {
        batchId: 'BATCH-2026-0002',
        fabricName: 'Heavyweight Selvage Denim',
        fabricType: 'Denim',
        yarnDetails: '16s Ne Ring-Spun Cotton Warp x 12s Open-End Weft',
        yarnLotNumber: 'LOT-DN-4402',
        productionDate: new Date('2026-10-24'),
        quantityProduced: 2800,
        fabricGSM: 380,
        color: 'Deep Indigo Blue',
        rollWidth: '32 inches (81 cm)',
        status: 'Under Inspection',
        loomMachineNo: 'Shuttle Loom #02 (Vintage Rapier)',
        productionSupervisor: 'David Chen',
        remarks: 'Red selvage id line on both edges, 3x1 right-hand twill weave.',
        createdBy: adminUser._id,
      },
      {
        batchId: 'BATCH-2026-0003',
        fabricName: 'Luxury Mulberry Silk Satin',
        fabricType: 'Mulberry Silk',
        yarnDetails: '20/22D Grade 6A Pure Mulberry Silk',
        yarnLotNumber: 'LOT-SLK-1090',
        productionDate: new Date('2026-10-29'),
        quantityProduced: 1200,
        fabricGSM: 85,
        color: 'Ivory Pearl White',
        rollWidth: '44 inches (112 cm)',
        status: 'Completed',
        loomMachineNo: 'Water-Jet Loom #01',
        productionSupervisor: 'David Chen',
        remarks: 'High thread density charmeuse finish for couture collection.',
        createdBy: adminUser._id,
      },
      {
        batchId: 'BATCH-2026-0004',
        fabricName: 'Organic Single Jersey Knit',
        fabricType: 'Single Jersey Knit',
        yarnDetails: '30s Ne Organic Combed Cotton',
        yarnLotNumber: 'LOT-GZ-8821',
        productionDate: new Date('2026-11-01'),
        quantityProduced: 3200,
        fabricGSM: 180,
        color: 'Soft Lavender Grey',
        rollWidth: '60 inches (152 cm)',
        status: 'In Production',
        loomMachineNo: 'Circular Knitting Rig #08',
        productionSupervisor: 'David Chen',
        remarks: 'Enzyme bio-washed finish with Lycra plating.',
        createdBy: adminUser._id,
      },
      {
        batchId: 'BATCH-2026-0005',
        fabricName: 'Poly-Viscose Executive Suiting',
        fabricType: 'Polyester Blend',
        yarnDetails: '2/60s PV Blended Yarn 65/35',
        yarnLotNumber: 'LOT-OE-7109',
        productionDate: new Date('2026-10-25'),
        quantityProduced: 3900,
        fabricGSM: 240,
        color: 'Charcoal Navy Melange',
        rollWidth: '58 inches (148 cm)',
        status: 'Under Inspection',
        loomMachineNo: 'Rapier Loom #06',
        productionSupervisor: 'David Chen',
        remarks: 'Wrinkle-resistant resin finish applied on stenter frame.',
        createdBy: adminUser._id,
      },
    ]);

    // 4. Create Sample Quality Inspection Records (clearly identified sample data)
    await targetQI.create([
      {
        inspectionId: 'INSP-2026-0001',
        productionBatch: productions[0]._id,
        batchId: productions[0].batchId,
        fabricName: productions[0].fabricName,
        fabricType: productions[0].fabricType,
        inspectionDate: new Date('2026-10-22'),
        inspectorName: 'Elena Rostova',
        fabricLengthInspected: 150,
        fabricWidthInches: 58,
        measuredGSM: 136,
        tensileStrength: 345,
        colorFastness: 4.5,
        shrinkagePercent: 1.4,
        warpDefects: 2,
        weftDefects: 1,
        stainDefects: 0,
        defects1Pt: 2,
        defects2Pt: 1,
        defects3Pt: 0,
        defects4Pt: 0,
        totalPenaltyPoints: 4,
        fourPointScore: 1.5,
        maxAllowedScore: 28,
        maxShrinkageLimit: 3.0,
        minColorFastnessLimit: 3.5,
        result: 'Pass',
        qualityRemarks: 'Sample audit: Superb fabric construction. All test parameters conform to ISO 13934-1 standard. Cleared for dispatch.',
        images: [],
        createdBy: inspectorUser._id,
      },
      {
        inspectionId: 'INSP-2026-0002',
        productionBatch: productions[1]._id,
        batchId: productions[1].batchId,
        fabricName: productions[1].fabricName,
        fabricType: productions[1].fabricType,
        inspectionDate: new Date('2026-10-26'),
        inspectorName: 'Elena Rostova',
        fabricLengthInspected: 100,
        fabricWidthInches: 32,
        measuredGSM: 382,
        tensileStrength: 620,
        colorFastness: 4.0,
        shrinkagePercent: 2.1,
        warpDefects: 3,
        weftDefects: 2,
        stainDefects: 1,
        defects1Pt: 3,
        defects2Pt: 2,
        defects3Pt: 1,
        defects4Pt: 0,
        totalPenaltyPoints: 10,
        fourPointScore: 10.3,
        maxAllowedScore: 28,
        maxShrinkageLimit: 3.0,
        minColorFastnessLimit: 3.5,
        result: 'Pass',
        qualityRemarks: 'Sample audit: Consistent indigo shade depth. Minor selvage tension variation within tolerance.',
        images: [],
        createdBy: inspectorUser._id,
      },
      {
        inspectionId: 'INSP-2026-0003',
        productionBatch: productions[2]._id,
        batchId: productions[2].batchId,
        fabricName: productions[2].fabricName,
        fabricType: productions[2].fabricType,
        inspectionDate: new Date('2026-10-31'),
        inspectorName: 'Elena Rostova',
        fabricLengthInspected: 80,
        fabricWidthInches: 44,
        measuredGSM: 85,
        tensileStrength: 290,
        colorFastness: 5.0,
        shrinkagePercent: 0.8,
        warpDefects: 0,
        weftDefects: 1,
        stainDefects: 0,
        defects1Pt: 1,
        defects2Pt: 0,
        defects3Pt: 0,
        defects4Pt: 0,
        totalPenaltyPoints: 1,
        fourPointScore: 0.9,
        maxAllowedScore: 20,
        maxShrinkageLimit: 2.0,
        minColorFastnessLimit: 4.0,
        result: 'Pass',
        qualityRemarks: 'Sample audit: Flawless drape and silk sheen, exceeding grade A couture thresholds.',
        images: [],
        createdBy: inspectorUser._id,
      },
      {
        inspectionId: 'INSP-2026-0004',
        productionBatch: productions[4]._id,
        batchId: productions[4].batchId,
        fabricName: productions[4].fabricName,
        fabricType: productions[4].fabricType,
        inspectionDate: new Date('2026-10-28'),
        inspectorName: 'Elena Rostova',
        fabricLengthInspected: 120,
        fabricWidthInches: 58,
        measuredGSM: 215,
        tensileStrength: 260,
        colorFastness: 3.2,
        shrinkagePercent: 4.6,
        warpDefects: 12,
        weftDefects: 9,
        stainDefects: 5,
        defects1Pt: 10,
        defects2Pt: 8,
        defects3Pt: 5,
        defects4Pt: 9,
        totalPenaltyPoints: 77,
        fourPointScore: 36.4,
        maxAllowedScore: 28,
        maxShrinkageLimit: 3.0,
        minColorFastnessLimit: 3.5,
        result: 'Fail',
        qualityRemarks: 'Sample audit: Rejected due to severe pick bar defect, oil spots at meter 45-60, and failing shrinkage test (4.6% vs max 3.0%).',
        images: [],
        createdBy: inspectorUser._id,
      },
    ]);

    console.log('[Seeder] Database initialized successfully with sample records!');
  } catch (err) {
    console.error('[Seeder] Error during database seed:', err);
  }
};

// Support standalone execution via `npm run seed`
if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(() => seedDatabase())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
