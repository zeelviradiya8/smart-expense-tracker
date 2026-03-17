const Income = require('../models/Income');

// Create income
exports.createIncome = async (req, res) => {
  try {
    const { amount, source, date, notes } = req.body;

    if (!amount || !source) {
      return res.status(400).json({ error: 'Please provide amount and source' });
    }

    const income = new Income({
      amount,
      source,
      date: date || new Date(),
      notes: notes || '',
    });

    await income.save();
    res.status(201).json(income);
  } catch (error) {
    console.error('Create income error:', error);
    res.status(500).json({ error: 'Failed to create income' });
  }
};

// Get all income
exports.getIncome = async (req, res) => {
  try {
    const income = await Income.find().sort({ date: -1 });
    res.json(income);
  } catch (error) {
    console.error('Get income error:', error);
    res.status(500).json({ error: 'Failed to fetch income' });
  }
};

// Delete income
exports.deleteIncome = async (req, res) => {
  try {
    const { id } = req.params;
    await Income.findByIdAndDelete(id);
    res.json({ message: 'Income deleted successfully' });
  } catch (error) {
    console.error('Delete income error:', error);
    res.status(500).json({ error: 'Failed to delete income' });
  }
};
