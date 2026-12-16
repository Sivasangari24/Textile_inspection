const mongoose = require('mongoose');

const YarnInspectionSchema = new mongoose.Schema(
  {
    yarnInspectionId: {
      type: String,
      required: [true, 'Yarn inspection ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    yarnType: {
      type: String,
      required: [true, 'Yarn type is required'],
      enum: [
        'Ring Spun Combed',
        'Ring Spun Carded',
        'Open-End Rotor',
        'Vortex / Air Jet',
        'Filament Yarn',
        'Texturized Yarn',
        'Slub Yarn',
        'Melange Yarn',
        'Other',
      ],
      default: 'Ring Spun Combed',
    },
    yarnMaterial: {
      type: String,
      required: [true, 'Yarn material composition is required'],
      trim: true,
      // e.g. "100% Supima Combed Cotton", "65/35 Poly-Cotton Blend"
    },
    yarnCount: {
      type: String,
      required: [true, 'Yarn count is required'],
      trim: true,
      // e.g. "40s Ne", "30/1 Ne", "2/60s Nm", "150D/48F"
    },
    yarnColor: {
      type: String,
      required: [true, 'Yarn colour is required'],
      trim: true,
      // e.g. "Raw White / Greige", "Indigo Blue", "Bleached White"
    },
    lotNumber: {
      type: String,
      required: [true, 'Yarn lot/batch number is required'],
      trim: true,
    },
    supplierName: {
      type: String,
      required: [true, 'Supplier name is required'],
      trim: true,
    },
    supplierDetails: {
      type: String,
      trim: true,
      default: '',
    },
    yarnStrength: {
      type: Number,
      required: [true, 'Yarn strength (RKM / cN/tex) is required'],
      min: [1, 'Strength must be positive'],
      // e.g. 19.5 cN/tex
    },
    yarnUniformity: {
      type: Number,
      required: [true, 'Yarn uniformity (CVm%) is required'],
      min: [0, 'Uniformity must be non-negative'],
      // e.g. 11.8%
    },
    hairinessIndex: {
      type: Number,
      default: 4.8,
    },
    defectsObservations: {
      type: String,
      trim: true,
      default: 'Standard quality, minimal neps, uniform twist per inch (TPI).',
    },
    inspectionDate: {
      type: Date,
      required: [true, 'Inspection date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Approved', 'Rejected', 'Pending'],
      required: [true, 'Inspection status is required'],
      default: 'Approved',
    },
    inspectorRemarks: {
      type: String,
      trim: true,
      default: '',
    },
    inspectorName: {
      type: String,
      required: [true, 'Inspector name is required'],
      trim: true,
    },
    images: [
      {
        type: String, // Stored file path (/uploads/...) for yarn inspection images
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

module.exports = mongoose.model('YarnInspection', YarnInspectionSchema);

