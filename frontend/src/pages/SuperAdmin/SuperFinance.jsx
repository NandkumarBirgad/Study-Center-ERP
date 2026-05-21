import React,{useState,useEffect}from'react';
import{IndianRupee,TrendingUp,TrendingDown,RefreshCw}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

const fC=v=>`₹${(v||0).toLocaleString()}`;

export default function SuperFinance(){
  const[d,setD]=useState({});
  const[report,setReport]=useState([]);
  const[loading,setLoading]=useState(true);
  const[tab,setTab]=useState('overview');
  const[from,setFrom]=useState('');
  const[to,setTo]=useState('');

  const load=async()=>{
    setLoading(true);
    try{
      const[dRes,rRes]=await Promise.all([
        axios.get('/super/finance/dashboard'),
        axios.get('/super/finance/report',{params:{from,to}}),
      ]);
      setD(dRes.data?.data||{});
      setReport(rRes.data?.data||[]);
    }catch(_e){toast.error('Failed');}
    finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);

  const TABS=[{k:'overview',l:'Overview'},{k:'centerwise',l:'Center-wise'},{k:'report',l:'Collection Report'}];

  return(<div className="space-y-5">
    <div className="page-header"><div><h1 className="page-title">Financial Overview</h1><p className="page-subtitle">Revenue · Expenses · Collections across all centers</p></div><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/>Refresh</button></div>

    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {[[`Total Revenue`,d.totalRevenue,'#10b981',TrendingUp],[`Total Expense`,d.totalExpense,'#ef4444',TrendingDown],[`Net Balance`,d.netBalance,d.netBalance>=0?'#6366f1':'#f59e0b',IndianRupee],[`This Month`,d.monthlyRevenue,'#06b6d4',IndianRupee]].map(([t,v,c,Ic])=>(
        <div key={t} className="card flex items-center gap-4"><div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{background:c+'20'}}><Ic className="w-5 h-5" style={{color:c}}/></div><div><p className="text-xs text-gray-500">{t}</p><p className="text-xl font-bold" style={{color:c}}>{fC(v)}</p></div></div>
      ))}
    </div>

    <div className="flex gap-2">{TABS.map(t=><button key={t.k} onClick={()=>setTab(t.k)} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab===t.k?'bg-indigo-600 text-white':'bg-white border text-gray-600'}`}>{t.l}</button>)}</div>

    {loading?<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>:(<>

    {tab==='overview'&&<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="card"><h3 className="font-semibold text-gray-800 mb-4">Income Breakdown</h3>
        <div className="space-y-3">{[['Admission Fees',d.admissionIncome,'#6366f1'],['Hostel Fees',d.hostelIncome,'#f59e0b'],['Mess Fees',d.messIncome,'#10b981'],['Other',d.otherIncome,'#06b6d4']].map(([l,v,c])=>(
          <div key={l} className="flex justify-between items-center py-2 border-b last:border-0">
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{background:c}}/><span className="text-sm text-gray-600">{l}</span></div>
            <span className="font-bold text-sm" style={{color:c}}>{fC(v)}</span>
          </div>
        ))}</div>
      </div>
      <div className="card"><h3 className="font-semibold text-gray-800 mb-4">Monthly Trend</h3>
        <div className="space-y-2">{(d.monthlyTrend||[]).map((m,i)=>(
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs text-gray-500 w-16">{m.label}</span>
            <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-500 rounded-full" style={{width:`${d.maxMonthly?Math.round((m.income/d.maxMonthly)*100):0}%`}}/></div>
            <span className="text-xs font-semibold text-indigo-600 w-24 text-right">{fC(m.income)}</span>
          </div>
        ))}</div>
      </div>
    </div>}

    {tab==='centerwise'&&<div className="table-container"><table className="w-full text-sm"><thead><tr>{['Center','Admission','Hostel','Mess','Total'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
      {(d.centerWise||[]).length===0?<tr><td colSpan={5} className="table-cell text-center py-8 text-gray-400">No data</td></tr>:
      (d.centerWise||[]).map((c,i)=><tr key={i} className="table-row"><td className="table-cell font-medium">{c.name}</td><td className="table-cell text-indigo-600">{fC(c.admission)}</td><td className="table-cell text-amber-600">{fC(c.hostel)}</td><td className="table-cell text-emerald-600">{fC(c.mess)}</td><td className="table-cell font-bold">{fC(c.total)}</td></tr>)}
    </tbody></table></div>}

    {tab==='report'&&<div className="space-y-3">
      <div className="flex gap-3"><input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="input w-40"/><input type="date" value={to} onChange={e=>setTo(e.target.value)} className="input w-40"/><button onClick={load} className="btn-primary">Apply</button></div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Date','Center','Source','Student','Amount','Mode','Receipt'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
        {report.length===0?<tr><td colSpan={7} className="table-cell text-center py-8 text-gray-400">No records</td></tr>:
        report.map((r,i)=><tr key={i} className="table-row"><td className="table-cell text-xs">{r.date?new Date(r.date).toLocaleDateString():'—'}</td><td className="table-cell"><span className="badge badge-blue">{r.center}</span></td><td className="table-cell"><span className="badge badge-green">{r.source}</span></td><td className="table-cell">{r.studentName||'—'}</td><td className="table-cell font-bold text-emerald-600">{fC(r.amount)}</td><td className="table-cell">{r.mode}</td><td className="table-cell font-mono text-xs">{r.receiptNo}</td></tr>)}
      </tbody></table></div>
    </div>}
    </>)}
  </div>);
}
