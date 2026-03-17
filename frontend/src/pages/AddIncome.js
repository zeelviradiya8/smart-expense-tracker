import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AddIncome = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    source: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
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
    
    if (!formData.amount || !formData.source) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_URL}/api/income`, formData);
      toast.success('Income added successfully!');
      setFormData({
        amount: '',
        source: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      setTimeout(() => navigate('/'), 1000);
    } catch (error) {
      console.error('Error adding income:', error);
      toast.error('Failed to add income');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          Add Income
        </h1>
        <p className="text-muted-foreground">Record money you received</p>
      </div>

      <div className="card-dashboard">
        <form onSubmit={handleSubmit} className="space-y-6" data-testid="add-income-form">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Amount <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              name="amount"
              data-testid="income-amount-input"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              className="input-field w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Source <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              name="source"
              data-testid="income-source-input"
              value={formData.source}
              onChange={handleChange}
              placeholder="e.g., Father, Salary, Gift"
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
              data-testid="income-date-input"
              value={formData.date}
              onChange={handleChange}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              data-testid="income-notes-input"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Additional notes (optional)"
              rows={3}
              className="input-field w-full"
            />
          </div>

          <button
            type="submit"
            data-testid="submit-income-btn"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <PlusCircle size={20} />
            {loading ? 'Adding...' : 'Add Income'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddIncome;
