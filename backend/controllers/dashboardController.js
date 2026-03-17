const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Split = require('../models/Split');

// Get dashboard summary
exports.getDashboardSummary = async (req, res) => {
  try {
    // Calculate total income
    const incomeList = await Income.find();
    const totalIncome = incomeList.reduce((sum, item) => sum + item.amount, 0);

    // Calculate total expenses
    const expenseList = await Expense.find();
    const totalExpenses = expenseList.reduce((sum, item) => sum + item.amount, 0);

    // Calculate balance
    const balance = totalIncome - totalExpenses;

    // Calculate category-wise spending
    const categorySpending = {};
    expenseList.forEach((expense) => {
      if (!categorySpending[expense.category]) {
        categorySpending[expense.category] = 0;
      }
      categorySpending[expense.category] += expense.amount;
    });

    // Get pending splits
    const pendingSplits = await Split.find({ settled: false });
    const totalOwedToYou = pendingSplits
      .filter((s) => s.type === 'owes_you')
      .reduce((sum, s) => sum + s.amount, 0);
    const totalYouOwe = pendingSplits
      .filter((s) => s.type === 'you_owe')
      .reduce((sum, s) => sum + s.amount, 0);

    // Get recent transactions (last 5)
    const recentExpenses = await Expense.find().sort({ date: -1 }).limit(5);
    const recentIncome = await Income.find().sort({ date: -1 }).limit(5);

    res.json({
      totalIncome,
      totalExpenses,
      balance,
      categorySpending,
      totalOwedToYou,
      totalYouOwe,
      recentExpenses,
      recentIncome,
      pendingSplits,
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
};
