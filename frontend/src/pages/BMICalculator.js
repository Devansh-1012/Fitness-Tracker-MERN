import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import LoadingSpinner from '../components/shared/LoadingSpinner';

const BMI_RANGES = [
  { label: 'Severely Underweight', range: '< 16.0', color: 'bg-blue-700', pct: 10 },
  { label: 'Underweight', range: '16.0 – 18.4', color: 'bg-blue-400', pct: 20 },
  { label: 'Normal Weight', range: '18.5 – 24.9', color: 'bg-green-500', pct: 35 },
  { label: 'Overweight', range: '25.0 – 29.9', color: 'bg-yellow-400', pct: 55 },
  { label: 'Obese Class I', range: '30.0 – 34.9', color: 'bg-orange-400', pct: 70 },
  { label: 'Obese Class II', range: '35.0 – 39.9', color: 'bg-red-500', pct: 85 },
  { label: 'Obese Class III', range: '≥ 40.0', color: 'bg-red-700', pct: 100 },
];

const categoryColor = {
  'Underweight': 'text-blue-600 bg-blue-50',
  'Normal Weight': 'text-green-600 bg-green-50',
  'Overweight': 'text-yellow-600 bg-yellow-50',
  'Obese': 'text-red-600 bg-red-50',
};

export default function BMICalculator() {
  const [form, setForm] = useState({ height: '', weight: '', unit: 'metric' });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [histLoading, setHistLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try {
      const res = await API.get('/bmi/history');
      setHistory(res.data.history);
    } catch (err) { console.error(err); }
    finally { setHistLoading(false); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await API.post('/bmi/calculate', form);
      setResult(res.data);
      fetchHistory();
      showToast('✅ BMI calculated!');
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Error calculating BMI'));
    } finally {
      setLoading(false);
    }
  };

  const getBMIPosition = (bmi) => {
    if (bmi < 16) return 5;
    if (bmi < 18.5) return 15;
    if (bmi < 25) return 30;
    if (bmi < 30) return 48;
    if (bmi < 35) return 62;
    if (bmi < 40) return 77;
    return 92;
  };

  return (
    <div className="space-y-6 fade-in max-w-2xl">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium fade-in">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">BMI Calculator 📏</h1>
        <p className="text-gray-500 mt-0.5">Calculate your Body Mass Index</p>
      </div>

      {/* Calculator Card */}
      <div className="card">
        <form onSubmit={handleCalculate} className="space-y-4">
          {/* Unit Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
            {['metric', 'imperial'].map(u => (
              <button
                key={u} type="button"
                onClick={() => setForm({ ...form, unit: u, height: '', weight: '' })}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${form.unit === u ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {u === 'metric' ? '📏 Metric (cm/kg)' : '📐 Imperial (in/lbs)'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">
                Height ({form.unit === 'metric' ? 'cm' : 'inches'}) *
              </label>
              <input
                type="number" step="0.1" min="50" max="300"
                className="input-field"
                placeholder={form.unit === 'metric' ? 'e.g. 175' : 'e.g. 69'}
                value={form.height}
                onChange={e => setForm({ ...form, height: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">
                Weight ({form.unit === 'metric' ? 'kg' : 'lbs'}) *
              </label>
              <input
                type="number" step="0.1" min="20" max="500"
                className="input-field"
                placeholder={form.unit === 'metric' ? 'e.g. 70' : 'e.g. 155'}
                value={form.weight}
                onChange={e => setForm({ ...form, weight: e.target.value })}
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? 'Calculating...' : 'Calculate BMI'}
          </button>
        </form>

        {/* Result */}
        {result && (
          <div className="mt-6 pt-6 border-t border-gray-100 fade-in">
            <div className="text-center mb-6">
              <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-lg font-bold mb-3 ${categoryColor[result.category] || 'text-gray-600 bg-gray-50'}`}>
                {result.bmi} — {result.category}
              </div>
              <p className="text-gray-500 text-sm">
                {result.category === 'Normal Weight' ? '🎉 You\'re in the healthy range! Keep it up!' :
                 result.category === 'Underweight' ? '💙 Consider consulting a nutritionist for guidance.' :
                 result.category === 'Overweight' ? '💪 Regular exercise and balanced diet can help.' :
                 '🏥 Consider consulting a healthcare professional.'}
              </p>
            </div>

            {/* BMI Bar */}
            <div className="relative mb-6">
              <div className="flex h-4 rounded-full overflow-hidden">
                <div className="flex-1 bg-blue-400" />
                <div className="flex-1 bg-green-500" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-1 bg-orange-400" />
                <div className="flex-1 bg-red-500" />
              </div>
              <div
                className="absolute -top-1 w-4 h-6 bg-gray-900 rounded-full border-2 border-white shadow-md transition-all duration-500"
                style={{ left: `calc(${getBMIPosition(result.bmi)}% - 8px)` }}
              />
              <div className="flex justify-between mt-2 text-xs text-gray-400">
                <span>16</span><span>18.5</span><span>25</span><span>30</span><span>40+</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BMI Ranges Table */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">BMI Categories</h3>
        <div className="space-y-2">
          {BMI_RANGES.map(r => (
            <div key={r.label} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${r.color}`} />
              <span className="text-sm text-gray-700 flex-1">{r.label}</span>
              <span className="text-sm text-gray-400 font-mono">{r.range}</span>
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">BMI History</h3>
        {histLoading ? <LoadingSpinner fullScreen={false} /> : history.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No history yet. Calculate your BMI above!</p>
        ) : (
          <div className="space-y-2">
            {history.map((h, i) => (
              <div key={h._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`text-sm font-semibold px-3 py-1 rounded-full ${categoryColor[h.category] || 'text-gray-600 bg-gray-100'}`}>
                    {h.bmi}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">{h.category}</p>
                    <p className="text-xs text-gray-400">{h.height}{h.unit === 'metric' ? 'cm' : 'in'} • {h.weight}{h.unit === 'metric' ? 'kg' : 'lbs'}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400">{new Date(h.date).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
