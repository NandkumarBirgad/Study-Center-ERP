import React,{useState}from'react';
import{Settings,Save}from'lucide-react';
import toast from'react-hot-toast';

export default function SuperSettings(){
  const[form,setForm]=useState({erpName:'Raisina ERP',academicYear:'2025-26',receiptPrefix:'RCP',supportEmail:'support@raisina.com',maxCenters:'50'});
  const save=e=>{e.preventDefault();toast.success('Settings saved!');};
  return(<div className="space-y-6 max-w-2xl">
    <div><h1 className="page-title">System Settings</h1><p className="page-subtitle">Configure ERP-wide settings</p></div>
    <form onSubmit={save} className="space-y-5">
      <div className="card space-y-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2"><Settings className="w-4 h-4 text-indigo-500"/>General Settings</h3>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="input-label">ERP Name</label><input value={form.erpName} onChange={e=>setForm(f=>({...f,erpName:e.target.value}))} className="input"/></div>
          <div><label className="input-label">Academic Year</label><input value={form.academicYear} onChange={e=>setForm(f=>({...f,academicYear:e.target.value}))} className="input" placeholder="2025-26"/></div>
          <div><label className="input-label">Receipt Prefix</label><input value={form.receiptPrefix} onChange={e=>setForm(f=>({...f,receiptPrefix:e.target.value}))} className="input"/></div>
          <div><label className="input-label">Max Centers</label><input type="number" value={form.maxCenters} onChange={e=>setForm(f=>({...f,maxCenters:e.target.value}))} className="input"/></div>
          <div className="col-span-2"><label className="input-label">Support Email</label><input type="email" value={form.supportEmail} onChange={e=>setForm(f=>({...f,supportEmail:e.target.value}))} className="input"/></div>
        </div>
      </div>
      <div className="card space-y-3">
        <h3 className="font-semibold text-gray-800">🎨 Theme</h3>
        <div className="flex gap-3">{[['Indigo','#6366f1'],['Emerald','#10b981'],['Blue','#3b82f6'],['Violet','#8b5cf6']].map(([n,c])=><button key={n} type="button" className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium"><div className="w-4 h-4 rounded-full" style={{background:c}}/>{n}</button>)}</div>
      </div>
      <button type="submit" className="btn-primary"><Save className="w-4 h-4"/>Save Settings</button>
    </form>
  </div>);
}
