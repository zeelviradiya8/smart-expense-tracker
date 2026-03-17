const Split = require('../models/Split');
const Friend = require('../models/Friend');
const Expense = require('../models/Expense');

// Create split expense
exports.createSplit = async (req, res) => {
  try {
    const { friendIds, totalAmount, description, date } = req.body;

    if (!friendIds || !Array.isArray(friendIds) || friendIds.length === 0) {
      return res.status(400).json({ error: 'Please provide friend IDs' });
    }

    if (!totalAmount || !description) {
      return res.status(400).json({ error: 'Please provide total amount and description' });
    }

    // Total people including user
    const totalPeople = friendIds.length + 1;
    const amountPerPerson = totalAmount / totalPeople;

    // Create expense entry
    const expense = new Expense({
      amount: totalAmount,
      category: 'Food', // Default to Food for split expenses
      description,
      date: date || new Date(),
    });
    await expense.save();

    // Create split records for each friend
    const splits = [];
    for (const friendId of friendIds) {
      const friend = await Friend.findById(friendId);
      if (!friend) continue;

      const split = new Split({
        friendId: friend._id,
        friendName: friend.name,
        amount: amountPerPerson,
        description,
        type: 'owes_you',
        settled: false,
        date: date || new Date(),
      });

      await split.save();

      // Update friend's totalLent
      friend.totalLent += amountPerPerson;
      await friend.save();

      splits.push(split);
    }

    res.status(201).json({ expense, splits });
  } catch (error) {
    console.error('Create split error:', error);
    res.status(500).json({ error: 'Failed to create split expense' });
  }
};

// Get all splits
exports.getSplits = async (req, res) => {
  try {
    const splits = await Split.find().sort({ date: -1 });
    res.json(splits);
  } catch (error) {
    console.error('Get splits error:', error);
    res.status(500).json({ error: 'Failed to fetch splits' });
  }
};

// Mark split as settled
exports.settleSplit = async (req, res) => {
  try {
    const { id } = req.params;
    const split = await Split.findById(id);

    if (!split) {
      return res.status(404).json({ error: 'Split not found' });
    }

    split.settled = true;
    await split.save();

    // Update friend's totalLent/totalBorrowed
    const friend = await Friend.findById(split.friendId);
    if (friend) {
      if (split.type === 'owes_you') {
        friend.totalLent = Math.max(0, friend.totalLent - split.amount);
      } else {
        friend.totalBorrowed = Math.max(0, friend.totalBorrowed - split.amount);
      }
      await friend.save();
    }

    res.json(split);
  } catch (error) {
    console.error('Settle split error:', error);
    res.status(500).json({ error: 'Failed to settle split' });
  }
};

// Delete split
exports.deleteSplit = async (req, res) => {
  try {
    const { id } = req.params;
    const split = await Split.findById(id);

    if (!split) {
      return res.status(404).json({ error: 'Split not found' });
    }

    // Update friend's totalLent/totalBorrowed before deleting
    if (!split.settled) {
      const friend = await Friend.findById(split.friendId);
      if (friend) {
        if (split.type === 'owes_you') {
          friend.totalLent = Math.max(0, friend.totalLent - split.amount);
        } else {
          friend.totalBorrowed = Math.max(0, friend.totalBorrowed - split.amount);
        }
        await friend.save();
      }
    }

    await Split.findByIdAndDelete(id);
    res.json({ message: 'Split deleted successfully' });
  } catch (error) {
    console.error('Delete split error:', error);
    res.status(500).json({ error: 'Failed to delete split' });
  }
};
