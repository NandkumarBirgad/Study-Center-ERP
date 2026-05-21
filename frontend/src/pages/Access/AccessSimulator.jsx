import React, { useState, useEffect } from 'react';
import { ScanFace, CheckCircle, XCircle, Clock, BookOpen, Utensils } from 'lucide-react';
import toast from 'react-hot-toast';
import { accessApi } from '../../api/access';

const AccessSimulator = () => {
  const [rfidNumber, setRfidNumber] = useState('');
  const [facilityType, setFacilityType] = useState('Mess');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null); // { success: boolean, message: string, data: obj }

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await accessApi.getRecentLogs();
      if (res.success) setLogs(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!rfidNumber) return toast.error('Enter RFID Number');
    
    setLoading(true);
    setScanResult(null);

    try {
      const res = await accessApi.scanRfid({ rfidNumber, facilityType });
      setScanResult({ success: true, message: res.message, data: res.data });
      toast.success(res.message);
    } catch (error) {
      const errMessage = error.response?.data?.error || 'Scan Failed';
      setScanResult({ success: false, message: errMessage });
      toast.error(errMessage);
    } finally {
      setLoading(false);
      setRfidNumber('');
      fetchLogs();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title text-3xl font-bold flex items-center gap-3">
            <ScanFace className="w-8 h-8 text-[#1a6fdf]" />
            RFID Access Simulator
          </h1>
          <p className="page-subtitle mt-2">Simulate student RFID scans for Mess and Library entry</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Scanner Panel */}
        <div className="card border-t-4 border-t-[#1a6fdf] shadow-lg">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            Simulate Card Tap
          </h2>
          
          <form onSubmit={handleScan} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Select Facility</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFacilityType('Mess')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${
                    facilityType === 'Mess' ? 'border-[#1a6fdf] bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <Utensils className="w-8 h-8" />
                  <span className="font-bold">Mess</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFacilityType('Library')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${
                    facilityType === 'Library' ? 'border-[#1a6fdf] bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <BookOpen className="w-8 h-8" />
                  <span className="font-bold">Library</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">RFID Number</label>
              <div className="relative">
                <input
                  type="text"
                  value={rfidNumber}
                  onChange={(e) => setRfidNumber(e.target.value)}
                  placeholder="e.g. RFID-823901"
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl text-lg font-mono focus:ring-2 focus:ring-[#1a6fdf] focus:border-transparent transition-all"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#1a6fdf] hover:bg-blue-700 text-white p-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <ScanFace className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">You can find mock RFID numbers in the Students list.</p>
            </div>
          </form>

          {/* Scan Result Animation/Display */}
          {scanResult && (
            <div className={`mt-8 p-6 rounded-2xl border-2 transition-all ${
              scanResult.success ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start gap-4">
                {scanResult.success ? (
                  <CheckCircle className="w-10 h-10 text-emerald-500 flex-shrink-0" />
                ) : (
                  <XCircle className="w-10 h-10 text-red-500 flex-shrink-0" />
                )}
                <div>
                  <h3 className={`text-lg font-bold ${scanResult.success ? 'text-emerald-800' : 'text-red-800'}`}>
                    {scanResult.success ? 'Access Granted' : 'Access Denied'}
                  </h3>
                  <p className={`mt-1 font-medium ${scanResult.success ? 'text-emerald-600' : 'text-red-600'}`}>
                    {scanResult.message}
                  </p>
                  
                  {scanResult.success && scanResult.data && (
                    <div className="mt-4 pt-4 border-t border-emerald-200/50">
                      <p className="text-sm font-bold text-gray-800">{scanResult.data.studentName}</p>
                      <p className="text-xs text-gray-600">Valid Till: {new Date(scanResult.data.validityEnd).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Logs */}
        <div className="card shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-400" />
              Live Access Logs
            </h2>
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[500px] space-y-3 pr-2">
            {logs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent scans</p>
            ) : (
              logs.map((log) => (
                <div key={log._id} className="p-3 border rounded-xl flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${log.status === 'Granted' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <div>
                      <p className="text-sm font-bold text-gray-900">{log.studentId?.fullName || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{log.facilityType} · {new Date(log.createdAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      log.status === 'Granted' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {log.status}
                    </span>
                    {log.status === 'Denied' && <p className="text-[10px] text-red-500 mt-1 max-w-[100px] truncate">{log.reason}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessSimulator;
