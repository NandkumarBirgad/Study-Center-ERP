import React,{useState,useEffect}from'react';
import{BarChart3,RefreshCw}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

const fC=v=>`₹${(v||0).toLocaleString()}`;

export default function SuperReports(){
  const[d,setD]=useState({});
  const[loading,setLoading]=useState(true);
  const[tab,setTab]=useState('centers');
  const load=()=>{setLoading(true);axios.get('/super/reports').then(r=>setD(r.data?.data||{})).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));};
  useEffect(()=>{load();},[]);
  const TABS=[{k:'centers',l:'Center Performance'},{k:'students',l:'Student Growth'},{k:'revenue',l:'Revenue Analytics'},{k:'hostel',l:'Hostel'},{k:'mess',l:'Mess'},{k:'library',l:'Library'}];
  return(<div className="space-y-5">
    <div className="page-header"><div><h1 className="page-title">Reports & Analytics</h1><p className="page-subtitle">System-wide performance insights</p></div><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/>Refresh</button></div>
    <div className="flex gap-2 flex-wrap">{TABS.map(t=><button key={t.k} onClick={()=>setTab(t.k)} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab===t.k?'bg-indigo-600 text-white':'bg-white border text-gray-600'}`}>{t.l}</button>)}</div>
    {loading?<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>:<div className="space-y-5">
      {tab==='centers'&&<div className="table-container"><table className="w-full text-sm"><thead><tr>{['Center','Students','Active','Hostel','Mess','Library','Revenue'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
        {(d.centerPerformance||[]).length===0?<tr><td colSpan={7} className="table-cell text-center py-8 text-gray-400">No data</td></tr>:
        (d.centerPerformance||[]).map((c,i)=><tr key={i} className="table-row"><td className="table-cell font-medium">{c.name}</td><td className="table-cell">{c.totalStudents}</td><td className="table-cell text-emerald-600">{c.activeStudents}</td><td className="table-cell">{c.hostelStudents}</td><td className="table-cell">{c.messStudents}</td><td className="table-cell">{c.libraryIssues}</td><td className="table-cell font-bold text-indigo-600">{fC(c.revenue)}</td></tr>)}
      </tbody></table></div>}
      {tab==='students'&&<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[['Total Students',d.totalStudents,'#6366f1'],['Scholarship',d.scholarshipStudents,'#8b5cf6'],['Regular',d.regularStudents,'#10b981'],['Active',d.activeStudents,'#06b6d4'],['Inactive',d.inactiveStudents,'#ef4444'],['New This Month',d.newThisMonth,'#f59e0b']].map(([l,v,c])=>(
          <div key={l} className="card text-center"><p className="text-2xl font-bold" style={{color:c}}>{v||0}</p><p className="text-sm text-gray-500 mt-1">{l}</p></div>
        ))}
      </div>}
      {tab==='revenue'&&<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card"><h3 className="font-semibold mb-3">Income Sources</h3>
          {[['Admission',d.admissionRevenue,'#6366f1'],['Hostel',d.hostelRevenue,'#f59e0b'],['Mess',d.messRevenue,'#10b981'],['Other',d.otherRevenue,'#06b6d4']].map(([l,v,c])=>(
            <div key={l} className="flex justify-between py-2 border-b last:border-0"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{background:c}}/><span className="text-sm">{l}</span></div><span className="font-bold text-sm" style={{color:c}}>{fC(v)}</span></div>
          ))}
        </div>
        <div className="card"><h3 className="font-semibold mb-3">P&L Summary</h3>
          {[['Total Revenue',d.totalRevenue,'#10b981'],['Total Expense',d.totalExpense,'#ef4444'],['Net Profit',d.netBalance,d.netBalance>=0?'#6366f1':'#f59e0b']].map(([l,v,c])=>(
            <div key={l} className="flex justify-between py-3 border-b last:border-0"><span className="text-sm text-gray-600">{l}</span><span className="font-bold" style={{color:c}}>{fC(v)}</span></div>
          ))}
        </div>
      </div>}
      {(tab==='hostel'||tab==='mess'||tab==='library')&&<div className="card"><p className="text-gray-500 text-sm">Detailed {tab} analytics coming soon...</p></div>}
    </div>}
  </div>);
}
