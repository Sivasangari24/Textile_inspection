const express = require('express');
const router = express.Router();
const {
  getYarnInspections,
  getYarnInspectionById,
  createYarnInspection,
  updateYarnInspection,
  deleteYarnInspection,
  getNextYarnId,
} = require('../controllers/yarnInspectionController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.use(authorize('Admin', 'Quality Inspector', 'Production Manager'));

router.get('/next-id', getNextYarnId);
router.route('/').get(getYarnInspections).post(upload.array('images', 5), createYarnInspection);
router
  .route('/:id')
  .get(getYarnInspectionById)
  .put(upload.array('images', 5), updateYarnInspection)
  .delete(deleteYarnInspection);

module.exports = router;

