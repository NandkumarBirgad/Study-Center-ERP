import React,{useState}from'react';
import{Bell,Send,X,AlertTriangle}from'lucide-react';
import axios from'../../api/axios';
import toast from'react-hot-toast';

export default function SuperNotifications(){
  const[form,setForm]=useState({title:'',message:'',type:'Notice',centerId:''});
  const[loading,setLoading]=useState(false);
  const send=async e=>{e.preventDefault();setLoading(true);try{await axios.post('/super/notifications',form);toast.success('Notification sent!');setForm({title:'',message:'',type:'Notice',centerId:''});}catch(_e){toast.error('Failed');}finally{setLoading(false);}};
  return(<div className="space-y-6 max-w-2xl">
    <div><h1 className="page-title">Notifications</h1><p className="page-subtitle">Broadcast notices and alerts to centers</p></div>
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Send className="w-4 h-4 text-indigo-500"/>Send Notification</h3>
      <form onSubmit={send} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="input-label">Title *</label><input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} className="input" required/></div>
          <div><label className="input-label">Type</label><select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} className="input"><option>Notice</option><option>Emergency</option><option>Broadcast</option><option>Update</option></select></div>
        </div>
        <div><label className="input-label">Message *</label><textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} className="input" rows={4} required/></div>
        <div className="flex gap-3 items-center">
          <button type="submit" disabled={loading} className="btn-primary"><Send className="w-4 h-4"/>{loading?'Sending...':'Send to All Centers'}</button>
          {form.type==='Emergency'&&<span className="text-xs text-red-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3"/>Emergency alert will notify all center admins immediately</span>}
        </div>
      </form>
    </div>
    <div className="card"><h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Bell className="w-4 h-4 text-amber-500"/>Recent Notifications</h3><p className="text-sm text-gray-400">Notification history will appear here</p></div>
  </div>);
}
