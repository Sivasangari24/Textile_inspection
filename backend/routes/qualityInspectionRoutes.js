const express = require('express');
const router = express.Router();
const {
  getInspections,
  getInspectionById,
  createInspection,
  updateInspection,
  deleteInspection,
  getNextInspectionId,
} = require('../controllers/qualityInspectionController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.use(authorize('Admin', 'Quality Inspector', 'Production Manager'));

router.get('/next-id', getNextInspectionId);
router.route('/').get(getInspections).post(upload.array('images', 5), createInspection);
router
  .route('/:id')
  .get(getInspectionById)
  .put(upload.array('images', 5), updateInspection)
  .delete(deleteInspection);

module.exports = router;

