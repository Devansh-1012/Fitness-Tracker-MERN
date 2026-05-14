import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';

export default function WaterTracker() {
  const [water, setWater] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [goalInput, setGoalInput] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [todayRes, histRes] = await Promise.all([
        API.get('/water/today'),
        API.get('/water/history')
      ]);
      setWater(todayRes.data.water);
      setGoalInput(todayRes.data.water.goal);
      setHistory(histRes.data.history);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const addGlass = async (amount) => {
    try {
      const res = await API.post('/water/add', { glasses: amount });
      setWater(res.data.water);
      if (amount > 0) showToast(`💧 Added ${amount} glass${amount > 1 ? 'es' : ''}!`);
      fetchData();
    } catch (err) { showToast('❌ Error updating water'); }
  };

  const updateGoal = async () => {
    if (!goalInput || goalInput < 1) return;
    try {
      await API.put('/water/goal', { goal: Number(goalInput) });
      showToast('✅ Daily goal updated!');
      setEditingGoal(false);
      fetchData();
    } catch (err) { showToast('❌ Error updating goal'); }
  };

  if (loading) return <LoadingSpinner fullScreen={false} />;

  const pct = water ? Math.min(100, Math.round((water.consumed / water.goal) * 100)) : 0;
  const remaining = Math.max(0, (water?.goal || 8) - (water?.consumed || 0));

  return (
    <div className="space-y-6 fade-in max-w-2xl">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium fade-in">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Water Intake Tracker 💧</h1>
        <p className="text-gray-500 mt-0.5">Stay hydrated and track your daily water intake</p>
      </div>

      {/* Main Card */}
      <div className="card">
        <div className="text-center py-4">
          <div className="relative w-44 h-44 mx-auto mb-6">
            <svg className="w-44 h-44 -rotate-90" viewBox="0 0 176 176">
              <circle cx="88" cy="88" r="74" fill="none" stroke="#e0f2fe" strokeWidth="14" />
              <circle
                cx="88" cy="88" r="74" fill="none" stroke="#3b82f6" strokeWidth="14"
                strokeDasharray={`${2 * Math.PI * 74}`}
                strokeDashoffset={`${2 * Math.PI * 74 * (1 - pct / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl">💧</span>
              <span className="text-2xl font-bold text-blue-600 mt-1">{pct}%</span>
              <span className="text-gray-400 text-xs">{water?.consumed}/{water?.goal} glasses</span>
            </div>
          </div>

          <div className="mb-2">
            {pct >= 100 ? (
              <p className="text-green-600 font-semibold text-lg">🎉 Daily goal achieved!</p>
            ) : (
              <p className="text-gray-600">{remaining} more glass{remaining !== 1 ? 'es' : ''} to reach your goal</p>
            )}
          </div>
        </div>

        {/* Add/Remove Buttons */}
        <div className="border-t border-gray-100 pt-5 mt-2">
          <p className="text-sm font-medium text-gray-500 mb-3 text-center">Quick Add</p>
          <div className="flex gap-3 justify-center flex-wrap">
            {[-1, 1, 2, 3].map(n => (
              <button
                key={n}
                onClick={() => addGlass(n)}
                disabled={n < 0 && water?.consumed <= 0}
                className={`rounded-xl px-5 py-3 font-semibold text-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                  n < 0
                    ? 'bg-red-50 hover:bg-red-100 text-red-600'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                }`}
              >
                {n > 0 ? `+${n}` : n} 🥤
              </button>
            ))}
          </div>
        </div>

        {/* Goal Setting */}
        <div className="border-t border-gray-100 pt-5 mt-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-700">Daily Goal: <span className="text-blue-600 font-bold">{water?.goal} glasses</span></p>
            <button onClick={() => setEditingGoal(!editingGoal)} className="text-green-600 text-sm font-medium hover:underline">
              {editingGoal ? 'Cancel' : 'Change Goal'}
            </button>
          </div>
          {editingGoal && (
            <div className="flex gap-3">
              <input
                type="number" min="1" max="30"
                value={goalInput}
                onChange={e => setGoalInput(e.target.value)}
                className="input-field flex-1"
                placeholder="Enter new goal"
              />
              <button onClick={updateGoal} className="btn-primary whitespace-nowrap">Save</button>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Last 7 Days</h3>
        <div className="space-y-3">
          {history.slice(0, 7).map(day => {
            const p = Math.min(100, Math.round((day.consumed / day.goal) * 100));
            return (
              <div key={day._id} className="flex items-center gap-4">
                <div className="w-20 text-xs text-gray-500 flex-shrink-0">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <div className="flex-1 bg-blue-50 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${p}%` }}
                  />
                </div>
                <div className="w-16 text-right text-xs font-medium text-gray-600">
                  {day.consumed}/{day.goal}
                </div>
                <span className={`w-6 text-center text-sm ${p >= 100 ? 'opacity-100' : 'opacity-20'}`}>✅</span>
              </div>
            );
          })}
          {history.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-4">No history yet. Start tracking today!</p>
          )}
        </div>
      </div>
    </div>
  );
}
