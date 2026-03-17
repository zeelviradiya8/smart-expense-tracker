import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { MinusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const categories = ['Food', 'Clothes', 'Travel', 'Study', 'Entertainment', 'Bills', 'Other'];

const AddExpense = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_URL}/api/expenses`, formData);
      toast.success('Expense added successfully!');
      setFormData({
        amount: '',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      setTimeout(() => navigate('/'), 1000);
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error('Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          Add Expense
        </h1>
        <p className="text-muted-foreground">Track where your money goes</p>
      </div>

      <div className="card-dashboard">
        <form onSubmit={handleSubmit} className="space-y-6" data-testid="add-expense-form">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Amount <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              name="amount"
              data-testid="expense-amount-input"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              className="input-field w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Category <span className="text-accent">*</span>
            </label>
            <select
              name="category"
              data-testid="expense-category-select"
              value={formData.category}
              onChange={handleChange}
              className="input-field w-full"
              required
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              name="description"
              data-testid="expense-description-input"
              value={formData.description}
              onChange={handleChange}
              placeholder="What did you spend on?"
              className="input-field w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Date
            </label>
            <input
              type="date"
              name="date"
              data-testid="expense-date-input"
              value={formData.date}
              onChange={handleChange}
              className="input-field w-full"
            />
          </div>

          <button
            type="submit"
            data-testid="submit-expense-btn"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <MinusCircle size={20} />
            {loading ? 'Adding...' : 'Add Expense'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddExpense;
