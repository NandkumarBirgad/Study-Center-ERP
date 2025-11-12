import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  UploadCloud,
  ListChecks,
  Target,
  Users2,
  FileSpreadsheet,
  RefreshCw,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { examAPI, examMarksAPI, allocationAPI, meritListAPI } from '../../api';

const parseCSV = async (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result;
        const lines = text.split(/\r?\n/).filter(Boolean);
        const [headerLine, ...rows] = lines;
        const headers = headerLine.split(',').map((h) => h.trim().toLowerCase());
        const required = ['rscnumber', 'marks'];
        const hasRequired = required.every((field) => headers.includes(field));
        if (!hasRequired) {
          return reject(new Error('CSV must include rscNumber and marks columns.'));
        }

        const records = rows.map((line, index) => {
          const values = line.split(',').map((v) => v.trim());
          const record = {};
          headers.forEach((header, idx) => {
            record[header] = values[idx];
          });
          const marks = Number(record.marks);
          if (Number.isNaN(marks)) {
            throw new Error(`Invalid marks on row ${index + 2}`);
          }
          return {
            rscNumber: record.rscnumber,
            marks,
            totalMarks: record.totalmarks ? Number(record.totalmarks) : 100
          };
        });
        resolve(records);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });

const ExamDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState(null);
  const [marks, setMarks] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [meritLists, setMeritLists] = useState({});
  const [selectedCenter, setSelectedCenter] = useState('');
  const [showUploadMarks, setShowUploadMarks] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [topN, setTopN] = useState(10);
  const [genderFilter, setGenderFilter] = useState('ALL');

  const filteredAllocations = useMemo(
    () =>
      allocations.filter((allocation) =>
        selectedCenter ? allocation.center?._id === selectedCenter : true
      ),
    [allocations, selectedCenter]
  );

  useEffect(() => {
    fetchAllData();
  }, [id]);

  useEffect(() => {
    if (exam?.centers?.length && !selectedCenter) {
      setSelectedCenter(exam.centers[0]._id);
    }
  }, [exam, selectedCenter]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [{ data: examData }, marksData, allocationsData] = await Promise.all([
        examAPI.getById(id),
        examMarksAPI.getByExam(id),
        allocationAPI.getAll({ examId: id })
      ]);

      const currentExam = examData?.data?.exam || null;
      setExam(currentExam);
      setMarks(marksData?.data?.data?.marks || []);
      setAllocations(allocationsData?.data?.data?.allocations || []);
      if (currentExam?.centers?.length) {
        await fetchMeritLists(currentExam.centers.map((c) => c._id));
      }
    } catch (error) {
      toast.error('Failed to load exam details');
      navigate('/exams');
    } finally {
      setLoading(false);
    }
  };

  const fetchMeritLists = async (centerIds) => {
    const lists = {};
    for (const centerId of centerIds) {
      try {
        const { data } = await meritListAPI.get({ examId: id, centerId });
        if (data?.data?.meritList) {
          lists[centerId] = data.data.meritList;
        }
      } catch (error) {
        // Ignore missing merit list for center
      }
    }
    setMeritLists((prev) => ({ ...prev, ...lists }));
  };

  const handleMarksUpload = async (records) => {
    try {
      setUploading(true);
      await examMarksAPI.upload({
        examId: id,
        marksData: records
      });
      toast.success(`Uploaded ${records.length} entries`);
      setShowUploadMarks(false);
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCSVUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const records = await parseCSV(file);
      if (records.length === 0) {
        toast.error('CSV file is empty');
        return;
      }
      await handleMarksUpload(records);
    } catch (error) {
      toast.error(error.message || 'Invalid CSV file');
    }
  };

  const handleGenerateMeritList = async () => {
    if (!selectedCenter) {
      toast.error('Select a center to generate merit list');
      return;
    }
    try {
      await meritListAPI.generate({
        examId: id,
        centerId: selectedCenter,
        topN: Number(topN) || 10
      });
      toast.success('Merit list generated');
      fetchMeritLists([selectedCenter]);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to generate merit list');
    }
  };

  const handleAutomatedAllocation = async () => {
    if (!selectedCenter) {
      toast.error('Select a center to run allocation');
      return;
    }
    try {
      await allocationAPI.automated({
        examId: id,
        centerId: selectedCenter,
        topN: Number(topN) || 10,
        gender: genderFilter === 'ALL' ? undefined : genderFilter
      });
      toast.success('Allocation completed');
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to allocate');
    }
  };

  const currentMeritList = useMemo(
    () => meritLists[selectedCenter],
    [meritLists, selectedCenter]
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!exam) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500">Exam not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/exams')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{exam.examName}</h1>
            <p className="text-gray-600 mt-1">
              {new Date(exam.examDate).toLocaleDateString()} • {exam.examType}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedCenter}
            onChange={(e) => setSelectedCenter(e.target.value)}
            className="input"
          >
            {exam.centers?.map((center) => (
              <option key={center._id} value={center._id}>
                {center.centerName}
              </option>
            ))}
          </select>
          <button className="btn-secondary" onClick={() => setShowUploadMarks(true)}>
            <UploadCloud className="w-4 h-4 mr-2" />
            Upload Marks
          </button>
        </div>
      </div>

      {/* Exam Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Status</h3>
          <p className="text-xl font-bold text-gray-900">{exam.status}</p>
          <p className="text-sm text-gray-500 mt-2">{exam.description || 'No description provided.'}</p>
        </div>
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Centers</h3>
          <div className="flex flex-wrap gap-2">
            {exam.centers?.map((center) => (
              <span key={center._id} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full">
                {center.centerName}
              </span>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Actions</h3>
          <div className="flex flex-wrap gap-2">
            <button className="px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm" onClick={handleGenerateMeritList}>
              <ListChecks className="w-4 h-4 inline-block mr-2" />
              Generate Merit List
            </button>
            <button className="px-3 py-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors text-sm" onClick={handleAutomatedAllocation}>
              <Target className="w-4 h-4 inline-block mr-2" />
              Run Allocation
            </button>
          </div>
          <div className="flex gap-3 mt-3">
            <input
              type="number"
              min="1"
              value={topN}
              onChange={(e) => setTopN(e.target.value)}
              className="input"
              placeholder="Top N"
            />
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="input"
            >
              <option value="ALL">All</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>
        </div>
      </div>

      {/* Marks Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            Marks ({marks.length})
          </h2>
          <button
            onClick={fetchAllData}
            className="px-3 py-2 text-sm flex items-center gap-2 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RSC Number
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Marks
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Center
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {marks.map((mark) => (
                <tr key={mark._id}>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {mark.student?.rscNumber || 'N/A'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                    {mark.student?.studentName || 'N/A'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                    {mark.marks} / {mark.totalMarks}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                    {mark.rank || '-'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                    {mark.center?.centerName || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Merit List and Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Users2 className="w-5 h-5 text-amber-600" />
              Merit List
            </h2>
            {currentMeritList && (
              <button
                className="text-sm text-indigo-600 hover:text-indigo-800"
                onClick={() => {
                  const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(
                    JSON.stringify(currentMeritList, null, 2)
                  )}`;
                  const link = document.createElement('a');
                  link.setAttribute('href', dataStr);
                  link.setAttribute('download', `merit-list-${selectedCenter}.json`);
                  link.click();
                }}
              >
                <Download className="w-4 h-4 inline-block mr-1" />
                Export
              </button>
            )}
          </div>
          {!currentMeritList ? (
            <p className="text-sm text-gray-500">No merit list generated for this center yet.</p>
          ) : (
            <div className="space-y-3">
              {currentMeritList.students?.map((entry) => (
                <div key={entry.student} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-lg">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Rank {entry.rank}</p>
                    <p className="text-xs text-gray-500">Marks: {entry.marks}</p>
                  </div>
                  <p className="text-sm text-gray-600">{entry.student?.studentName || entry.student}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Allocations ({filteredAllocations.length})</h2>
          {filteredAllocations.length === 0 ? (
            <p className="text-sm text-gray-500">No allocations yet for this exam.</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {filteredAllocations.map((allocation) => (
                <div key={allocation._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between text-sm text-gray-700 mb-2">
                    <span className="font-semibold">{allocation.student?.studentName}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                      {allocation.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">RSC: {allocation.student?.rscNumber}</p>
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                    <p>Hostel: {allocation.hostel?.name || 'Pending'}</p>
                    <p>Mess: {allocation.mess?.messName || 'Pending'}</p>
                    <p>Center: {allocation.center?.centerName}</p>
                    <p>Allocation Type: {allocation.allocationType}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload Marks Modal */}
      <Modal
        isOpen={showUploadMarks}
        onClose={() => setShowUploadMarks(false)}
        title="Upload Marks"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Upload a CSV file containing columns: <strong>rscNumber</strong>, <strong>marks</strong>, and optionally <strong>totalMarks</strong>.
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleCSVUpload}
            disabled={uploading}
            className="w-full border border-gray-200 rounded-lg p-3"
          />

          <button
            onClick={() => {
              const template = 'rscNumber,marks,totalMarks\n202500010001,85,100';
              const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
              const link = document.createElement('a');
              link.href = URL.createObjectURL(blob);
              link.setAttribute('download', 'marks-template.csv');
              link.click();
            }}
            className="text-sm text-indigo-600 hover:text-indigo-800"
          >
            Download Template
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ExamDetail;


