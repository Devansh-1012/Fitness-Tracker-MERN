import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';

const categories = ['Cardio', 'Chest', 'Back', 'Legs', 'Arms', 'Yoga', 'Other'];
const categoryIcons = { Cardio: '🏃', Chest: '💪', Back: '🔙', Legs: '🦵', Arms: '💪', Yoga: '🧘', Other: '🏋️' };
const categoryColors = {
  Cardio: 'bg-red-100 text-red-700',
  Chest: 'bg-blue-100 text-blue-700',
  Back: 'bg-purple-100 text-purple-700',
  Legs: 'bg-green-100 text-green-700',
  Arms: 'bg-orange-100 text-orange-700',
  Yoga: 'bg-pink-100 text-pink-700',
  Other: 'bg-gray-100 text-gray-700'
};

const defaultForm = {
  exerciseName: '', category: 'Cardio', duration: '', caloriesBurned: '',
  sets: '', reps: '', notes: '', date: new Date().toISOString().split('T')[0]
};

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [filterCat, setFilterCat] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => { fetchWorkouts(); }, [filterCat]);

  const fetchWorkouts = async () => {
    setLoading(true);
    try {
      const params = filterCat ? `?category=${filterCat}` : '';
      const res = await API.get(`/workouts${params}`);
      setWorkouts(res.data.workouts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const openAdd = () => { setEditing(null); setForm(defaultForm); setShowModal(true); };
  const openEdit = (w) => {
    setEditing(w._id);
    setForm({
      exerciseName: w.exerciseName, category: w.category, duration: w.duration,
      caloriesBurned: w.caloriesBurned, sets: w.sets || '', reps: w.reps || '',
      notes: w.notes || '', date: new Date(w.date).toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await API.put(`/workouts/${editing}`, form);
        showToast('✅ Workout updated!');
      } else {
        await API.post('/workouts', form);
        showToast('✅ Workout logged!');
      }
      setShowModal(false);
      fetchWorkouts();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Error saving workout'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workout?')) return;
    try {
      await API.delete(`/workouts/${id}`);
      showToast('🗑️ Workout deleted');
      fetchWorkouts();
    } catch (err) {
      showToast('❌ Error deleting workout');
    }
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium fade-in">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workouts</h1>
          <p className="text-gray-500 mt-0.5">Track and manage your exercise sessions</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <span>+</span> Log Workout
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilterCat('')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!filterCat ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'}`}
        >All</button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat === filterCat ? '' : cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterCat === cat ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'}`}
          >
            {categoryIcons[cat]} {cat}
          </button>
        ))}
      </div>

      {/* Workout List */}
      {loading ? <LoadingSpinner fullScreen={false} /> : (
        <div className="space-y-3">
          {workouts.length === 0 ? (
            <div className="card text-center py-16">
              <span className="text-5xl block mb-4">🏋️</span>
              <p className="text-gray-500 font-medium">No workouts yet. Start logging!</p>
              <button onClick={openAdd} className="btn-primary mt-4">Log Your First Workout</button>
            </div>
          ) : (
            workouts.map(w => (
              <div key={w._id} className="card hover:shadow-md transition-shadow fade-in">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                      {categoryIcons[w.category] || '🏋️'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{w.exerciseName}</h3>
                      <div className="flex items-center flex-wrap gap-2 mt-1">
                        <span className={`badge ${categoryColors[w.category] || categoryColors.Other}`}>{w.category}</span>
                        <span className="text-gray-400 text-xs">⏱ {w.duration} min</span>
                        <span className="text-orange-500 text-xs font-medium">🔥 {w.caloriesBurned} kcal</span>
                        {w.sets && <span className="text-gray-400 text-xs">Sets: {w.sets}</span>}
                        {w.reps && <span className="text-gray-400 text-xs">Reps: {w.reps}</span>}
                      </div>
                      {w.notes && <p className="text-gray-400 text-xs mt-1 italic">📝 {w.notes}</p>}
                      <p className="text-gray-400 text-xs mt-1">📅 {new Date(w.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(w)} className="btn-secondary text-sm py-1.5 px-3">Edit</button>
                    <button onClick={() => handleDelete(w._id)} className="btn-danger text-sm py-1.5 px-3">Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit Workout' : 'Log New Workout'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Exercise Name *</label>
                <input type="text" className="input-field" placeholder="e.g. Bench Press" value={form.exerciseName}
                  onChange={e => setForm({ ...form, exerciseName: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category *</label>
                  <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {categories.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Date *</label>
                  <input type="date" className="input-field" value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Duration (min) *</label>
                  <input type="number" className="input-field" placeholder="30" value={form.duration} min="1"
                    onChange={e => setForm({ ...form, duration: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Calories Burned *</label>
                  <input type="number" className="input-field" placeholder="200" value={form.caloriesBurned} min="0"
                    onChange={e => setForm({ ...form, caloriesBurned: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Sets (optional)</label>
                  <input type="number" className="input-field" placeholder="3" value={form.sets} min="0"
                    onChange={e => setForm({ ...form, sets: e.target.value })} />
                </div>
                <div>
                  <label className="label">Reps (optional)</label>
                  <input type="number" className="input-field" placeholder="12" value={form.reps} min="0"
                    onChange={e => setForm({ ...form, reps: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Notes (optional)</label>
                <textarea className="input-field resize-none" rows="2" placeholder="Any notes about this workout..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} maxLength={200} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
                  {submitting ? 'Saving...' : editing ? 'Update' : 'Log Workout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
