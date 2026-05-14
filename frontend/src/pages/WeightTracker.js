import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import API from '../utils/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';

export default function WeightTracker() {
  const [weights, setWeights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ weight: '', unit: 'kg', date: new Date().toISOString().split('T')[0], notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => { fetchWeights(); }, []);

  const fetchWeights = async () => {
    try {
      const res = await API.get('/weight');
      setWeights(res.data.weights);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/weight', form);
      showToast('✅ Weight logged!');
      setForm({ ...form, weight: '', notes: '' });
      fetchWeights();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Error saving weight'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await API.delete(`/weight/${id}`);
      showToast('🗑️ Entry deleted');
      fetchWeights();
    } catch (err) { showToast('❌ Error deleting entry'); }
  };

  if (loading) return <LoadingSpinner fullScreen={false} />;

  const chartData = [...weights].reverse().map(w => ({
    date: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: w.weight,
    unit: w.unit
  }));

  const latest = weights[0];
  const previous = weights[1];
  const diff = latest && previous ? (latest.weight - previous.weight).toFixed(1) : null;

  return (
    <div className="space-y-6 fade-in max-w-2xl">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium fade-in">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Weight Tracker ⚖️</h1>
        <p className="text-gray-500 mt-0.5">Log and monitor your weight progress over time</p>
      </div>

      {/* Stats */}
      {latest && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <p className="text-gray-500 text-xs mb-1">Current</p>
            <p className="text-2xl font-bold text-gray-900">{latest.weight}</p>
            <p className="text-gray-400 text-xs">{latest.unit}</p>
          </div>
          <div className="card text-center">
            <p className="text-gray-500 text-xs mb-1">Change</p>
            <p className={`text-2xl font-bold ${diff > 0 ? 'text-orange-500' : diff < 0 ? 'text-green-600' : 'text-gray-900'}`}>
              {diff !== null ? (diff > 0 ? `+${diff}` : diff) : '—'}
            </p>
            <p className="text-gray-400 text-xs">vs last log</p>
          </div>
          <div className="card text-center">
            <p className="text-gray-500 text-xs mb-1">Entries</p>
            <p className="text-2xl font-bold text-gray-900">{weights.length}</p>
            <p className="text-gray-400 text-xs">total logs</p>
          </div>
        </div>
      )}

      {/* Log Form */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Log Weight</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Weight *</label>
              <input
                type="number" step="0.1" min="20" max="500"
                className="input-field" placeholder="70.5"
                value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Unit</label>
              <select className="input-field" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                <option value="kg">kg</option>
                <option value="lbs">lbs</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" className="input-field" value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <input type="text" className="input-field" placeholder="After morning run, fasted..."
              value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
            {submitting ? 'Saving...' : '+ Log Weight'}
          </button>
        </form>
      </div>

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Weight Progress</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                formatter={(v, n, p) => [`${v} ${p.payload.unit}`, 'Weight']}
              />
              <Line type="monotone" dataKey="weight" stroke="#16a34a" strokeWidth={2.5} dot={{ fill: '#16a34a', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* History */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Weight History</h3>
        {weights.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No entries yet. Log your first weight!</p>
        ) : (
          <div className="space-y-2">
            {weights.map((w, i) => (
              <div key={w._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}>
                    {i === 0 ? '⭐' : `#${i + 1}`}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{w.weight} {w.unit}</p>
                    <p className="text-gray-400 text-xs">{new Date(w.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    {w.notes && <p className="text-gray-400 text-xs italic">{w.notes}</p>}
                  </div>
                </div>
                <button onClick={() => handleDelete(w._id)} className="text-red-400 hover:text-red-600 text-sm p-2 hover:bg-red-50 rounded-lg transition-colors">
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
