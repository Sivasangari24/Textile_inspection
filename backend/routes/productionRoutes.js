const express = require('express');
const router = express.Router();
const {
  getProductions,
  getProductionById,
  createProduction,
  updateProduction,
  deleteProduction,
  getNextBatchId,
} = require('../controllers/productionController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/next-id', getNextBatchId);
router.route('/').get(getProductions).post(createProduction);
router.route('/:id').get(getProductionById).put(updateProduction).delete(deleteProduction);

module.exports = router;

