import React, { useState, useEffect, useRef } from 'react';
import { UserPlus, Search, Users, GraduationCap, Phone, X, Check, Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { centerAdminAPI } from '../../api';
import { meritListAPI } from '../../api/meritList';
import toast from 'react-hot-toast';
import ReceiptPrint from '../../components/common/ReceiptPrint';

// ── Admission Form Modal ────────────────────────────────────────────────────
const AdmissionModal = ({ centerId, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    applicationId: '', fullName: '', mobile: '', parentMobile: '', address: '',
    aadhaar: '', course: '', dob: '', percentage: '',
    scholarshipStatus: 'Regular',
    selectedFacilities: { hostel: false, mess: false, library: false, studyHall: false },
    amountPaid: '', paymentMode: 'Cash', monthsPaid: '1',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFac = (key) => setForm(f => ({ ...f, selectedFacilities: { ...f.selectedFacilities, [key]: !f.selectedFacilities[key] } }));

  // Live Merit List Database Lookup
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      const roll = form.applicationId?.trim();
      if (roll && roll.length >= 3) {
        try {
          const { data } = await meritListAPI.lookupStudent(roll);
          if (data?.success && data.exists) {
            const m = data.data;
            toast.success(`Merit Student Found! 🎓 Name: ${m.fullName}. Applying scholarship benefits!`);
            
            // Map eligible facilities list to checkboxes
            const facilities = { hostel: false, mess: false, library: false, studyHall: false };
            if (m.eligibleFacilities && Array.isArray(m.eligibleFacilities)) {
              m.eligibleFacilities.forEach(f => {
                const clean = f.toLowerCase().trim();
                if (clean.includes('hostel')) facilities.hostel = true;
                if (clean.includes('mess')) facilities.mess = true;
                if (clean.includes('library')) facilities.library = true;
                if (clean.includes('study')) facilities.studyHall = true;
              });
            }

            setForm(prev => ({
              ...prev,
              fullName: m.fullName || prev.fullName,
              course: m.course || prev.course,
              scholarshipStatus: m.scholarshipStatus || 'Scholarship',
              selectedFacilities: facilities,
              amountPaid: '0', // Scholarship is free
            }));
          } else {
            // Revert back to Regular if they enter a roll number that doesn't exist
            setForm(prev => ({
              ...prev,
              scholarshipStatus: 'Regular'
            }));
          }
        } catch (err) {
          // Silent catch
        }
      }
    }, 600); // 600ms debounce
    return () => clearTimeout(delayDebounce);
  }, [form.applicationId]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await centerAdminAPI.admitStudent(centerId, form);
      setResult(data.data);
      toast.success('Admission successful!');
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Admission failed');
    } finally {
      setLoading(false);
    }
  };

  if (result) return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        <div className="flex items-center justify-between border-b pb-4 mb-4 print:hidden">
          <div className="flex items-center gap-2">
            <Check className="w-6 h-6 text-emerald-600" />
            <h2 className="font-bold text-gray-900 text-lg">Admission Successful!</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>

        {/* Receipt Container */}
        <div className="overflow-y-auto max-h-[60vh] border p-2 bg-gray-50 rounded-xl print:border-0 print:p-0 print:bg-white print:max-h-none">
          <ReceiptPrint
            receiptNo={`ADM-${result.prn?.replace('PRN-', '') || new Date().getTime()}`}
            paymentDate={new Date()}
            studentName={result.student?.fullName || form.fullName}
            prn={result.prn}
            applicationId={result.student?.applicationId || form.applicationId}
            mobile={result.student?.mobile || form.mobile}
            course={result.student?.course || form.course}
            scholarshipStatus={result.student?.scholarshipStatus || form.scholarshipStatus}
            facilitiesOpted={[
              form.selectedFacilities?.hostel && '🏠 Hostel',
              form.selectedFacilities?.mess && '🍽️ Mess',
              form.selectedFacilities?.library && '📚 Library',
              form.selectedFacilities?.studyHall && '📖 Study Hall'
            ].filter(Boolean)}
            items={Number(form.amountPaid) > 0 ? [
              {
                description: 'General Admission & Registration Fee',
                period: `${form.monthsPaid} Month(s)`,
                rate: Number(form.amountPaid) / (Number(form.monthsPaid) || 1),
                fine: 0,
                total: Number(form.amountPaid)
              }
            ] : [
              {
                description: form.scholarshipStatus === 'Scholarship' 
                  ? 'General Admission & Registration Fee (Scholarship 6-Months Free)'
                  : 'General Admission & Registration Fee',
                period: form.scholarshipStatus === 'Scholarship' ? '6 Months' : '1 Month',
                rate: 0,
                fine: 0,
                total: 0
              }
            ]}
            paymentMode={form.paymentMode}
            remarks={form.scholarshipStatus === 'Scholarship' ? 'Scholarship admission. 6 Months facilities free.' : 'Regular admission fee.'}
            validityEnd={result.validityEnd}
          />
        </div>

        <div className="flex gap-3 mt-5 print:hidden">
          <button onClick={() => window.print()} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold hover:bg-gray-50">
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg text-white text-sm font-semibold" style={{ background: '#10b981' }}>Done</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white flex items-center justify-between p-6 border-b z-10">
          <h2 className="text-lg font-bold text-gray-900">New Student Admission</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Application ID *', name: 'applicationId', placeholder: 'APP-2025-001' },
              { label: 'Full Name *', name: 'fullName', placeholder: 'Student full name' },
              { label: 'Mobile *', name: 'mobile', placeholder: '9876543210' },
              { label: 'Parent Mobile', name: 'parentMobile', placeholder: '9876543210' },
              { label: 'Aadhaar No', name: 'aadhaar', placeholder: '12 digit number' },
              { label: 'Course', name: 'course', placeholder: 'UPSC / MPSC / Banking' },
              { label: 'Date of Birth', name: 'dob', type: 'date' },
              { label: '% / CGPA', name: 'percentage', placeholder: 'Last qualification %' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                <input type={f.type || 'text'} name={f.name} value={form[f.name]} onChange={handle}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500"
                  required={f.name === 'applicationId' || f.name === 'fullName' || f.name === 'mobile'} />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
            <textarea name="address" value={form.address} onChange={handle} rows={2}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500"
              placeholder="Full address" />
          </div>

          {/* Scholarship */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Scholarship Status</label>
            <div className="flex gap-3">
              {['Regular', 'Scholarship'].map(s => (
                <label key={s} className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer text-sm font-medium transition-all ${form.scholarshipStatus === s ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-600'}`}>
                  <input type="radio" name="scholarshipStatus" value={s} checked={form.scholarshipStatus === s} onChange={handle} className="hidden" />
                  {s === 'Scholarship' ? '🎓' : '👤'} {s}
                </label>
              ))}
            </div>
          </div>

          {/* Facilities */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Facilities Required</label>
            <div className="flex flex-wrap gap-2">
              {[['hostel', '🏠 Hostel'], ['mess', '🍽️ Mess'], ['library', '📚 Library'], ['studyHall', '📖 Study Hall']].map(([key, label]) => (
                <button key={key} type="button" onClick={() => handleFac(key)}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${form.selectedFacilities[key] ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
            <p className="text-sm font-medium text-gray-700 mb-3">Initial Fee Payment</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Amount (₹)</label>
                <input type="number" name="amountPaid" value={form.amountPaid} onChange={handle}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Months</label>
                <input type="number" name="monthsPaid" value={form.monthsPaid} onChange={handle} min="1" max="12"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Mode</label>
                <select name="paymentMode" value={form.paymentMode} onChange={handle}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 bg-white">
                  {['Cash', 'UPI', 'Online', 'Card'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all"
            style={{ background: loading ? '#6ee7b7' : '#10b981' }}>
            {loading ? 'Processing...' : 'Admit Student'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Main Admission Page ─────────────────────────────────────────────────────
const CenterAdmission = () => {
  const { user } = useAuth();
  const centerId = user?.centerId;
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');

  const fetchStudents = () => {
    if (!centerId) return;
    const params = {};
    if (search) params.search = search;
    if (filter) params.scholarship = filter;
    centerAdminAPI.getStudents(centerId, params)
      .then(r => setStudents(r.data?.data || []))
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStudents(); }, [centerId, search, filter]);

  const today = new Date();

  return (
    <div>
      {showModal && <AdmissionModal centerId={centerId} onClose={() => setShowModal(false)} onSuccess={fetchStudents} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admission Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">{students.length} students enrolled</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md transition-all hover:shadow-lg"
          style={{ background: '#10b981' }}>
          <UserPlus className="w-4 h-4" /> New Admission
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, PRN, mobile…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 bg-white">
          <option value="">All Students</option>
          <option value="Regular">Regular</option>
          <option value="Scholarship">Scholarship</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: '#f0fdf4' }}>
              {['Application ID', 'Name', 'Mobile', 'Course', 'PRN', 'Status', 'Validity', 'Facilities'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">Loading…</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">
                <GraduationCap className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No students found
              </td></tr>
            ) : students.map(s => {
              const isExpired = s.validityEnd && new Date(s.validityEnd) < today;
              return (
                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.applicationId}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{s.fullName}</td>
                  <td className="px-4 py-3 text-gray-600">{s.mobile}</td>
                  <td className="px-4 py-3 text-gray-600">{s.course || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-emerald-600">{s.prn || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${s.scholarshipStatus === 'Scholarship' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                      {s.scholarshipStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${isExpired ? 'text-red-500' : 'text-emerald-600'}`}>
                      {s.validityEnd ? new Date(s.validityEnd).toLocaleDateString() : '—'}
                      {isExpired && ' ⚠️'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {[s.facilities?.hostel && '🏠', s.facilities?.mess && '🍽️', s.facilities?.library && '📚'].filter(Boolean).join(' ') || 'None'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CenterAdmission;
