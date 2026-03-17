import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { UserPlus, Trash2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Friends = () => {
  const [friends, setFriends] = useState([]);
  const [formData, setFormData] = useState({ name: '', phone: '' });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name) {
      toast.error('Please enter friend name');
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_URL}/api/friends`, formData);
      toast.success('Friend added successfully!');
      setFormData({ name: '', phone: '' });
      fetchFriends();
    } catch (error) {
      console.error('Error adding friend:', error);
      toast.error('Failed to add friend');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this friend?')) return;

    try {
      await axios.delete(`${API_URL}/api/friends/${id}`);
      toast.success('Friend deleted');
      fetchFriends();
    } catch (error) {
      console.error('Error deleting friend:', error);
      toast.error('Failed to delete friend');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          Friends
        </h1>
        <p className="text-muted-foreground">Manage your friends list</p>
      </div>

      {/* Add Friend Form */}
      <div className="card-dashboard max-w-2xl">
        <h2 className="text-2xl font-heading font-semibold mb-6">Add New Friend</h2>
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="add-friend-form">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Name <span className="text-accent">*</span>
              </label>
              <input
                type="text"
                data-testid="friend-name-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter friend's name"
                className="input-field w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Phone (Optional)
              </label>
              <input
                type="tel"
                data-testid="friend-phone-input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Enter phone number"
                className="input-field w-full"
              />
            </div>
          </div>
          <button
            type="submit"
            data-testid="add-friend-btn"
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            <UserPlus size={20} />
            {loading ? 'Adding...' : 'Add Friend'}
          </button>
        </form>
      </div>

      {/* Friends List */}
      <div className="card-dashboard">
        <h2 className="text-2xl font-heading font-semibold mb-6">Your Friends</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="friends-list">
          {friends.map((friend) => (
            <div
              key={friend._id}
              data-testid={`friend-card-${friend._id}`}
              className="p-4 bg-muted/50 rounded-xl border border-border hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-heading font-semibold text-lg text-foreground">{friend.name}</h3>
                  {friend.phone && (
                    <p className="text-sm text-muted-foreground">{friend.phone}</p>
                  )}
                </div>
                <button
                  data-testid={`delete-friend-${friend._id}`}
                  onClick={() => handleDelete(friend._id)}
                  className="p-2 hover:bg-accent/10 hover:text-accent rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">They owe you:</span>
                  <span className="font-semibold text-secondary">₹{friend.totalLent?.toFixed(2) || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">You owe them:</span>
                  <span className="font-semibold text-accent">₹{friend.totalBorrowed?.toFixed(2) || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {friends.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            No friends added yet. Add your first friend above!
          </div>
        )}
      </div>
    </div>
  );
};

export default Friends;
