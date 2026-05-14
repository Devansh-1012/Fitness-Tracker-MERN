import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import LoadingSpinner from '../components/shared/LoadingSpinner';

const COLORS = ['#16a34a', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const StatCard = ({ icon, label, value, sub, color = 'green' }) => {
  const colorMap = {
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600'
  };
  return (
    <div className="card fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-gray-400 text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colorMap[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [water, setWater] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, waterRes] = await Promise.all([
          API.get('/workouts/stats'),
          API.get('/water/today')
        ]);
        setStats(statsRes.data);
        setWater(waterRes.data.water);
      } catch (err) {
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner fullScreen={false} />;

  const waterPct = water ? Math.min(100, Math.round((water.consumed / water.goal) * 100)) : 0;

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your fitness summary for today</p>
      </div>

      {/* Goal Banner */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-green-100 text-sm font-medium">Your Fitness Goal</p>
            <p className="text-xl font-bold mt-0.5">🎯 {user?.fitnessGoal || 'General Health'}</p>
          </div>
          <div className="text-right">
            <p className="text-green-100 text-sm">This Week</p>
            <p className="text-2xl font-bold">{stats?.weeklyWorkouts || 0} workouts</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🏋️" label="Total Workouts" value={stats?.totalWorkouts || 0} sub="All time" color="green" />
        <StatCard icon="🔥" label="Calories Burned" value={`${(stats?.totalCalories || 0).toLocaleString()}`} sub="All time" color="orange" />
        <StatCard icon="📅" label="This Week" value={stats?.weeklyWorkouts || 0} sub="Last 7 days" color="blue" />
        <StatCard icon="💧" label="Water Today" value={`${water?.consumed || 0}/${water?.goal || 8}`} sub="glasses" color="purple" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Workouts by Category</h3>
          {stats?.categoryBreakdown?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.categoryBreakdown}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {stats.categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n, p) => [v, p.payload._id]} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-3">🏋️</span>
              <p className="text-sm">No workouts yet. Start logging!</p>
              <Link to="/workouts" className="mt-3 text-green-600 text-sm font-medium hover:underline">
                Add your first workout →
              </Link>
            </div>
          )}
        </div>

        {/* Water Intake */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Today's Water Intake</h3>
            <Link to="/water" className="text-green-600 text-sm font-medium hover:underline">Track →</Link>
          </div>
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-36 h-36">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 144 144">
                <circle cx="72" cy="72" r="60" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                <circle
                  cx="72" cy="72" r="60" fill="none" stroke="#3b82f6" strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 60}`}
                  strokeDashoffset={`${2 * Math.PI * 60 * (1 - waterPct / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-blue-600">{waterPct}%</span>
                <span className="text-xs text-gray-500 mt-0.5">{water?.consumed || 0}/{water?.goal || 8} glasses</span>
              </div>
            </div>
            <p className={`mt-4 text-sm font-medium ${waterPct >= 100 ? 'text-green-600' : 'text-gray-500'}`}>
              {waterPct >= 100 ? '🎉 Daily goal reached!' : `${(water?.goal || 8) - (water?.consumed || 0)} more glasses to go`}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Recent Workouts</h3>
          <Link to="/workouts" className="text-green-600 text-sm font-medium hover:underline">View all →</Link>
        </div>
        {stats?.recentWorkouts?.length > 0 ? (
          <div className="space-y-3">
            {stats.recentWorkouts.map((w) => (
              <div key={w._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-lg">
                    {w.category === 'Cardio' ? '🏃' : w.category === 'Yoga' ? '🧘' : w.category === 'Chest' ? '💪' : w.category === 'Legs' ? '🦵' : w.category === 'Back' ? '🔙' : '💪'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{w.exerciseName}</p>
                    <p className="text-gray-400 text-xs">{w.category} • {w.duration} min</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-orange-500 text-sm font-semibold">{w.caloriesBurned} kcal</p>
                  <p className="text-gray-400 text-xs">{new Date(w.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <span className="text-4xl block mb-3">📝</span>
            <p className="text-sm">No recent workouts. Start your fitness journey!</p>
            <Link to="/workouts" className="mt-3 inline-block text-green-600 text-sm font-medium hover:underline">
              Log first workout →
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { to: '/workouts', icon: '🏋️', label: 'Log Workout', color: 'bg-green-50 hover:bg-green-100 text-green-700' },
          { to: '/water', icon: '💧', label: 'Log Water', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
          { to: '/weight', icon: '⚖️', label: 'Log Weight', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700' },
          { to: '/bmi', icon: '📏', label: 'Check BMI', color: 'bg-orange-50 hover:bg-orange-100 text-orange-700' }
        ].map(action => (
          <Link key={action.to} to={action.to}
            className={`${action.color} rounded-2xl p-4 text-center transition-all duration-200 hover:scale-105 active:scale-95`}>
            <span className="text-2xl block mb-1">{action.icon}</span>
            <span className="text-sm font-semibold">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
