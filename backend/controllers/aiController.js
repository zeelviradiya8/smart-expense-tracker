const axios = require('axios');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Friend = require('../models/Friend');
const Split = require('../models/Split');

// AI command handler using OpenAI
exports.handleAICommand = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Please provide a message' });
    }

    const apiKey = process.env.EMERGENT_LLM_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    // Use OpenAI to parse the command
    const systemPrompt = `You are an AI assistant for an expense tracker app. Parse user commands and return JSON responses.

Examples:
"My father gave me 5000 rupees" -> {"type": "income", "amount": 5000, "source": "Father", "notes": ""}
"I spent 200 on food" -> {"type": "expense", "amount": 200, "category": "Food", "description": "Food expense"}
"I ate vadapav with Vraj Sujal and Jils for 160 rupees and I paid" -> {"type": "split", "totalAmount": 160, "friends": ["Vraj", "Sujal", "Jils"], "description": "Vadapav", "category": "Food"}

Categories: Food, Clothes, Travel, Study, Entertainment, Bills, Other

Return only valid JSON without any markdown or explanation.`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const aiResponse = response.data.choices[0].message.content;
    let parsedCommand;

    try {
      // Clean the response - remove markdown code blocks if present
      const cleanedResponse = aiResponse.replace(/```json\n?|```\n?/g, '').trim();
      parsedCommand = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return res.status(200).json({ 
        success: false, 
        message: 'I understood your message but couldn\'t process it. Please try rephrasing.' 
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
