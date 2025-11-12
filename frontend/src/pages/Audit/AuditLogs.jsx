import React, { useEffect, useState } from 'react';
import { Shield, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { auditAPI } from '../../api';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const { data } = await auditAPI.getLogs({ limit: 100 });
      setLogs(data?.data?.logs || []);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const { data } = await auditAPI.getLogs({ limit: 100 });
      setLogs(data?.data?.logs || []);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to refresh logs');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-gray-600 mt-1">
            Review recent administrative actions across the platform.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="btn-secondary flex items-center gap-2"
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
          <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1">No audit entries yet</h3>
          <p className="text-sm text-gray-500">
            Administrative actions performed by authenticated users will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="max-h-[70vh] overflow-y-auto divide-y divide-gray-200">
            {logs.map((log) => (
              <div key={`${log.timestamp}-${log.action}-${log.userId}`} className="px-4 py-4 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-900">{log.action}</p>
                  <span className="text-xs text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-500 uppercase">User</p>
                    <p className="text-gray-700">
                      {log.userType} &middot; {log.userId}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">IP</p>
                    <p className="text-gray-700">{log.ip}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Status</p>
                    <p className="text-gray-700">{log.details?.statusCode || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Payload</p>
                    <pre className="text-xs bg-gray-100 rounded-lg p-2 max-h-24 overflow-auto">
                      {JSON.stringify(log.details?.body || {}, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;


