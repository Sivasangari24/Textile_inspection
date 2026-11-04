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
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/next-id', getNextYarnId);
router.route('/').get(getYarnInspections).post(createYarnInspection);
router.route('/:id').get(getYarnInspectionById).put(updateYarnInspection).delete(deleteYarnInspection);

module.exports = router;

