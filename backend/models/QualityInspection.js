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
    measuredGSM: {
      type: Number,
      required: [true, 'Measured fabric weight (GSM) is required'],
      min: [10, 'GSM must be at least 10'],
    },
    // Quality Parameters
    tensileStrength: {
      type: Number,
      default: 320, // in Newtons
      comment: 'Warp/Weft tensile strength in Newtons',
    },
    colorFastness: {
      type: Number,
      default: 4.5, // 1 to 5 scale
      min: 1,
      max: 5,
    },
    shrinkagePercent: {
      type: Number,
      default: 1.8, // percentage, e.g. 1.8%
    },
    warpDefects: {
      type: Number,
      default: 0,
      comment: 'Count of broken ends, missing yarn, loose ends',
    },
    weftDefects: {
      type: Number,
      default: 0,
      comment: 'Count of broken picks, double picks, slubs',
    },
    stainDefects: {
      type: Number,
      default: 0,
      comment: 'Count of oil stains, dirt marks, dye patches',
    },
    fourPointScore: {
      type: Number,
      default: 12,
      comment: 'ASTM D5430 4-Point System score per 100 sq yds',
    },
    result: {
      type: String,
      enum: ['Pass', 'Fail'],
      required: [true, 'Inspection result is required'],
      default: 'Pass',
    },
    qualityRemarks: {
      type: String,
      trim: true,
      default: '',
    },
    images: [
      {
        type: String, // file path, URL or base64 string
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

