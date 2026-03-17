import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Split as SplitIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const SplitExpense = () => {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [formData, setFormData] = useState({
    totalAmount: '',
    description: '',
    selectedFriends: [],
    date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/friends`);
      setFriends(response.data);
    } catch (error) {
      console.error('Error fetching friends:', error);
      toast.error('Failed to load friends');
    }
  };

  const handleFriendToggle = (friendId) => {
    setFormData((prev) => ({
      ...prev,
      selectedFriends: prev.selectedFriends.includes(friendId)
        ? prev.selectedFriends.filter((id) => id !== friendId)
        : [...prev.selectedFriends, friendId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.totalAmount || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.selectedFriends.length === 0) {
      toast.error('Please select at least one friend');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        totalAmount: parseFloat(formData.totalAmount),
        description: formData.description,
        friendIds: formData.selectedFriends,
        date: formData.date,
      };

      await axios.post(`${API_URL}/api/split`, payload);
      
      const totalPeople = formData.selectedFriends.length + 1;
      const perPerson = (formData.totalAmount / totalPeople).toFixed(2);
      
      toast.success(`Bill split! Each person owes ₹${perPerson}`);
      
      setFormData({
        totalAmount: '',
        description: '',
        selectedFriends: [],
        date: new Date().toISOString().split('T')[0],
      });
      
      setTimeout(() => navigate('/borrow-lend'), 1000);
    } catch (error) {
      console.error('Error splitting expense:', error);
      toast.error('Failed to split expense');
    } finally {
      setLoading(false);
    }
  };

  const totalPeople = formData.selectedFriends.length + 1;
  const amountPerPerson = formData.totalAmount ? (formData.totalAmount / totalPeople).toFixed(2) : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          Split Expense
        </h1>
        <p className="text-muted-foreground">Split bills with your friends easily</p>
      </div>

      <div className="card-dashboard">
        <form onSubmit={handleSubmit} className="space-y-6" data-testid="split-expense-form">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Total Amount <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              data-testid="split-amount-input"
              value={formData.totalAmount}
              onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
              placeholder="Enter total bill amount"
              className="input-field w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              data-testid="split-description-input"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g., Vadapav, Lunch, Movie tickets"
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
              data-testid="split-date-input"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Select Friends <span className="text-accent">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3" data-testid="friends-selection">
              {friends.map((friend) => (
                <label
                  key={friend._id}
                  data-testid={`friend-checkbox-${friend._id}`}
                  className={`
                    flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all
                    ${formData.selectedFriends.includes(friend._id)
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                    }
                  `}
                >
                  <input
                    type="checkbox"
                    checked={formData.selectedFriends.includes(friend._id)}
                    onChange={() => handleFriendToggle(friend._id)}
                    className="w-4 h-4 text-primary rounded focus:ring-2 focus:ring-primary"
                  />
                  <span className="font-medium text-foreground">{friend.name}</span>
                </label>
              ))}
            </div>
            {friends.length === 0 && (
              <p className="text-muted-foreground text-sm mt-2">
                No friends available. Add friends first!
              </p>
            )}
          </div>

          {formData.totalAmount && formData.selectedFriends.length > 0 && (
            <div className="p-4 bg-primary/10 rounded-xl" data-testid="split-summary">
              <h3 className="font-heading font-semibold text-foreground mb-2">Split Summary</h3>
              <p className="text-sm text-muted-foreground mb-1">
                Total People: {totalPeople} (You + {formData.selectedFriends.length} friends)
              </p>
              <p className="text-lg font-semibold text-primary">
                Each person pays: ₹{amountPerPerson}
              </p>
            </div>
          )}

          <button
            type="submit"
            data-testid="submit-split-btn"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <SplitIcon size={20} />
            {loading ? 'Splitting...' : 'Split Bill'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SplitExpense;
