import React,{useState,useEffect}from'react';
import{Building2,Plus,X,Edit2,ToggleLeft,ToggleRight,Eye,RefreshCw}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

const AddModal=({onClose,onSuccess,editing})=>{
  const[form,setForm]=useState(editing||{name:'',code:'',city:'',address:'',phone:'',email:'',isActive:true});
  const[loading,setLoading]=useState(false);
  const submit=async e=>{e.preventDefault();setLoading(true);try{editing?await axios.put(`/super/centers/${editing._id}`,form):await axios.post('/super/centers',form);toast.success(editing?'Updated!':'Center added!');onSuccess();onClose();}catch(err){toast.error(err.response?.data?.error||'Failed');}finally{setLoading(false);}};
  return(<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-md shadow-2xl"><div className="flex items-center justify-between p-5 border-b"><h2 className="font-bold">{editing?'Edit Center':'Add New Center'}</h2><button onClick={onClose}><X className="w-4 h-4"/></button></div><form onSubmit={submit} className="p-5 space-y-3"><div className="grid grid-cols-2 gap-3"><div><label className="input-label">Center Name *</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="input" required/></div><div><label className="input-label">Center Code *</label><input value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value}))} className="input" required placeholder="e.g. CNT-01"/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="input-label">City</label><input value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} className="input"/></div><div><label className="input-label">Phone</label><input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} className="input"/></div></div><div><label className="input-label">Email</label><input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} className="input"/></div><div><label className="input-label">Address</label><textarea value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} className="input" rows={2}/></div><button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading?'Saving...':editing?'Update Center':'Add Center'}</button></form></div></div>);
};

export default function SuperCenters(){
  const[centers,setCenters]=useState([]);
  const[loading,setLoading]=useState(true);
  const[showAdd,setShowAdd]=useState(false);
  const[editing,setEditing]=useState(null);
  const[search,setSearch]=useState('');

  const load=()=>{setLoading(true);axios.get('/super/centers').then(r=>setCenters(r.data?.data||[])).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));};
  useEffect(()=>{load();},[]);

  const toggle=async(id,cur)=>{try{await axios.patch(`/super/centers/${id}/toggle`,{isActive:!cur});toast.success(!cur?'Enabled':'Disabled');load();}catch(_e){toast.error('Failed');}};

  const filtered=centers.filter(c=>c.name?.toLowerCase().includes(search.toLowerCase())||c.code?.toLowerCase().includes(search.toLowerCase()));

  return(<div className="space-y-5">
    {(showAdd||editing)&&<AddModal editing={editing} onClose={()=>{setShowAdd(false);setEditing(null);}} onSuccess={load}/>}
    <div className="page-header"><div><h1 className="page-title">Center Management</h1><p className="page-subtitle">{centers.length} centers registered</p></div><button onClick={()=>setShowAdd(true)} className="btn-primary"><Plus className="w-4 h-4"/>Add Center</button></div>
    <div className="flex gap-3"><input value={search} onChange={e=>setSearch(e.target.value)} className="input w-64" placeholder="Search centers..."/><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button></div>
    {loading?<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>:
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {filtered.map(c=>(
        <div key={c._id} className={`card border-l-4 ${c.isActive?'border-l-emerald-500':'border-l-gray-300'}`}>
          <div className="flex items-start justify-between mb-3">
            <div><h3 className="font-bold text-gray-900">{c.name}</h3><span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">{c.code}</span></div>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.isActive?'bg-emerald-100 text-emerald-700':'bg-gray-100 text-gray-500'}`}>{c.isActive?'Active':'Inactive'}</span>
          </div>
          <div className="text-sm text-gray-500 space-y-1 mb-4">
            {c.city&&<p>📍 {c.city}</p>}{c.phone&&<p>📞 {c.phone}</p>}{c.email&&<p>✉️ {c.email}</p>}
          </div>
          <div className="flex gap-2 pt-3 border-t">
            <button onClick={()=>setEditing(c)} className="btn-secondary text-xs flex-1 justify-center"><Edit2 className="w-3.5 h-3.5"/>Edit</button>
            <button onClick={()=>toggle(c._id,c.isActive)} className={`text-xs flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-medium border transition-all ${c.isActive?'border-red-200 text-red-600 hover:bg-red-50':'border-emerald-200 text-emerald-600 hover:bg-emerald-50'}`}>
              {c.isActive?<ToggleLeft className="w-3.5 h-3.5"/>:<ToggleRight className="w-3.5 h-3.5"/>}{c.isActive?'Disable':'Enable'}
            </button>
          </div>
        </div>
      ))}
    </div>}
  </div>);
}
