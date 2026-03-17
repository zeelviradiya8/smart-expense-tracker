import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Check, X } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const BorrowLend = () => {
  const [splits, setSplits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSplits();
  }, []);

  const fetchSplits = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/split`);
      setSplits(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching splits:', error);
      toast.error('Failed to load borrow/lend data');
      setLoading(false);
    }
  };

  const handleSettle = async (id) => {
    try {
      await axios.patch(`${API_URL}/api/split/${id}/settle`);
      toast.success('Payment marked as settled!');
      fetchSplits();
    } catch (error) {
      console.error('Error settling split:', error);
      toast.error('Failed to settle payment');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;

    try {
      await axios.delete(`${API_URL}/api/split/${id}`);
      toast.success('Record deleted');
      fetchSplits();
    } catch (error) {
      console.error('Error deleting split:', error);
      toast.error('Failed to delete record');
    }
  };

  const pendingSplits = splits.filter((s) => !s.settled);
  const settledSplits = splits.filter((s) => s.settled);

  const totalOwedToYou = pendingSplits
    .filter((s) => s.type === 'owes_you')
    .reduce((sum, s) => sum + s.amount, 0);

  const totalYouOwe = pendingSplits
    .filter((s) => s.type === 'you_owe')
    .reduce((sum, s) => sum + s.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          Borrow & Lend
        </h1>
        <p className="text-muted-foreground">Track who owes you and who you owe</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-dashboard" data-testid="total-owed-to-you">
          <h3 className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Total Owed to You</h3>
          <p className="text-4xl font-heading font-bold text-secondary">₹{totalOwedToYou.toFixed(2)}</p>
        </div>
        <div className="card-dashboard" data-testid="total-you-owe">
          <h3 className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Total You Owe</h3>
          <p className="text-4xl font-heading font-bold text-accent">₹{totalYouOwe.toFixed(2)}</p>
        </div>
      </div>

      {/* Pending Splits */}
      <div className="card-dashboard">
        <h2 className="text-2xl font-heading font-semibold mb-6">Pending Payments</h2>
        <div className="space-y-3" data-testid="pending-splits">
          {pendingSplits.map((split) => (
            <div
              key={split._id}
              data-testid={`split-${split._id}`}
              className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-heading font-semibold text-foreground">{split.friendName}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      split.type === 'owes_you'
                        ? 'bg-secondary/10 text-secondary'
                        : 'bg-accent/10 text-accent'
                    }`}
                  >
                    {split.type === 'owes_you' ? 'Owes You' : 'You Owe'}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{split.description}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(split.date).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <p className={`text-2xl font-heading font-bold ${
                  split.type === 'owes_you' ? 'text-secondary' : 'text-accent'
                }`}>
                  ₹{split.amount.toFixed(2)}
                </p>
                <div className="flex gap-2">
                  <button
                    data-testid={`settle-split-${split._id}`}
                    onClick={() => handleSettle(split._id)}
                    className="p-2 bg-secondary/10 hover:bg-secondary/20 text-secondary rounded-lg transition-colors"
                    title="Mark as settled"
                  >
                    <Check size={20} />
                  </button>
                  <button
                    data-testid={`delete-split-${split._id}`}
                    onClick={() => handleDelete(split._id)}
                    className="p-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-colors"
                    title="Delete"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {pendingSplits.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            No pending payments. All settled!
          </div>
        )}
      </div>

      {/* Settled Splits */}
      {settledSplits.length > 0 && (
        <div className="card-dashboard">
          <h2 className="text-2xl font-heading font-semibold mb-6 text-muted-foreground">Settled Payments</h2>
          <div className="space-y-3" data-testid="settled-splits">
            {settledSplits.map((split) => (
              <div
                key={split._id}
                data-testid={`settled-split-${split._id}`}
                className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border opacity-60"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-heading font-semibold text-foreground">{split.friendName}</h3>
                    <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                      Settled
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{split.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(split.date).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-2xl font-heading font-bold text-muted-foreground">
                  ₹{split.amount.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BorrowLend;
