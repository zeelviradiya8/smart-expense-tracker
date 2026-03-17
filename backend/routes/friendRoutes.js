const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');

router.post('/', friendController.createFriend);
router.get('/', friendController.getFriends);
router.put('/:id', friendController.updateFriend);
router.delete('/:id', friendController.deleteFriend);

module.exports = router;
