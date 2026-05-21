import React, { useState, useEffect } from 'react';
import { 
  Users, Building2, Search, RefreshCw, GraduationCap, 
  Hotel, Utensils, Book, AlertCircle, ChevronDown, ChevronRight, CheckCircle2, XCircle
} from 'lucide-react';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

export default function SuperStudents() {
  const [students, setStudents] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [activeCenterId, setActiveCenterId] = useState(''); // Empty string means "All Centers"
  const [statusFilter, setStatusFilter] = useState('');
  const [scholarshipFilter, setScholarshipFilter] = useState('');

  // Expand/collapse center tables state
  const [expandedCenters, setExpandedCenters] = useState({});

  useEffect(() => {
    loadData();
  }, [search, activeCenterId, statusFilter, scholarshipFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [studentsRes, centersRes] = await Promise.all([
        axios.get('/super/students', {
          params: {
            search,
            centerId: activeCenterId,
            status: statusFilter
          }
        }),
        axios.get('/super/centers')
      ]);

      const loadedStudents = studentsRes.data?.data || [];
      const loadedCenters = centersRes.data?.data || [];
      
      setStudents(loadedStudents);
      setCenters(loadedCenters);

      // Initialize all centers as expanded by default
      const expandMap = {};
      loadedCenters.forEach(c => {
        expandMap[c._id] = true;
      });
      setExpandedCenters(expandMap);
    } catch (err) {
      toast.error('Failed to load students and centers database');
    } finally {
      setLoading(false);
    }
  };

  const toggleCenterExpanded = (id) => {
    setExpandedCenters(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Group students by centerId
  const getStudentsByCenter = (centerId) => {
    let list = students.filter(s => {
      const targetId = s.centerId?._id || s.centerId;
      return String(targetId) === String(centerId);
    });

    if (scholarshipFilter) {
      list = list.filter(s => s.scholarshipStatus === scholarshipFilter);
    }

    return list;
  };

  // Calculate statistics per center
  const getCenterStats = (centerId) => {
    const list = students.filter(s => {
      const targetId = s.centerId?._id || s.centerId;
      return String(targetId) === String(centerId);
    });

    return {
      total: list.length,
      active: list.filter(s => s.isActive).length,
      scholarship: list.filter(s => s.scholarshipStatus === 'Scholarship').length,
      hostel: list.filter(s => s.facilities?.hostel).length,
      mess: list.filter(s => s.facilities?.mess).length,
      library: list.filter(s => s.facilities?.library).length,
    };
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-500" />
            Student Monitor
          </h1>
          <p className="text-xs text-gray-500">Corporate audit of student accounts and facilities across all registered centers.</p>
        </div>
        <button 
          onClick={loadData}
          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded border border-gray-300 text-xs font-semibold bg-white hover:bg-gray-50 text-gray-700 transition-colors shadow-sm cursor-pointer">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Corporate Center Navigation Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div 
          onClick={() => setActiveCenterId('')}
          className={`cursor-pointer rounded border p-3 transition-all ${
            activeCenterId === '' 
              ? 'border-gray-800 bg-gray-50' 
              : 'bg-white border-gray-200 hover:border-gray-300'
          }`}>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">All Enrollments</p>
          <p className="text-lg font-bold text-gray-800 mt-1">{students.length} Students</p>
        </div>

        {centers.map(c => {
          const stats = getCenterStats(c._id);
          const isActive = activeCenterId === c._id;
          return (
            <div 
              key={c._id}
              onClick={() => setActiveCenterId(c._id)}
              className={`cursor-pointer rounded border p-3 transition-all ${
                isActive 
                  ? 'border-gray-800 bg-gray-50' 
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider truncate">{c.name}</p>
              <p className="text-lg font-bold text-gray-800 mt-1">{stats.total} Students</p>
              <div className="flex items-center gap-2 mt-2 text-[9px] text-gray-500 font-mono">
                <span>🎓 {stats.scholarship}</span>
                <span>🏠 {stats.hostel}</span>
                <span>🍽️ {stats.mess}</span>
                <span>📚 {stats.library}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Filters */}
      <div className="bg-white rounded border border-gray-200 p-3 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search by student name, PRN or phone..."
            className="w-full pl-8 pr-2.5 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white" 
          />
        </div>

        <div className="flex gap-2">
          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            className="px-2 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white">
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <select 
            value={scholarshipFilter} 
            onChange={e => setScholarshipFilter(e.target.value)}
            className="px-2 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-gray-500 bg-white">
            <option value="">All Scholarships</option>
            <option value="Scholarship">Scholarship Holders</option>
            <option value="Regular">Regular Students</option>
          </select>
        </div>
      </div>

      {/* Dense Grouped Center-Wise Student Listing */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-4 border-gray-300 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {centers
            .filter(c => activeCenterId === '' || activeCenterId === c._id)
            .map(c => {
              const centerStudents = getStudentsByCenter(c._id);
              const isExpanded = expandedCenters[c._id] !== false;
              const stats = getCenterStats(c._id);

              return (
                <div key={c._id} className="bg-white rounded border border-gray-200 shadow-sm overflow-hidden">
                  {/* Collapsible Header */}
                  <div 
                    onClick={() => toggleCenterExpanded(c._id)}
                    className="p-3 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between cursor-pointer hover:bg-gray-100/50 transition-colors select-none">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-gray-500" />
                      <div>
                        <h2 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                          {c.name} 
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 font-semibold">{centerStudents.length} Students</span>
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Facility summary */}
                      <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono text-gray-500">
                        <span>🎓 {stats.scholarship} Schol.</span>
                        <span>🏠 {stats.hostel} Host.</span>
                        <span>🍽️ {stats.mess} Mess</span>
                        <span>📚 {stats.library} Lib.</span>
                      </div>
                      
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                    </div>
                  </div>

                  {/* Dense Student Table */}
                  {isExpanded && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-gray-50/50 border-b border-gray-200 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                            <th className="px-3 py-2">Student Name</th>
                            <th className="px-3 py-2">PRN / ID</th>
                            <th className="px-3 py-2">Course</th>
                            <th className="px-3 py-2">Scholarship</th>
                            <th className="px-3 py-2">Facilities</th>
                            <th className="px-3 py-2">Valid Till</th>
                            <th className="px-3 py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {centerStudents.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="text-center py-6 text-gray-400 text-xs">
                                No records found in this branch.
                              </td>
                            </tr>
                          ) : (
                            centerStudents.map(s => {
                              const isExpired = s.validityEnd && new Date(s.validityEnd) < new Date();
                              return (
                                <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                                  <td className="px-3 py-2">
                                    <div className="font-semibold text-gray-800">{s.fullName}</div>
                                    <div className="text-[10px] text-gray-400 font-mono">{s.mobile || '—'}</div>
                                  </td>
                                  <td className="px-3 py-2 font-mono text-gray-600 font-semibold">
                                    {s.prn || s.applicationId || '—'}
                                  </td>
                                  <td className="px-3 py-2 font-medium text-gray-600">{s.course || '—'}</td>
                                  <td className="px-3 py-2">
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      s.scholarshipStatus === 'Scholarship' ? 'bg-gray-100 text-gray-800 border border-gray-200' : 'bg-gray-50 text-gray-500'
                                    }`}>
                                      {s.scholarshipStatus === 'Scholarship' ? 'Scholarship' : 'Regular'}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2">
                                    <div className="flex gap-1.5 text-xs font-mono font-bold text-gray-600">
                                      {s.facilities?.hostel && <span className="bg-gray-100 px-1 rounded border border-gray-200">Hostel</span>}
                                      {s.facilities?.mess && <span className="bg-gray-100 px-1 rounded border border-gray-200">Mess</span>}
                                      {s.facilities?.library && <span className="bg-gray-100 px-1 rounded border border-gray-200">Library</span>}
                                      {s.facilities?.studyHall && <span className="bg-gray-100 px-1 rounded border border-gray-200">StudyHall</span>}
                                      {!s.facilities?.hostel && !s.facilities?.mess && !s.facilities?.library && !s.facilities?.studyHall && <span className="text-gray-300">None</span>}
                                    </div>
                                  </td>
                                  <td className="px-3 py-2 text-[10px] font-semibold font-mono">
                                    <span className={isExpired ? 'text-red-600' : 'text-gray-700'}>
                                      {s.validityEnd ? new Date(s.validityEnd).toLocaleDateString() : '—'}
                                      {isExpired && ' (Expired)'}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2">
                                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      s.isActive ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                                    }`}>
                                      {s.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
