const Friend = require('../models/Friend');

// Create friend
exports.createFriend = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Please provide friend name' });
    }

    const friend = new Friend({
      name,
      phone: phone || '',
      totalBorrowed: 0,
      totalLent: 0,
    });

    await friend.save();
    res.status(201).json(friend);
  } catch (error) {
    console.error('Create friend error:', error);
    res.status(500).json({ error: 'Failed to create friend' });
  }
};

// Get all friends
exports.getFriends = async (req, res) => {
  try {
    const friends = await Friend.find().sort({ name: 1 });
    res.json(friends);
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ error: 'Failed to fetch friends' });
  }
};

// Update friend
exports.updateFriend = async (req, res) => {
  try {
    const { id } = req.params;
    const { totalBorrowed, totalLent } = req.body;

    const friend = await Friend.findByIdAndUpdate(
      id,
      { totalBorrowed, totalLent },
      { new: true }
    );

    res.json(friend);
  } catch (error) {
    console.error('Update friend error:', error);
    res.status(500).json({ error: 'Failed to update friend' });
  }
};

// Delete friend
exports.deleteFriend = async (req, res) => {
  try {
    const { id } = req.params;
    await Friend.findByIdAndDelete(id);
    res.json({ message: 'Friend deleted successfully' });
  } catch (error) {
    console.error('Delete friend error:', error);
    res.status(500).json({ error: 'Failed to delete friend' });
  }
};
