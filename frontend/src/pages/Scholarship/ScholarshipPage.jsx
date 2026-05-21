import React, { useState, useEffect } from 'react';
import { Award, Upload, CheckCircle, XCircle, Search } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const ScholarshipPage = () => {
  const [tab, setTab] = useState('list');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [verifyId, setVerifyId] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [stats, setStats] = useState(null);
  const [bulkText, setBulkText] = useState('');
  const [examYear, setExamYear] = useState(new Date().getFullYear().toString());

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchRecords(); fetchStats(); }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/scholarships`, { headers });
      setRecords(res.data.data || []);
    } catch (e) { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/scholarships/stats`, { headers });
      setStats(res.data.data);
    } catch (e) {}
  };

  const handleVerify = async () => {
    if (!verifyId) return;
    try {
      const res = await axios.get(`${API}/scholarships/verify/${verifyId}`, { headers });
      setVerifyResult(res.data);
    } catch (e) { toast.error('Verification failed'); }
  };

  const handleBulkUpload = async () => {
    try {
      const rows = bulkText.trim().split('\n').map(line => {
        const [applicationId, fullName, rank, marks, discountPercent] = line.split(',').map(s => s.trim());
        return { applicationId, fullName, rank: parseInt(rank), marks: parseFloat(marks), discountPercent: parseFloat(discountPercent) };
      });
      await axios.post(`${API}/scholarships/upload`, { students: rows, examYear }, { headers });
      toast.success(`${rows.length} records uploaded!`);
      setBulkText(''); fetchRecords(); fetchStats();
    } catch (e) { toast.error(e.response?.data?.error || 'Upload failed'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Award className="w-8 h-8 text-yellow-500" /> Scholarship Management
        </h1>
        <p className="text-gray-500 mt-1">Merit list, rank storage & eligibility verification</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card"><p className="text-sm text-gray-600">Total Scholars</p><p className="text-3xl font-bold text-yellow-600 mt-1">{stats.total}</p></div>
          {stats.byYear?.slice(0, 2).map(y => (
            <div key={y._id} className="card"><p className="text-sm text-gray-600">Year {y._id}</p><p className="text-3xl font-bold text-gray-900 mt-1">{y.count}</p></div>
          ))}
        </div>
      )}

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[['list','Merit List'],['verify','Verify Student'],['upload','Bulk Upload']].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${tab === t ? 'bg-white shadow text-yellow-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'list' && (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-gray-200">
              {['Rank','Application ID','Name','Marks','Discount','Year'].map(h => (
                <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-700">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {records.map(r => (
                <tr key={r._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4"><span className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-700 font-bold flex items-center justify-center text-sm">{r.rank}</span></td>
                  <td className="py-3 px-4 font-mono text-sm text-indigo-600">{r.applicationId}</td>
                  <td className="py-3 px-4 font-medium text-gray-900">{r.fullName}</td>
                  <td className="py-3 px-4 text-gray-700">{r.marks}</td>
                  <td className="py-3 px-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">{r.discountPercent}% OFF</span></td>
                  <td className="py-3 px-4 text-gray-500">{r.examYear}</td>
                </tr>
              ))}
              {records.length === 0 && !loading && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No merit list uploaded yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'verify' && (
        <div className="card max-w-lg">
          <h2 className="text-lg font-bold mb-4">Verify Student Eligibility</h2>
          <div className="flex gap-2 mb-4">
            <input value={verifyId} onChange={e => setVerifyId(e.target.value)} placeholder="Enter Application ID / RSC Number"
              className="input flex-1" onKeyDown={e => e.key === 'Enter' && handleVerify()} />
            <button onClick={handleVerify} className="btn-primary flex items-center gap-1"><Search className="w-4 h-4" /> Verify</button>
          </div>
          {verifyResult && (
            <div className={`p-4 rounded-xl border ${verifyResult.eligible ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                {verifyResult.eligible ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-gray-400" />}
                <span className="font-bold">{verifyResult.message}</span>
              </div>
              {verifyResult.eligible && verifyResult.data && (
                <div className="grid grid-cols-2 gap-3 text-sm mt-3">
                  <div><p className="text-gray-500">Rank</p><p className="font-bold text-lg text-yellow-600">#{verifyResult.data.rank}</p></div>
                  <div><p className="text-gray-500">Marks</p><p className="font-bold text-lg">{verifyResult.data.marks}</p></div>
                  <div><p className="text-gray-500">Discount</p><p className="font-bold text-lg text-green-600">{verifyResult.data.discountPercent}%</p></div>
                  <div><p className="text-gray-500">Year</p><p className="font-bold text-lg">{verifyResult.data.examYear}</p></div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'upload' && (
        <div className="card max-w-2xl">
          <h2 className="text-lg font-bold mb-2">Bulk Merit List Upload</h2>
          <p className="text-sm text-gray-500 mb-4">One student per line: <code className="bg-gray-100 px-2 py-1 rounded text-xs">applicationId, fullName, rank, marks, discountPercent</code></p>
          <input value={examYear} onChange={e => setExamYear(e.target.value)} placeholder="Exam Year (e.g. 2025)" className="input w-full mb-3" />
          <textarea rows={8} value={bulkText} onChange={e => setBulkText(e.target.value)}
            placeholder={"RSC001, Rahul Sharma, 1, 95.5, 100\nRSC002, Priya Patil, 2, 92.0, 75"}
            className="input w-full font-mono text-sm resize-none mb-3" />
          <button onClick={handleBulkUpload} className="btn-primary flex items-center gap-2">
            <Upload className="w-4 h-4" /> Upload Merit List
          </button>
        </div>
      )}
    </div>
  );
};

export default ScholarshipPage;
