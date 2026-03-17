const axios = require('axios');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Friend = require('../models/Friend');
const Split = require('../models/Split');

// Rule-based parser for expense tracking commands
function parseCommand(message) {
  const lowerMsg = message.toLowerCase();
  
  // Extract amount
  const amountMatch = message.match(/(\d+)\s*(rupees|rs|₹)?/i);
  if (!amountMatch) {
    return null;
  }
  const amount = parseInt(amountMatch[1]);
  
  // Check for income keywords
  const incomeKeywords = ['gave', 'received', 'got', 'income', 'salary', 'pocket money', 'gift'];
  const isIncome = incomeKeywords.some(keyword => lowerMsg.includes(keyword));
  
  if (isIncome) {
    // Parse income source
    let source = 'Income';
    if (lowerMsg.includes('father') || lowerMsg.includes('dad')) source = 'Father';
    else if (lowerMsg.includes('mother') || lowerMsg.includes('mom')) source = 'Mother';
    else if (lowerMsg.includes('salary')) source = 'Salary';
    else if (lowerMsg.includes('gift')) source = 'Gift';
    else if (lowerMsg.includes('pocket money')) source = 'Pocket Money';
    
    return {
      type: 'income',
      amount,
      source,
      notes: message
    };
  }
  
  // Check for split bill with friends
  const friendsMatch = message.match(/with\s+([\w\s,]+?)\s+(?:for|and)/i);
  if (friendsMatch && (lowerMsg.includes('paid') || lowerMsg.includes('bill') || lowerMsg.includes('split'))) {
    const friendsStr = friendsMatch[1];
    const friends = friendsStr.split(/\s+(?:and|,)\s+|\s+/).filter(f => f.trim().length > 0);
    
    let description = 'Split expense';
    if (lowerMsg.includes('vadapav')) description = 'Vadapav';
    else if (lowerMsg.includes('lunch')) description = 'Lunch';
    else if (lowerMsg.includes('dinner')) description = 'Dinner';
    else if (lowerMsg.includes('movie')) description = 'Movie';
    
    return {
      type: 'split',
      totalAmount: amount,
      friends,
      description,
      category: 'Food'
    };
  }
  
  // Otherwise it's an expense
  let category = 'Other';
  let description = 'Expense';
  
  if (lowerMsg.includes('food') || lowerMsg.includes('lunch') || lowerMsg.includes('dinner') || 
      lowerMsg.includes('breakfast') || lowerMsg.includes('vadapav') || lowerMsg.includes('ate')) {
    category = 'Food';
    description = 'Food expense';
  } else if (lowerMsg.includes('clothes') || lowerMsg.includes('shirt') || lowerMsg.includes('dress')) {
    category = 'Clothes';
    description = 'Clothing';
  } else if (lowerMsg.includes('travel') || lowerMsg.includes('uber') || lowerMsg.includes('taxi') || lowerMsg.includes('bus')) {
    category = 'Travel';
    description = 'Travel';
  } else if (lowerMsg.includes('study') || lowerMsg.includes('book') || lowerMsg.includes('course')) {
    category = 'Study';
    description = 'Study material';
  } else if (lowerMsg.includes('movie') || lowerMsg.includes('entertainment') || lowerMsg.includes('game')) {
    category = 'Entertainment';
    description = 'Entertainment';
  } else if (lowerMsg.includes('bill') || lowerMsg.includes('electricity') || lowerMsg.includes('water')) {
    category = 'Bills';
    description = 'Bill payment';
  }
  
  return {
    type: 'expense',
    amount,
    category,
    description
  };
}

// AI command handler
exports.handleAICommand = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Please provide a message' });
    }

    // Parse the command using rule-based parser
    const parsedCommand = parseCommand(message);
    
    if (!parsedCommand) {
      return res.status(200).json({ 
        success: false, 
        message: 'I couldn\'t find an amount in your message. Please include the amount in numbers.' 
      });
    }

    // Execute the parsed command
    let result;

    if (parsedCommand.type === 'income') {
      const income = new Income({
        amount: parsedCommand.amount,
        source: parsedCommand.source,
        notes: parsedCommand.notes || '',
      });
      await income.save();
      result = { success: true, message: `Income of ₹${parsedCommand.amount} from ${parsedCommand.source} added successfully!`, data: income };
    } 
    else if (parsedCommand.type === 'expense') {
      const expense = new Expense({
        amount: parsedCommand.amount,
        category: parsedCommand.category || 'Other',
        description: parsedCommand.description,
      });
      await expense.save();
      result = { success: true, message: `Expense of ₹${parsedCommand.amount} for ${parsedCommand.category} added successfully!`, data: expense };
    } 
    else if (parsedCommand.type === 'split') {
      // Find or create friends
      const friendIds = [];
      for (const friendName of parsedCommand.friends) {
        let friend = await Friend.findOne({ name: new RegExp(`^${friendName}$`, 'i') });
        if (!friend) {
          friend = new Friend({ name: friendName });
          await friend.save();
        }
        friendIds.push(friend._id);
      }

      // Create expense
      const expense = new Expense({
        amount: parsedCommand.totalAmount,
        category: parsedCommand.category || 'Food',
        description: parsedCommand.description,
      });
      await expense.save();

      // Create splits
      const totalPeople = parsedCommand.friends.length + 1;
      const amountPerPerson = parsedCommand.totalAmount / totalPeople;

      for (const friendId of friendIds) {
        const friend = await Friend.findById(friendId);
        const split = new Split({
          friendId: friend._id,
          friendName: friend.name,
          amount: amountPerPerson,
          description: parsedCommand.description,
          type: 'owes_you',
          settled: false,
        });
        await split.save();

        friend.totalLent += amountPerPerson;
        await friend.save();
      }

      result = { 
        success: true, 
        message: `Split ₹${parsedCommand.totalAmount} among ${totalPeople} people. Each owes ₹${amountPerPerson.toFixed(2)}!`, 
        data: { expense } 
      };
    } 
    else {
      result = { success: false, message: 'I couldn\'t understand that command. Try describing your income, expense, or split bill.' };
    }

    res.json(result);
  } catch (error) {
    console.error('AI command error:', error.response?.data || error.message);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to process AI command',
      details: error.response?.data?.error?.message || error.message
    });
  }
};
