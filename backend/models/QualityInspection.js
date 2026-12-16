const mongoose = require('mongoose');

const QualityInspectionSchema = new mongoose.Schema(
  {
    inspectionId: {
      type: String,
      required: [true, 'Inspection ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    productionBatch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Production',
      required: [true, 'Production batch reference is required'],
    },
    batchId: {
      type: String,
      required: true,
      trim: true,
    },
    fabricName: {
      type: String,
      required: true,
      trim: true,
    },
    fabricType: {
      type: String,
      required: true,
      trim: true,
    },
    inspectionDate: {
      type: Date,
      required: [true, 'Inspection date is required'],
      default: Date.now,
    },
    inspectorName: {
      type: String,
      required: [true, 'Inspector name is required'],
      trim: true,
    },
    fabricLengthInspected: {
      type: Number,
      required: [true, 'Inspected fabric length (meters) is required'],
      min: [1, 'Length must be greater than 0'],
    },
    fabricWidthInches: {
      type: Number,
      required: [true, 'Fabric width (inches) is required'],
      min: [10, 'Fabric width must be at least 10 inches'],
      default: 58,
    },
    measuredGSM: {
      type: Number,
      required: [true, 'Measured fabric weight (GSM) is required'],
      min: [10, 'GSM must be at least 10'],
    },
    // Quality Physical & Chemical Parameters
    tensileStrength: {
      type: Number,
      required: [true, 'Tensile strength (Newtons) is required'],
      min: [1, 'Tensile strength must be positive'],
    },
    colorFastness: {
      type: Number,
      required: [true, 'Color fastness grade is required'],
      min: [1, 'Color fastness must be between 1 and 5'],
      max: [5, 'Color fastness must be between 1 and 5'],
    },
    shrinkagePercent: {
      type: Number,
      required: [true, 'Shrinkage percentage is required'],
      min: [0, 'Shrinkage cannot be negative'],
    },
    // Defect Categories (for Dashboard Telemetry)
    warpDefects: {
      type: Number,
      default: 0,
      min: 0,
    },
    weftDefects: {
      type: Number,
      default: 0,
      min: 0,
    },
    stainDefects: {
      type: Number,
      default: 0,
      min: 0,
    },
    // ASTM D5430 4-Point Defect Length Counts
    defects1Pt: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Defects <= 3 inches (1 penalty point each)',
    },
    defects2Pt: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Defects > 3 to 6 inches (2 penalty points each)',
    },
    defects3Pt: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Defects > 6 to 9 inches (3 penalty points each)',
    },
    defects4Pt: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Defects > 9 inches or holes (4 penalty points each)',
    },
    totalPenaltyPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    fourPointScore: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Calculated ASTM D5430 points per 100 sq yds',
    },
    // Configurable Acceptance Limits
    maxAllowedScore: {
      type: Number,
      default: 28,
      min: [1, 'Acceptance limit must be at least 1'],
    },
    maxShrinkageLimit: {
      type: Number,
      default: 3.0,
      min: [0.1, 'Shrinkage limit must be positive'],
    },
    minColorFastnessLimit: {
      type: Number,
      default: 3.5,
      min: 1,
      max: 5,
    },
    result: {
      type: String,
      enum: ['Pass', 'Fail'],
      required: [true, 'Inspection result is required'],
    },
    qualityRemarks: {
      type: String,
      trim: true,
      default: '',
    },
    images: [
      {
        type: String, // Stored file path (/uploads/...) from manual inspection upload
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('QualityInspection', QualityInspectionSchema);
