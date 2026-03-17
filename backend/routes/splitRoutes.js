const express = require('express');
const router = express.Router();
const splitController = require('../controllers/splitController');

router.post('/', splitController.createSplit);
router.get('/', splitController.getSplits);
router.patch('/:id/settle', splitController.settleSplit);
router.delete('/:id', splitController.deleteSplit);

module.exports = router;
