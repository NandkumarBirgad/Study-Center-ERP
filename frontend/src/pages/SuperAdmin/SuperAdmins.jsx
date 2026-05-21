import React,{useState,useEffect}from'react';
import{UserCog,Plus,X,Key,ToggleLeft,ToggleRight,RefreshCw}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

const AddModal=({onClose,onSuccess,centers})=>{
  const[form,setForm]=useState({name:'',email:'',password:'',centerId:'',phone:''});
  const[loading,setLoading]=useState(false);
  const submit=async e=>{e.preventDefault();setLoading(true);try{await axios.post('/super/center-admins',form);toast.success('Admin created!');onSuccess();onClose();}catch(err){toast.error(err.response?.data?.error||'Failed');}finally{setLoading(false);}};
  return(<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-md shadow-2xl"><div className="flex items-center justify-between p-5 border-b"><h2 className="font-bold">Create Center Admin</h2><button onClick={onClose}><X className="w-4 h-4"/></button></div><form onSubmit={submit} className="p-5 space-y-3"><div><label className="input-label">Full Name *</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="input" required/></div><div><label className="input-label">Email *</label><input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} className="input" required/></div><div><label className="input-label">Password *</label><input type="password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} className="input" required minLength={6}/></div><div><label className="input-label">Assign Center *</label><select value={form.centerId} onChange={e=>setForm(f=>({...f,centerId:e.target.value}))} className="input" required><option value="">-- Select Center --</option>{centers.map(c=><option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}</select></div><div><label className="input-label">Phone</label><input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} className="input"/></div><button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading?'Creating...':'Create Admin'}</button></form></div></div>);
};

export default function SuperAdmins(){
  const[admins,setAdmins]=useState([]);
  const[centers,setCenters]=useState([]);
  const[loading,setLoading]=useState(true);
  const[showAdd,setShowAdd]=useState(false);
  const[search,setSearch]=useState('');

  const load=()=>{
    setLoading(true);
    Promise.all([axios.get('/super/center-admins'),axios.get('/super/centers')])
      .then(([a,c])=>{setAdmins(a.data?.data||[]);setCenters(c.data?.data||[]);})
      .catch(()=>toast.error('Failed'))
      .finally(()=>setLoading(false));
  };
  useEffect(()=>{load();},[]);

  const toggle=async(id,cur)=>{try{await axios.patch(`/super/center-admins/${id}/toggle`,{isActive:!cur});toast.success('Updated');load();}catch(_e){toast.error('Failed');}};
  const resetPwd=async(id)=>{const p=prompt('New password (min 6 chars):');if(!p||p.length<6){toast.error('Too short');return;}try{await axios.patch(`/super/center-admins/${id}/reset-password`,{password:p});toast.success('Password reset!');}catch(_e){toast.error('Failed');}};

  const filtered=admins.filter(a=>a.name?.toLowerCase().includes(search.toLowerCase())||a.email?.toLowerCase().includes(search.toLowerCase()));

  return(<div className="space-y-5">
    {showAdd&&<AddModal centers={centers} onClose={()=>setShowAdd(false)} onSuccess={load}/>}
    <div className="page-header"><div><h1 className="page-title">Center Admin Management</h1><p className="page-subtitle">{admins.length} admins registered</p></div><button onClick={()=>setShowAdd(true)} className="btn-primary"><Plus className="w-4 h-4"/>Create Admin</button></div>
    <div className="flex gap-3"><input value={search} onChange={e=>setSearch(e.target.value)} className="input w-64" placeholder="Search admins..."/><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button></div>
    {loading?<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>:
    <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Name','Email','Center','Phone','Status','Actions'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
      {filtered.length===0?<tr><td colSpan={6} className="table-cell text-center py-10 text-gray-400"><UserCog className="w-8 h-8 mx-auto mb-2 opacity-30"/>No admins found</td></tr>:
      filtered.map(a=><tr key={a._id} className="table-row">
        <td className="table-cell font-medium">{a.name}</td>
        <td className="table-cell text-gray-500">{a.email}</td>
        <td className="table-cell"><span className="badge badge-blue">{a.centerName||a.centerId?.name||'—'}</span></td>
        <td className="table-cell">{a.phone||'—'}</td>
        <td className="table-cell"><span className={`badge ${a.isActive!==false?'badge-green':'badge-red'}`}>{a.isActive!==false?'Active':'Inactive'}</span></td>
        <td className="table-cell"><div className="flex gap-1.5">
          <button onClick={()=>resetPwd(a._id)} className="btn-secondary text-xs py-1"><Key className="w-3 h-3"/>Reset</button>
          <button onClick={()=>toggle(a._id,a.isActive!==false)} className={`text-xs px-2 py-1 rounded font-medium border ${a.isActive!==false?'border-red-200 text-red-600':'border-emerald-200 text-emerald-600'}`}>{a.isActive!==false?<ToggleLeft className="w-3.5 h-3.5"/>:<ToggleRight className="w-3.5 h-3.5"/>}</button>
        </div></td>
      </tr>)}
    </tbody></table></div>}
  </div>);
}
