import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { TrendingUp, TrendingDown, Wallet, Users } from 'lucide-react';
import { toast } from 'sonner';

ChartJS.register(ArcElement, Tooltip, Legend);

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/dashboard/summary`);
      setSummary(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const chartData = {
    labels: Object.keys(summary?.categorySpending || {}),
    datasets: [
      {
        data: Object.values(summary?.categorySpending || {}),
        backgroundColor: [
          '#6366f1',
          '#10b981',
          '#f43f5e',
          '#f59e0b',
          '#8b5cf6',
          '#ec4899',
          '#64748b',
        ],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          font: {
            family: 'DM Sans',
            size: 12,
          },
        },
      },
    },
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          Dashboard
        </h1>
        <p className="text-muted-foreground">Track your finances at a glance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="dashboard-stats">
        <div className="card-dashboard" data-testid="total-balance-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Wallet className="text-primary" size={20} />
            </div>
            <h3 className="text-sm text-muted-foreground uppercase tracking-wider">Balance</h3>
          </div>
          <p className="text-3xl font-heading font-bold text-foreground">
            ₹{summary?.balance?.toFixed(2) || 0}
          </p>
        </div>

        <div className="card-dashboard" data-testid="total-income-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-secondary/10 rounded-lg">
              <TrendingUp className="text-secondary" size={20} />
            </div>
            <h3 className="text-sm text-muted-foreground uppercase tracking-wider">Income</h3>
          </div>
          <p className="text-3xl font-heading font-bold text-foreground">
            ₹{summary?.totalIncome?.toFixed(2) || 0}
          </p>
        </div>

        <div className="card-dashboard" data-testid="total-expenses-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-accent/10 rounded-lg">
              <TrendingDown className="text-accent" size={20} />
            </div>
            <h3 className="text-sm text-muted-foreground uppercase tracking-wider">Expenses</h3>
          </div>
          <p className="text-3xl font-heading font-bold text-foreground">
            ₹{summary?.totalExpenses?.toFixed(2) || 0}
          </p>
        </div>

        <div className="card-dashboard" data-testid="owed-to-you-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-secondary/10 rounded-lg">
              <Users className="text-secondary" size={20} />
            </div>
            <h3 className="text-sm text-muted-foreground uppercase tracking-wider">Owed to You</h3>
          </div>
          <p className="text-3xl font-heading font-bold text-foreground">
            ₹{summary?.totalOwedToYou?.toFixed(2) || 0}
          </p>
        </div>
      </div>

      {/* Chart and Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Spending Chart */}
        <div className="card-dashboard" data-testid="category-chart">
          <h2 className="text-2xl font-heading font-semibold mb-6">Category Spending</h2>
          {Object.keys(summary?.categorySpending || {}).length > 0 ? (
            <div style={{ height: '300px' }}>
              <Pie data={chartData} options={chartOptions} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No expenses yet
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="card-dashboard" data-testid="recent-transactions">
          <h2 className="text-2xl font-heading font-semibold mb-6">Recent Transactions</h2>
          <div className="space-y-3">
            {summary?.recentExpenses?.slice(0, 5).map((expense) => (
              <div
                key={expense._id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                data-testid={`transaction-${expense._id}`}
              >
                <div>
                  <p className="font-medium text-foreground">{expense.description}</p>
                  <p className="text-sm text-muted-foreground">{expense.category}</p>
                </div>
                <p className="font-semibold text-accent">-₹{expense.amount}</p>
              </div>
            ))}
            {(!summary?.recentExpenses || summary.recentExpenses.length === 0) && (
              <div className="text-center text-muted-foreground py-8">
                No transactions yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
