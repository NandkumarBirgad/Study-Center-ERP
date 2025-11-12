import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  LogOut,
  User,
  MapPin,
  CreditCard,
  Phone,
  Mail,
  Calendar,
  Building2,
  BedSingle,
  UtensilsCrossed,
  Award,
  FileBadge
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { examMarksAPI, allocationAPI, examAPI, examRegistrationAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { student, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [marks, setMarks] = useState([]);
  const [allocation, setAllocation] = useState(null);
  const [showHallTicket, setShowHallTicket] = useState(false);
  const [availableExams, setAvailableExams] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [pendingRegistration, setPendingRegistration] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    if (!student?._id) {
      setMarks([]);
      setAllocation(null);
      setAvailableExams([]);
      setRegistrations([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [marksRes, allocationRes, examsRes, registrationsRes] = await Promise.all([
        examMarksAPI.getByStudent(student._id),
        allocationAPI.getByStudent(student._id).catch(() => null),
        examAPI.getAll({ status: 'ACTIVE' }).catch(() => null),
        examRegistrationAPI.getMy().catch(() => null)
      ]);
      setMarks(marksRes?.data?.data?.marks || []);
      setAllocation(allocationRes?.data?.data?.allocation || null);
      setAvailableExams(examsRes?.data?.data?.exams || []);
      setRegistrations(registrationsRes?.data?.data?.registrations || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [student]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/student-login');
  };

  const latestExam = useMemo(() => {
    if (!marks.length) return null;
    return [...marks].sort(
      (a, b) => new Date(b.exam?.examDate || b.createdAt) - new Date(a.exam?.examDate || a.createdAt)
    )[0];
  }, [marks]);

  const performance = useMemo(() => {
    if (!marks.length) {
      return {
        totalExams: 0,
        averagePercentage: null,
        bestRank: null
      };
    }

    const accumulator = marks.reduce(
      (acc, record) => {
        const totalMarks = record.totalMarks || 0;
        const score = record.marks || 0;
        if (totalMarks > 0) {
          acc.totalPercentage += (score / totalMarks) * 100;
          acc.countWithTotals += 1;
        }

        if (typeof record.rank === 'number') {
          acc.bestRank = acc.bestRank === null ? record.rank : Math.min(acc.bestRank, record.rank);
        }

        return acc;
      },
      { totalPercentage: 0, countWithTotals: 0, bestRank: null }
    );

    return {
      totalExams: marks.length,
      averagePercentage:
        accumulator.countWithTotals > 0 ? accumulator.totalPercentage / accumulator.countWithTotals : null,
      bestRank: accumulator.bestRank
    };
  }, [marks]);

  const registrationMap = useMemo(() => {
    const map = new Map();
    registrations.forEach((registration) => {
      if (registration.exam?._id) {
        map.set(registration.exam._id, registration);
      }
    });
    return map;
  }, [registrations]);

  const upcomingExams = useMemo(() => {
    if (!availableExams.length) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return [...availableExams]
      .sort((a, b) => new Date(a.examDate || 0) - new Date(b.examDate || 0))
      .filter((exam) => {
        if (exam.status && exam.status !== 'ACTIVE') return false;
        if (!exam.examDate) return true;
        const examDate = new Date(exam.examDate);
        examDate.setHours(0, 0, 0, 0);
        return examDate >= today;
      });
  }, [availableExams]);

  const hallTicketReady = Boolean(latestExam);
  const hostelName = student?.hostel?.name || allocation?.hostel?.name;
  const messName = student?.mess?.messName || allocation?.mess?.messName;
  const hostelStatus = allocation?.status || (hostelName ? 'ALLOCATED' : 'PENDING');
  const messStatus =
    allocation?.mess?.status || student?.mess?.status || (messName ? 'ACTIVE' : 'PENDING');
  const centerLocation = [student?.center?.city, student?.center?.state].filter(Boolean).join(', ');
  const guardianName = student?.additionalDetails?.guardianName;
  const guardianContact = student?.additionalDetails?.guardianContact;
  const studentEmail = student?.additionalDetails?.email;
  const addresses = student?.addresses || [];

  const heroMetrics = [
    {
      label: 'Total Exams',
      value: performance.totalExams
    },
    {
      label: 'Average Score',
      value: performance.averagePercentage !== null ? `${performance.averagePercentage.toFixed(1)}%` : '—'
    },
    {
      label: 'Best Rank',
      value: performance.bestRank !== null ? `#${performance.bestRank}` : '—'
    },
    {
      label: 'Hall Ticket',
      value: hallTicketReady ? 'Available' : 'Pending'
    }
  ];

  const quickContacts = [
    {
      label: 'Mobile',
      value: student?.mobileNumber || 'Not provided'
    },
    {
      label: 'Email',
      value: studentEmail || 'Not provided'
    },
    {
      label: 'Guardian',
      value: guardianName
        ? `${guardianName}${guardianContact ? ` • ${guardianContact}` : ''}`
        : 'Not provided'
    }
  ];

  const supportResources = [
    {
      title: 'Hostel Helpdesk',
      description: 'Room allocation, maintenance and emergency support.',
      contact: student?.center?.hostelContact || 'hostel-support@eduportal.com'
    },
    {
      title: 'Mess Services',
      description: 'Meal plans, timings and special diet requests.',
      contact: student?.center?.messContact || 'mess-support@eduportal.com'
    },
    {
      title: 'Center Office',
      description: 'Academic queries, documentation and counseling.',
      contact: student?.center?.officeContact || 'center-office@eduportal.com'
    }
  ];

  const announcements = [
    {
      title: 'Exam registration window',
      detail: upcomingExams.length
        ? `Register now for ${upcomingExams.length} active exam${upcomingExams.length > 1 ? 's' : ''} in your center.`
        : 'No active exams are open for registration at the moment.'
    },
    {
      title: 'Verify your profile',
      detail: 'Review your personal and guardian details regularly so the center can reach you quickly.'
    },
    {
      title: 'Check mess timings',
      detail: 'Mess schedules are updated weekly on the center notice board and the portal.'
    },
    {
      title: 'Exam hall ticket',
      detail: hallTicketReady
        ? 'Your latest hall ticket is ready to view or print.'
        : 'Hall tickets become available once exam schedules are confirmed.'
    }
  ];

  const handleRegisterExam = useCallback(
    async (examId) => {
      if (!examId) return;
      setPendingRegistration(`register:${examId}`);
      try {
        await examRegistrationAPI.register({ examId });
        toast.success('Registered for exam');
        await fetchDashboardData();
      } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to register for exam');
      } finally {
        setPendingRegistration(null);
      }
    },
    [fetchDashboardData]
  );

  const handleCancelRegistration = useCallback(
    async (registrationId) => {
      if (!registrationId) return;
      setPendingRegistration(`cancel:${registrationId}`);
      try {
        await examRegistrationAPI.cancel(registrationId);
        toast.success('Registration cancelled');
        await fetchDashboardData();
      } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to cancel registration');
      } finally {
        setPendingRegistration(null);
      }
    },
    [fetchDashboardData]
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold">
                {student?.studentName?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Student Portal</h1>
                <p className="text-sm text-gray-500">Track your academics, accommodation and notices in one place.</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl shadow-lg p-6 lg:p-8 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-sm uppercase tracking-widest text-blue-100">Welcome back</p>
              <h2 className="text-3xl font-bold mt-2">
                {student?.studentName || 'Student'}
              </h2>
              <p className="mt-3 text-blue-100 max-w-xl">
                Manage your academic progress, accommodation information and upcoming activities for{' '}
                <span className="font-semibold text-white">{student?.center?.centerName || 'your assigned center'}</span>.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
              {heroMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-white/10 backdrop-blur border border-white/20 px-4 py-3"
                >
                  <p className="text-xs uppercase tracking-widest text-blue-100">{metric.label}</p>
                  <p className="text-xl font-semibold text-white mt-1">{metric.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Student Snapshot</h3>
                </div>
                {student?.admissionDate && (
                  <span className="text-xs font-medium bg-blue-50 text-blue-600 px-3 py-1 rounded-full">
                    Joined {new Date(student.admissionDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 text-sm text-gray-700">
                <div>
                  <p className="text-xs text-gray-500 uppercase">RSC Number</p>
                  <p className="mt-1 font-semibold text-gray-900">{student?.rscNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">PRN</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {student?.prn || 'Awaiting allocation'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Date of Birth</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {student?.dob ? new Date(student.dob).toLocaleDateString() : 'Not provided'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Aadhar</p>
                  <p className="mt-1 font-semibold text-gray-900">{student?.aadharNumber || 'Not provided'}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-900">Center & Contacts</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Center</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {student?.center?.centerName || 'Not assigned'}
                    </p>
                    {centerLocation && <p className="text-xs text-gray-500 mt-1">{centerLocation}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Hostel</p>
                    <p className="mt-1 font-semibold text-gray-900">{hostelName || 'Awaiting allocation'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Mess</p>
                    <p className="mt-1 font-semibold text-gray-900">{messName || 'Awaiting allocation'}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {quickContacts.map((item) => (
                    <div key={item.label}>
                      <p className="text-xs text-gray-500 uppercase">{item.label}</p>
                      <p className="mt-1 font-medium text-gray-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center gap-2 mb-4">
                  <BedSingle className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Hostel Allocation</h3>
                </div>
                {hostelName ? (
                  <div className="space-y-3 text-sm text-gray-700">
                    <p><span className="font-medium text-gray-900">Hostel:</span> {hostelName}</p>
                    <p><span className="font-medium text-gray-900">Type:</span> {student?.hostel?.type || allocation?.hostel?.type || '—'}</p>
                    {allocation?.roomNumber && (
                      <p><span className="font-medium text-gray-900">Room:</span> {allocation.roomNumber}</p>
                    )}
                    <p><span className="font-medium text-gray-900">Status:</span> {hostelStatus}</p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Hostel allocation details will appear once the center confirms your accommodation.
                  </p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center gap-2 mb-4">
                  <UtensilsCrossed className="w-5 h-5 text-orange-500" />
                  <h3 className="text-lg font-semibold text-gray-900">Mess Allocation</h3>
                </div>
                {messName ? (
                  <div className="space-y-3 text-sm text-gray-700">
                    <p><span className="font-medium text-gray-900">Mess:</span> {messName}</p>
                    <p><span className="font-medium text-gray-900">Status:</span> {messStatus}</p>
                    {allocation?.remarks && (
                      <p><span className="font-medium text-gray-900">Remarks:</span> {allocation.remarks}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Mess details will appear as soon as your meal plan and seating are finalized.
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <h3 className="text-lg font-semibold text-gray-900">Exam Performance</h3>
                </div>
                {marks.length > 0 && (
                  <span className="text-sm text-gray-500">{marks.length} exam records</span>
                )}
              </div>
              {marks.length === 0 ? (
                <p className="text-sm text-gray-500">Exam results will appear here when available.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Exam</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Marks</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rank</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {marks.map((record) => (
                        <tr key={record._id}>
                          <td className="px-4 py-3 text-gray-900">
                            {record.exam?.examName || 'Exam'}
                            <p className="text-xs text-gray-500">{record.exam?.examType}</p>
                          </td>
                          <td className="px-4 py-3 text-gray-700 font-medium">
                            {record.marks} / {record.totalMarks}
                          </td>
                          <td className="px-4 py-3 text-gray-600">{record.rank ?? '—'}</td>
                          <td className="px-4 py-3 text-gray-600">
                            {record.exam?.examDate
                              ? new Date(record.exam.examDate).toLocaleDateString()
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {addresses.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Saved Addresses</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((address, index) => (
                    <div key={`${address.addressLine}-${index}`} className="p-4 bg-gray-50 rounded-lg">
                      <span className="inline-flex px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded mb-2">
                        {address.addressType}
                      </span>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{address.addressLine}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-red-500" />
                  <h3 className="text-lg font-semibold text-gray-900">Center Exams</h3>
                </div>
                <span className="text-xs text-gray-500 font-medium">
                  {upcomingExams.length} active
                </span>
              </div>
              {upcomingExams.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No active exams are currently available for your center. Check back soon.
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingExams.map((exam) => {
                    const registration = registrationMap.get(exam._id);
                    const examDate = exam.examDate
                      ? new Date(exam.examDate).toLocaleDateString()
                      : 'Date TBD';
                    return (
                      <div
                        key={exam._id}
                        className="border border-gray-200 rounded-lg bg-gray-50 px-4 py-3 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{exam.examName}</p>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">
                              {exam.examType}
                            </p>
                            {exam.description && (
                              <p className="text-xs text-gray-600 mt-2">{exam.description}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-medium text-indigo-600">
                              {examDate}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          {registration ? (
                            <>
                              <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                                Registered
                              </span>
                              <button
                                className="text-xs text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                                onClick={() => handleCancelRegistration(registration._id)}
                                disabled={pendingRegistration === `cancel:${registration._id}`}
                              >
                                {pendingRegistration === `cancel:${registration._id}`
                                  ? 'Cancelling...'
                                  : 'Cancel'}
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-xs text-gray-500">Not registered</span>
                              <button
                                className="text-xs px-3 py-1 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                onClick={() => handleRegisterExam(exam._id)}
                                disabled={pendingRegistration === `register:${exam._id}`}
                              >
                                {pendingRegistration === `register:${exam._id}`
                                  ? 'Registering...'
                                  : 'Register'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                Academic Snapshot
              </h3>
              <dl className="mt-4 space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <dt>Total exams recorded</dt>
                  <dd className="font-semibold text-gray-900">{performance.totalExams}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Average score</dt>
                  <dd className="font-semibold text-gray-900">
                    {performance.averagePercentage !== null ? `${performance.averagePercentage.toFixed(1)}%` : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Best rank achieved</dt>
                  <dd className="font-semibold text-gray-900">
                    {performance.bestRank !== null ? `#${performance.bestRank}` : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Latest exam</dt>
                  <dd className="font-semibold text-gray-900">
                    {latestExam?.exam?.examDate
                      ? new Date(latestExam.exam.examDate).toLocaleDateString()
                      : 'Awaiting schedule'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileBadge className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Hall Ticket</h3>
                </div>
                <button
                  className="btn-primary text-sm"
                  onClick={() => {
                    if (!latestExam) {
                      toast.error('No exam records available to generate hall ticket');
                      return;
                    }
                    setShowHallTicket(true);
                  }}
                >
                  View / Print
                </button>
              </div>
              <p className="text-sm text-gray-600">
                {hallTicketReady
                  ? 'Your latest hall ticket is ready. Review the venue and exam timings before printing.'
                  : 'Hall tickets become available once your exam schedule is confirmed.'}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-2 mb-3">
                <Mail className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-semibold text-gray-900">Support & Resources</h3>
              </div>
              <div className="space-y-4 text-sm text-gray-700">
                {supportResources.map((resource) => (
                  <div key={resource.title}>
                    <p className="font-semibold text-gray-900">{resource.title}</p>
                    <p className="text-gray-600">{resource.description}</p>
                    <p className="mt-1 text-xs text-gray-500">{resource.contact}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Announcements</h3>
              <ul className="space-y-3 text-sm text-gray-700">
                {announcements.map((item) => (
                  <li key={item.title} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <p className="font-medium text-gray-900">{item.title}</p>
                    <p className="text-gray-600 text-sm mt-1">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2025 Hostel Management System. All rights reserved.
          </p>
        </div>
      </footer>

      <Modal
        isOpen={showHallTicket}
        onClose={() => setShowHallTicket(false)}
        title="Hall Ticket"
        size="lg"
      >
        {!latestExam ? (
          <p className="text-sm text-gray-500">No hall ticket available.</p>
        ) : (
          <div className="space-y-4 text-sm text-gray-700">
            <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Exam Details</h4>
              <p><span className="font-medium">Exam:</span> {latestExam.exam?.examName}</p>
              <p><span className="font-medium">Date:</span> {latestExam.exam?.examDate ? new Date(latestExam.exam.examDate).toLocaleDateString() : 'TBD'}</p>
              <p><span className="font-medium">Center:</span> {student?.center?.centerName}</p>
              <p><span className="font-medium">Hostel:</span> {hostelName || 'TBD'}</p>
              <p><span className="font-medium">Mess:</span> {messName || 'TBD'}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white border rounded-lg">
                <p className="text-xs text-gray-500 uppercase">Student Name</p>
                <p className="font-semibold text-gray-900">{student?.studentName}</p>
              </div>
              <div className="p-4 bg-white border rounded-lg">
                <p className="text-xs text-gray-500 uppercase">RSC Number</p>
                <p className="font-semibold text-gray-900">{student?.rscNumber}</p>
              </div>
              <div className="p-4 bg-white border rounded-lg">
                <p className="text-xs text-gray-500 uppercase">PRN</p>
                <p className="font-semibold text-gray-900">{student?.prn || 'Pending'}</p>
              </div>
              <div className="p-4 bg-white border rounded-lg">
                <p className="text-xs text-gray-500 uppercase">Contact</p>
                <p className="font-semibold text-gray-900">{student?.mobileNumber || 'Not available'}</p>
              </div>
            </div>
            <button
              className="btn-primary w-full"
              onClick={() => window.print()}
            >
              Print Hall Ticket
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StudentDashboard;