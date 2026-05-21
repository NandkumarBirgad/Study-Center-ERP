import React,{useState,useEffect}from'react';
import{Building2,Users,IndianRupee,TrendingUp,Hotel,UtensilsCrossed,BookOpen,AlertCircle,RefreshCw,Activity}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

const fC=v=>`₹${(v||0).toLocaleString()}`;
const SC=({title,value,icon:I,color,sub})=>(
  <div className="card flex items-center gap-4">
    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{background:color+'20'}}><I className="w-6 h-6" style={{color}}/></div>
    <div><p className="text-xs text-gray-500 font-medium">{title}</p><p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>{sub&&<p className="text-xs text-gray-400 mt-0.5">{sub}</p>}</div>
  </div>
);

export default function SuperDashboard(){
  const[d,setD]=useState({});
  const[loading,setLoading]=useState(true);
  const[activities,setActs]=useState([]);

  const load=async()=>{
    setLoading(true);
    try{
      const[sRes,cRes]=await Promise.all([
        axios.get('/super/dashboard'),
        axios.get('/super/activities').catch(()=>({data:{data:[]}})),
      ]);
      setD(sRes.data?.data||{});
      setActs(cRes.data?.data||[]);
    }catch(_e){toast.error('Failed to load dashboard');}
    finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);

  if(loading)return<div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>;

  const cards=[
    {title:'Total Centers',value:d.totalCenters||0,icon:Building2,color:'#6366f1'},
    {title:'Total Students',value:(d.totalStudents||0).toLocaleString(),icon:Users,color:'#10b981'},
    {title:'Active Students',value:(d.activeStudents||0).toLocaleString(),icon:Activity,color:'#06b6d4'},
    {title:'Total Collection',value:fC(d.totalCollection),icon:IndianRupee,color:'#f59e0b'},
    {title:'Pending Fees',value:(d.pendingFeeCount||0),icon:AlertCircle,color:'#ef4444',sub:'Students overdue'},
    {title:'Hostel Students',value:d.hostelStudents||0,icon:Hotel,color:'#8b5cf6'},
    {title:'Mess Students',value:d.messStudents||0,icon:UtensilsCrossed,color:'#10b981'},
    {title:'Library Issues',value:d.libraryIssues||0,icon:BookOpen,color:'#f59e0b'},
  ];

  return(
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Super Admin Dashboard</h1><p className="page-subtitle">Raisina Multi-Center ERP — System Overview</p></div>
        <button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/>Refresh</button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(c=><SC key={c.title} {...c}/>)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-indigo-500"/>Monthly Revenue</h3>
          <div className="space-y-3">
            {[['Admission Fees',d.monthlyAdmission,'#6366f1'],['Hostel Fees',d.monthlyHostel,'#f59e0b'],['Mess Fees',d.monthlyMess,'#10b981'],['Other',d.monthlyOther,'#06b6d4']].map(([l,v,c])=>(
              <div key={l} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{background:c}}/><span className="text-sm text-gray-600">{l}</span></div>
                <span className="font-bold text-sm" style={{color:c}}>{fC(v)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-1"><span className="font-semibold text-sm">Total</span><span className="font-bold text-indigo-600">{fC(d.monthlyRevenue)}</span></div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">🏢 Center-wise Students</h3>
          {(d.centerStats||[]).length===0?<p className="text-sm text-gray-400">No centers yet</p>:
          <div className="space-y-2">{(d.centerStats||[]).map((c,i)=>(
            <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
              <div><p className="text-sm font-medium text-gray-700">{c.name}</p><p className="text-xs text-gray-400">{c.code}</p></div>
              <div className="text-right"><p className="font-bold text-indigo-600">{c.students}</p><p className="text-xs text-gray-400">students</p></div>
            </div>
          ))}</div>}
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-800 mb-4">📋 Recent Activities</h3>
        {activities.length===0?<p className="text-sm text-gray-400 text-center py-4">No recent activities</p>:
        <div className="space-y-2">{activities.slice(0,10).map((a,i)=>(
          <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0">
            <div className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0"/>
            <div className="flex-1"><p className="text-sm text-gray-700">{a.message}</p><p className="text-xs text-gray-400">{new Date(a.createdAt).toLocaleString()}</p></div>
            {a.center&&<span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{a.center}</span>}
          </div>
        ))}</div>}
      </div>
    </div>
  );
}
