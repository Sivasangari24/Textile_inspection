const mongoose = require('mongoose');

const ProductionSchema = new mongoose.Schema(
  {
    batchId: {
      type: String,
      required: [true, 'Batch ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    fabricName: {
      type: String,
      required: [true, 'Fabric name is required'],
      trim: true,
    },
    fabricType: {
      type: String,
      required: [true, 'Fabric type is required'],
      enum: [
        'Cotton Twill',
        'Denim',
        'Cotton Poplin',
        'Polyester Blend',
        'Single Jersey Knit',
        'Mulberry Silk',
        'Pure Linen',
        'Jacquard Weave',
        'Canvas',
        'Viscose Rayon',
        'Other',
      ],
      default: 'Cotton Twill',
    },
    yarnDetails: {
      type: String,
      required: [true, 'Yarn material details are required'],
      trim: true,
      // e.g., '40s Combed Compact Ring-Spun 100% Cotton'
    },
    yarnLotNumber: {
      type: String,
      trim: true,
      default: '',
    },
    productionDate: {
      type: Date,
      required: [true, 'Production date is required'],
      default: Date.now,
    },
    quantityProduced: {
      type: Number,
      required: [true, 'Quantity produced (meters) is required'],
      min: [1, 'Quantity must be greater than 0'],
    },
    fabricGSM: {
      type: Number,
      required: [true, 'Fabric weight (GSM) is required'],
      min: [20, 'GSM must be at least 20'],
      max: [1000, 'GSM cannot exceed 1000'],
    },
    color: {
      type: String,
      required: [true, 'Fabric colour is required'],
      trim: true,
    },
    rollWidth: {
      type: String,
      required: [true, 'Roll width / size details are required'],
      trim: true,
      // e.g. "58 inches (148 cm)"
    },
    status: {
      type: String,
      enum: ['Planned', 'In Production', 'Completed', 'Under Inspection', 'Dispatched'],
      default: 'Completed',
    },
    loomMachineNo: {
      type: String,
      trim: true,
      default: 'Loom-01',
    },
    productionSupervisor: {
      type: String,
      trim: true,
      default: '',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for inspections related to this batch
ProductionSchema.virtual('inspections', {
  ref: 'QualityInspection',
  localField: '_id',
  foreignField: 'productionBatch',
});

module.exports = mongoose.model('Production', ProductionSchema);

