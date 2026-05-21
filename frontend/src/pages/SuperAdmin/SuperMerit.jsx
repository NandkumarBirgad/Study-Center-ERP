import React, { useState, useEffect, useRef } from 'react';
import { 
  Award, UploadCloud, CheckCircle, Search, Trash2, Edit2, AlertCircle, 
  Filter, Users, GraduationCap, Clock, Check, X, ClipboardList, Info, FileSpreadsheet 
} from 'lucide-react';
import { meritListAPI } from '../../api/meritList';
import toast from 'react-hot-toast';

export default function SuperMerit() {
  const [stats, setStats] = useState({
    totalMeritStudents: 0,
    scholarshipStudents: 0,
    nonScholarshipStudents: 0,
    admissionConverted: 0,
    pendingAdmissions: 0,
  });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [convertedFilter, setConvertedFilter] = useState('');
  const [uploadLog, setUploadLog] = useState([
    { id: 1, filename: 'offline_merit_list_2026_mpsc.csv', count: 124, date: '2026-05-18T14:23:00Z', status: 'Completed' },
    { id: 2, filename: 'offline_merit_list_2026_upsc.csv', count: 85, date: '2026-05-15T09:12:00Z', status: 'Completed' }
  ]);

  // Modal / Form state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [rawText, setRawText] = useState('');
  const [parsedPreview, setParsedPreview] = useState([]);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadData();
  }, [search, statusFilter, convertedFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        meritListAPI.getAnalytics(),
        meritListAPI.getStudents({
          search,
          status: statusFilter,
          converted: convertedFilter
        })
      ]);
      if (statsRes.data?.success) setStats(statsRes.data.data);
      if (listRes.data?.success) setStudents(listRes.data.data);
    } catch (err) {
      toast.error('Failed to load merit database');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (student) => {
    setEditForm({ ...student });
    setIsEditing(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await meritListAPI.updateStudent(editForm._id, editForm);
      if (res.data?.success) {
        toast.success('Record updated');
        setIsEditing(false);
        loadData();
      }
    } catch (err) {
      toast.error('Failed to update record');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      const res = await meritListAPI.deleteStudent(id);
      if (res.data?.success) {
        toast.success('Record deleted');
        loadData();
      }
    } catch (err) {
      toast.error('Failed to delete record');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      processCSVText(text, file.name);
    };
    reader.readAsText(file);
  };

  const processCSVText = (text, fileName = 'manual_input.csv') => {
    try {
      const lines = text.split('\n').map(line => line.trim()).filter(Boolean);
      if (lines.length < 2) {
        toast.error('File must contain a header and data row');
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
      
      const parsed = lines.slice(1).map(line => {
        const values = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            values.push(current.trim().replace(/^["']|["']$/g, ''));
            current = '';
          } else {
            current += char;
          }
        }
        values.push(current.trim().replace(/^["']|["']$/g, ''));

        const row = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        return row;
      });

      const normalized = parsed.map(p => {
        const rollNumber = p.rollNumber || p['Roll Number'] || p['Application ID'] || p['Roll No'] || p['roll_number'] || '';
        const fullName = p.fullName || p['Student Name'] || p['Name'] || p['full_name'] || '';
        const marks = Number(p.marks || p['Marks'] || p['Score'] || p['marks'] || 0);
        const rank = Number(p.rank || p['Rank'] || p['rank'] || 9999);
        const scholarshipStatus = p.scholarshipStatus || p['Scholarship Status'] || p['Scholarship'] || p['scholarship_status'] || 'Scholarship';
        const course = p.course || p['Course'] || p['Subject'] || '';
        const center = p.center || p['Center'] || p['Branch'] || '';
        const eligibleFacilities = p.eligibleFacilities || p['Eligible Facilities'] || p['Facilities'] || 'Hostel,Mess,Library';

        return { rollNumber, fullName, marks, rank, scholarshipStatus, course, center, eligibleFacilities };
      }).filter(n => n.rollNumber && n.fullName);

      if (normalized.length === 0) {
        toast.error('No valid student records found. Check columns.');
        return;
      }

      setParsedPreview(normalized);
      setUploadLog(prev => [
        { id: Date.now(), filename: fileName, count: normalized.length, date: new Date().toISOString(), status: 'Preview' },
        ...prev
      ]);
      toast.success(`Parsed ${normalized.length} records.`);
    } catch (error) {
      toast.error('Failed to parse CSV file');
    }
  };

  const submitUpload = async () => {
    if (parsedPreview.length === 0) return;
    try {
      const res = await meritListAPI.uploadList(parsedPreview);
      if (res.data?.success) {
        toast.success('Merit database updated');
        setParsedPreview([]);
        setIsUploading(false);
        setUploadLog(prev => prev.map(log => log.status === 'Preview' ? { ...log, status: 'Completed' } : log));
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit merit list');
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Award className="w-5 h-5 text-gray-500" />
            Merit List Database
          </h1>
          <p className="text-xs text-gray-500">Offline exam merit roster, auto-benefit validation and admissions audit.</p>
        </div>
        <button 
          onClick={() => setIsUploading(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 text-white rounded text-xs font-semibold hover:bg-gray-900 transition-colors shadow-sm cursor-pointer">
          <UploadCloud className="w-4 h-4" />
          Bulk Upload (CSV)
        </button>
      </div>

      {/* Corporate Dense Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total Ranks', val: stats.totalMeritStudents },
          { label: 'Scholarship', val: stats.scholarshipStudents },
          { label: 'Regular (Normal)', val: stats.nonScholarshipStudents },
          { label: 'Admitted', val: stats.admissionConverted },
          { label: 'Pending', val: stats.pendingAdmissions },
        ].map((c, idx) => (
          <div key={idx} className="bg-white rounded border border-gray-200 p-3 shadow-sm">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{c.label}</p>
            <p className="text-xl font-extrabold text-gray-800 mt-1 font-mono">{c.val}</p>
          </div>
        ))}
      </div>

      {/* Main Database Table Container */}
      <div className="bg-white rounded border border-gray-200 shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-3 border-b border-gray-200 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Search by roll number, student name, course..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white" 
            />
          </div>
          
          <div className="flex gap-2">
            <select 
              value={statusFilter} 
              onChange={e => setStatusFilter(e.target.value)}
              className="px-2 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white">
              <option value="">All Scholarships</option>
              <option value="Scholarship">Scholarship Holders</option>
              <option value="Regular">Regular Students</option>
            </select>

            <select 
              value={convertedFilter} 
              onChange={e => setConvertedFilter(e.target.value)}
              className="px-2 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white">
              <option value="">All Admissions</option>
              <option value="true">Admitted</option>
              <option value="false">Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Rank', 'Roll Number', 'Student Name', 'Marks', 'Course', 'Target Center', 'Eligible Facilities', 'Admission Status', 'Actions'].map(h => (
                  <th key={h} className="px-3 py-2 text-gray-500 font-bold uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={9} className="text-center py-10 text-gray-400">Loading database roster...</td></tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-400">
                    <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    <p className="font-semibold text-xs text-gray-500">No merit students found</p>
                  </td>
                </tr>
              ) : students.map(s => (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 font-bold font-mono">#{s.rank}</td>
                  <td className="px-3 py-2 font-mono text-gray-600 font-semibold">{s.rollNumber}</td>
                  <td className="px-3 py-2 font-semibold text-gray-800">{s.fullName}</td>
                  <td className="px-3 py-2 font-mono text-gray-600">{s.marks} / 100</td>
                  <td className="px-3 py-2 text-gray-600">{s.course || '—'}</td>
                  <td className="px-3 py-2 text-gray-600">{s.center || '—'}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1 flex-wrap">
                      {s.eligibleFacilities?.map(f => (
                        <span key={f} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200 capitalize">{f}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                      s.isConverted ? 'bg-gray-100 text-gray-800 border border-gray-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {s.isConverted ? 'Admitted' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEditClick(s)}
                        className="p-1 rounded text-gray-600 hover:bg-gray-100" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(s._id)}
                        className="p-1 rounded text-red-600 hover:bg-red-50" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Muted History & Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Upload Log */}
        <div className="bg-white rounded border border-gray-200 p-4 md:col-span-2">
          <h2 className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-gray-500" /> Recent Imports
          </h2>
          <div className="space-y-2">
            {uploadLog.map(log => (
              <div key={log.id} className="flex items-center justify-between p-2 rounded border border-gray-100 bg-gray-50/50">
                <div>
                  <p className="text-xs font-bold text-gray-700">{log.filename}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{new Date(log.date).toLocaleDateString()} • {log.count} students</p>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-gray-200 text-gray-700">{log.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Guidelines */}
        <div className="bg-gray-50 rounded border border-gray-200 p-4 text-gray-700 flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold mb-2 flex items-center gap-1.5 text-gray-800">
              <Info className="w-3.5 h-3.5 text-gray-500" /> Column Template Format
            </h2>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Ensure your CSV column headers match precisely:
            </p>
            <ul className="text-[10px] font-mono text-gray-600 mt-3 space-y-1.5 pl-2 border-l border-gray-300">
              <li>• <span className="font-bold text-gray-800">Roll Number</span> (Unique ID)</li>
              <li>• <span className="font-bold text-gray-800">Student Name</span></li>
              <li>• <span className="font-bold text-gray-800">Marks</span> (Max 100)</li>
              <li>• <span className="font-bold text-gray-800">Rank</span> (Integer)</li>
              <li>• <span className="font-bold text-gray-800">Scholarship Status</span></li>
              <li>• <span className="font-bold text-gray-800">Course</span></li>
              <li>• <span className="font-bold text-gray-800">Center</span></li>
            </ul>
          </div>
          <div className="mt-4 p-2 rounded bg-gray-200/50 text-[10px] text-gray-500 font-medium">
            Duplicates are automatically rejected by Roll Number verification.
          </div>
        </div>
      </div>

      {/* Edit Student Modal */}
      {isEditing && editForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-gray-300 w-full max-w-md p-5 shadow-lg">
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="font-bold text-gray-800 text-sm">Edit Merit Student</h3>
              <button onClick={() => setIsEditing(false)} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 mb-1">Roll / Application ID</label>
                  <input value={editForm.rollNumber} onChange={e => setEditForm({ ...editForm, rollNumber: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 font-mono" required />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Rank</label>
                  <input type="number" value={editForm.rank} onChange={e => setEditForm({ ...editForm, rank: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 font-mono" required />
                </div>
              </div>

              <div>
                <label className="block text-gray-500 mb-1">Student Name</label>
                <input value={editForm.fullName} onChange={e => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500" required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 mb-1">Score / Marks</label>
                  <input type="number" value={editForm.marks} onChange={e => setEditForm({ ...editForm, marks: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500" required />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Course</label>
                  <input value={editForm.course} onChange={e => setEditForm({ ...editForm, course: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 mb-1">Scholarship Type</label>
                  <select value={editForm.scholarshipStatus} onChange={e => setEditForm({ ...editForm, scholarshipStatus: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white">
                    <option value="Scholarship">Scholarship</option>
                    <option value="Regular">Regular</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Target Center</label>
                  <input value={editForm.center} onChange={e => setEditForm({ ...editForm, center: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500" />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-3 mt-4">
                <button type="button" onClick={() => setIsEditing(false)} className="px-3 py-1.5 border rounded text-xs font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-3 py-1.5 bg-gray-800 text-white rounded text-xs font-semibold hover:bg-gray-900">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Merit Database Modal */}
      {isUploading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-gray-300 w-full max-w-lg p-5 shadow-lg">
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                <UploadCloud className="w-4 h-4" /> Import Offline Roster (CSV)
              </h3>
              <button onClick={() => { setIsUploading(false); setParsedPreview([]); }} className="p-1 rounded hover:bg-gray-100"><X className="w-4 h-4" /></button>
            </div>

            {parsedPreview.length === 0 ? (
              <div className="space-y-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-gray-300 hover:border-gray-500 rounded p-6 text-center cursor-pointer transition-colors bg-gray-50/50 hover:bg-gray-50">
                  <FileSpreadsheet className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-xs font-bold text-gray-700">Click to select CSV File</p>
                  <p className="text-[10px] text-gray-400 mt-1">Supports standard offline rosters</p>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv" className="hidden" />
                </div>

                <div className="border border-gray-200 rounded p-3 bg-gray-50/30">
                  <p className="text-[10px] font-bold text-gray-600 flex items-center gap-1 mb-1.5">
                    <Info className="w-3.5 h-3.5 text-gray-400" /> Direct Text Input (CSV comma list)
                  </p>
                  <textarea 
                    value={rawText}
                    onChange={e => setRawText(e.target.value)}
                    placeholder="Roll Number,Student Name,Marks,Rank,Scholarship Status,Course,Center,Eligible Facilities&#10;APP-2026-001,John Doe,85,1,Scholarship,UPSC,Main Center,hostel"
                    rows={4}
                    className="w-full p-2 border rounded font-mono text-[10px] focus:outline-none focus:border-gray-500 bg-white"
                  />
                  <div className="flex justify-end mt-2">
                    <button 
                      onClick={() => processCSVText(rawText)}
                      disabled={!rawText.trim()}
                      className="px-2 py-1 bg-gray-700 hover:bg-gray-800 text-white rounded text-[10px] font-semibold disabled:opacity-50">
                      Parse Text
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-gray-100 border border-gray-200 p-2 rounded text-[11px] text-gray-700">
                  <span className="font-semibold">Ready to import: {parsedPreview.length} records parsed</span>
                  <button 
                    onClick={() => setParsedPreview([])}
                    className="text-xs text-gray-500 font-bold hover:underline">Reset</button>
                </div>

                <div className="border border-gray-200 rounded max-h-48 overflow-y-auto">
                  <table className="w-full text-[10px] text-left">
                    <thead className="bg-gray-50 sticky top-0 border-b border-gray-200">
                      <tr>
                        {['Rank', 'Roll No', 'Name', 'Marks', 'Scholarship'].map(h => (
                          <th key={h} className="p-1.5 text-gray-500 font-bold uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {parsedPreview.map((p, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="p-1.5 font-bold">#{p.rank}</td>
                          <td className="p-1.5 font-mono">{p.rollNumber}</td>
                          <td className="p-1.5 font-semibold text-gray-800">{p.fullName}</td>
                          <td className="p-1.5 font-mono">{p.marks}</td>
                          <td className="p-1.5">
                            <span className="px-1 py-0.5 rounded text-[9px] bg-gray-100 text-gray-700 border border-gray-200">{p.scholarshipStatus}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button 
                  onClick={submitUpload}
                  className="w-full py-2 bg-gray-800 hover:bg-gray-900 text-white rounded text-xs font-semibold transition-colors shadow-sm">
                  Save {parsedPreview.length} Records to Database
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
