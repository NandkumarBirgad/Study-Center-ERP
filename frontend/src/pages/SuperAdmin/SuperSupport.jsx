import React,{useState}from'react';
import{HeadphonesIcon,Plus,X,RefreshCw}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

export default function SuperSupport(){
  const[form,setForm]=useState({title:'',message:'',priority:'Medium',category:'Technical'});
  const[loading,setLoading]=useState(false);
  const send=async e=>{e.preventDefault();setLoading(true);try{await axios.post('/super/support',form);toast.success('Ticket created!');setForm({title:'',message:'',priority:'Medium',category:'Technical'});}catch(_e){toast.error('Failed');}finally{setLoading(false);}};
  return(<div className="space-y-6 max-w-2xl">
    <div><h1 className="page-title">Support & Complaints</h1><p className="page-subtitle">Manage center complaints and technical support tickets</p></div>
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-500"/>Create Support Ticket</h3>
      <form onSubmit={send} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="input-label">Category</label><select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} className="input"><option>Technical</option><option>Complaint</option><option>Feature Request</option><option>Other</option></select></div>
          <div><label className="input-label">Priority</label><select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))} className="input"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></div>
        </div>
        <div><label className="input-label">Title *</label><input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} className="input" required/></div>
        <div><label className="input-label">Description *</label><textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} className="input" rows={4} required/></div>
        <button type="submit" disabled={loading} className="btn-primary"><HeadphonesIcon className="w-4 h-4"/>{loading?'Submitting...':'Submit Ticket'}</button>
      </form>
    </div>
    <div className="card"><h3 className="font-semibold text-gray-800 mb-3">📋 Open Tickets</h3><p className="text-sm text-gray-400">No open tickets</p></div>
  </div>);
}
