import React,{useState,useEffect}from'react';
import{Shield,RefreshCw,Clock}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

export default function SuperLogs(){
  const[logs,setLogs]=useState([]);
  const[loading,setLoading]=useState(true);
  const[tab,setTab]=useState('login');
  const load=()=>{setLoading(true);axios.get(`/super/logs?type=${tab}`).then(r=>setLogs(r.data?.data||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));};
  useEffect(()=>{load();},[tab]);
  const TABS=[{k:'login',l:'Login Logs'},{k:'activity',l:'Activity Logs'},{k:'access',l:'Access Control'}];
  return(<div className="space-y-5">
    <div className="page-header"><div><h1 className="page-title">Security & Logs</h1><p className="page-subtitle">Monitor system activity and access</p></div><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button></div>
    <div className="flex gap-2">{TABS.map(t=><button key={t.k} onClick={()=>setTab(t.k)} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab===t.k?'bg-indigo-600 text-white':'bg-white border text-gray-600'}`}>{t.l}</button>)}</div>
    {loading?<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>:
    <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Time','User','Action','IP','Status'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
      {logs.length===0?<tr><td colSpan={5} className="table-cell text-center py-10 text-gray-400"><Shield className="w-8 h-8 mx-auto mb-2 opacity-30"/>No logs yet</td></tr>:
      logs.map((l,i)=><tr key={i} className="table-row">
        <td className="table-cell text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3"/>{new Date(l.createdAt||l.timestamp).toLocaleString()}</td>
        <td className="table-cell font-medium">{l.user||l.email||'—'}</td>
        <td className="table-cell">{l.action||l.type||'—'}</td>
        <td className="table-cell font-mono text-xs">{l.ip||'—'}</td>
        <td className="table-cell"><span className={`badge ${l.success!==false?'badge-green':'badge-red'}`}>{l.success!==false?'Success':'Failed'}</span></td>
      </tr>)}
    </tbody></table></div>}
  </div>);
}
