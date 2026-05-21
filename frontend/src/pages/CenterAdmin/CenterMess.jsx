import React,{useState,useEffect}from'react';
import{UtensilsCrossed,Plus,X,Coffee,Sun,Moon,CheckCircle,AlertCircle,Printer,RefreshCw}from'lucide-react';
import{useAuth}from'../../context/AuthContext';
import{centerAdminAPI}from'../../api';
import toast from'react-hot-toast';
import StatCard from'../../components/cards/StatCard';
import ReceiptPrint from '../../components/common/ReceiptPrint';

const modes=['Cash','UPI','Online','Card'];
const MC={Breakfast:'#f59e0b',Lunch:'#10b981',Dinner:'#6366f1'};
const TABS=[{k:'dashboard',l:'📊 Dashboard'},{k:'register',l:'📋 Registration'},{k:'meals',l:'🍽️ Meal Tracking'},{k:'fees',l:'💰 Fees'},{k:'logs',l:'📟 Scan Logs'}];

const RegModal=({centerId,onClose,onSuccess})=>{
  const[form,setForm]=useState({studentId:'',messType:'Veg',startDate:new Date().toISOString().split('T')[0],endDate:'',monthlyFee:'',remarks:''});
  const[students,setStudents]=useState([]);
  const[loading,setLoading]=useState(false);
  useEffect(()=>{centerAdminAPI.getStudents(centerId).then(r=>setStudents(r.data?.data||[])).catch(()=>{});},[centerId]);
  const submit=async e=>{e.preventDefault();setLoading(true);try{await centerAdminAPI.registerMess(centerId,form);toast.success('Registered!');onSuccess();onClose();}catch(err){toast.error(err.response?.data?.error||'Failed');}finally{setLoading(false);}};
  return(<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-md shadow-2xl"><div className="flex items-center justify-between p-5 border-b"><h2 className="font-bold text-gray-900">Mess Registration</h2><button onClick={onClose}><X className="w-4 h-4"/></button></div><form onSubmit={submit} className="p-5 space-y-4"><div><label className="input-label">Student *</label><select value={form.studentId} onChange={e=>setForm(f=>({...f,studentId:e.target.value}))} required className="input"><option value="">-- Select --</option>{students.map(s=><option key={s._id} value={s._id}>{s.fullName} ({s.prn||s.applicationId})</option>)}</select></div><div><label className="input-label">Mess Type</label><div className="flex gap-3">{['Veg','Non-Veg'].map(t=><label key={t} className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer text-sm font-medium ${form.messType===t?'border-emerald-500 bg-emerald-50 text-emerald-700':'border-gray-200'}`}><input type="radio" name="messType" value={t} checked={form.messType===t} onChange={e=>setForm(f=>({...f,messType:e.target.value}))} className="hidden"/>{t==='Veg'?'🥦':'🍗'} {t}</label>)}</div></div><div className="grid grid-cols-2 gap-3"><div><label className="input-label">Start Date *</label><input type="date" value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))} required className="input"/></div><div><label className="input-label">End Date</label><input type="date" value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))} className="input"/></div></div><div><label className="input-label">Monthly Fee (₹)</label><input type="number" value={form.monthlyFee} onChange={e=>setForm(f=>({...f,monthlyFee:e.target.value}))} className="input" placeholder="e.g. 2500"/></div><div><label className="input-label">Remarks</label><input value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} className="input"/></div><button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading?'Saving...':'Register for Mess'}</button></form></div></div>);
};

const MealModal=({centerId,onClose,onSuccess})=>{
  const[form,setForm]=useState({prn:'',mealType:'Lunch'});
  const[loading,setLoading]=useState(false);
  const submit=async e=>{e.preventDefault();if(!form.prn.trim()){toast.error('Enter PRN');return;}setLoading(true);try{const{data}=await centerAdminAPI.markMeal(centerId,{prn:form.prn.trim(),mealType:form.mealType});toast.success(`${data.data?.student?.fullName||'Student'} — ${form.mealType} marked!`);onSuccess();onClose();}catch(err){toast.error(err.response?.data?.error||'Failed');}finally{setLoading(false);}};
  return(<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl"><div className="flex items-center justify-between p-5 border-b"><h2 className="font-bold text-gray-900">Mark Meal by PRN</h2><button onClick={onClose}><X className="w-4 h-4"/></button></div><form onSubmit={submit} className="p-5 space-y-4"><div><label className="input-label">Student PRN *</label><input value={form.prn} onChange={e=>setForm(f=>({...f,prn:e.target.value}))} className="input font-mono" placeholder="PRN-2025-XXXXXX" required autoFocus/></div><div><label className="input-label">Meal Type</label><div className="grid grid-cols-3 gap-2">{[{k:'Breakfast',I:Coffee,c:'#f59e0b'},{k:'Lunch',I:Sun,c:'#10b981'},{k:'Dinner',I:Moon,c:'#6366f1'}].map(({k,I:Ic,c})=><button key={k} type="button" onClick={()=>setForm(f=>({...f,mealType:k}))} className="flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all" style={{borderColor:form.mealType===k?c:'#e5e7eb',background:form.mealType===k?`${c}15`:undefined}}><Ic className="w-5 h-5" style={{color:c}}/><span className="text-xs font-medium" style={{color:form.mealType===k?c:'#6b7280'}}>{k}</span></button>)}</div></div><button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading?'Marking...':'Mark Attendance'}</button></form></div></div>);
};

const FeeModal=({centerId,reg,onClose,onSuccess})=>{
  const[form,setForm]=useState({registrationId:reg._id,studentId:reg.student?._id,amountPaid:reg.monthlyFee||'',paymentMode:'Cash',fine:reg.fine||0,isAdvance:false,remarks:''});
  const[loading,setLoading]=useState(false);
  const[receipt,setReceipt]=useState(null);
  const submit=async e=>{e.preventDefault();setLoading(true);try{const{data}=await centerAdminAPI.collectMessFee(centerId,form);setReceipt(data.data);toast.success('Fee collected!');onSuccess();}catch(err){toast.error(err.response?.data?.error||'Failed');}finally{setLoading(false);}};
  if(receipt)return(
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        <div className="flex items-center justify-between border-b pb-4 mb-4 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
            <h2 className="font-bold text-gray-900 text-lg font-sans">Mess Fee Collected Successfully</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>

        {/* Receipt Container */}
        <div className="overflow-y-auto max-h-[60vh] border p-2 bg-gray-50 rounded-xl print:border-0 print:p-0 print:bg-white print:max-h-none">
          <ReceiptPrint
            receiptNo={receipt.receiptNo}
            paymentDate={receipt.payment?.paymentDate || receipt.payment?.createdAt}
            studentName={reg.student?.fullName}
            prn={reg.student?.prn || reg.prn}
            applicationId={reg.student?.applicationId}
            mobile={reg.student?.mobile}
            course={reg.student?.course || 'Competitive Exams'}
            scholarshipStatus={reg.student?.scholarshipStatus}
            facilitiesOpted={['🍽️ Mess']}
            items={[
              {
                description: `Mess Catering Fee (${reg.messType} Meal Plan)`,
                period: receipt.payment?.forMonth,
                rate: receipt.payment?.amountPaid,
                fine: receipt.payment?.fine || 0,
                total: (Number(receipt.payment?.amountPaid) || 0) + (Number(receipt.payment?.fine) || 0)
              }
            ]}
            paymentMode={receipt.payment?.paymentMode}
            transactionId={receipt.payment?.transactionId}
            remarks={receipt.payment?.remarks}
          />
        </div>

        <div className="flex gap-3 mt-5 print:hidden">
          <button onClick={()=>window.print()} className="btn-secondary flex-1">
            <Printer className="w-4 h-4"/> Print Receipt
          </button>
          <button onClick={onClose} className="btn-primary flex-1 justify-center">Done</button>
        </div>
      </div>
    </div>
  );
  return(<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl"><div className="flex items-center justify-between p-5 border-b"><div><h2 className="font-bold">Collect Mess Fee</h2><p className="text-xs text-gray-500">{reg.student?.fullName} — {reg.messType}</p></div><button onClick={onClose}><X className="w-4 h-4"/></button></div><form onSubmit={submit} className="p-5 space-y-4"><div className="grid grid-cols-2 gap-3"><div><label className="input-label">Amount (₹) *</label><input type="number" value={form.amountPaid} onChange={e=>setForm(f=>({...f,amountPaid:e.target.value}))} className="input" required/></div><div><label className="input-label">Fine (₹)</label><input type="number" value={form.fine} onChange={e=>setForm(f=>({...f,fine:e.target.value}))} className="input"/></div></div><div><label className="input-label">Payment Mode</label><select value={form.paymentMode} onChange={e=>setForm(f=>({...f,paymentMode:e.target.value}))} className="input">{modes.map(m=><option key={m}>{m}</option>)}</select></div><label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700"><input type="checkbox" checked={form.isAdvance} onChange={e=>setForm(f=>({...f,isAdvance:e.target.checked}))}/> Advance Payment</label><div><label className="input-label">Remarks</label><input value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} className="input"/></div><button type="submit" disabled={loading} className="btn-primary w-full justify-center">{loading?'Processing...':'Collect & Generate Receipt'}</button></form></div></div>);
};

const CenterMess=()=>{
  const{user}=useAuth();
  const cid=user?.centerId;
  const[tab,setTab]=useState('dashboard');
  const[showReg,setShowReg]=useState(false);
  const[showMeal,setShowMeal]=useState(false);
  const[collectReg,setCollectReg]=useState(null);
  const[dash,setDash]=useState({});
  const[regs,setRegs]=useState([]);
  const[logs,setLogs]=useState([]);
  const[scanLogs,setScanLogs]=useState([]);
  const[fees,setFees]=useState([]);
  const[hist,setHist]=useState([]);
  const[loading,setLoading]=useState(false);
  const[date,setDate]=useState(new Date().toISOString().split('T')[0]);
  const[meal,setMeal]=useState('');
  const[mType,setMType]=useState('');
  const[showHist,setShowHist]=useState(false);

  const load=async()=>{
    if(!cid)return;
    setLoading(true);
    try{
      if(tab==='dashboard'){const r=await centerAdminAPI.getMessDashboard(cid);setDash(r.data?.data||{});}
      else if(tab==='register'){const r=await centerAdminAPI.getMessRegistrations(cid,mType?{messType:mType}:{});setRegs(r.data?.data||[]);}
      else if(tab==='meals'){const p={date};if(meal)p.mealType=meal;const r=await centerAdminAPI.getMessLogs(cid,p);setLogs(r.data?.data||[]);}
      else if(tab==='fees'){const r=await centerAdminAPI.getMessFeeStatus(cid);setFees(r.data?.data||[]);if(showHist){const h=await centerAdminAPI.getMessFeeHistory(cid);setHist(h.data?.data||[]);}}
      else if(tab==='logs'){const r=await centerAdminAPI.getAccessLogs({centerId:cid,facilityType:'Mess'});setScanLogs(r.data?.data||[]);}
    }catch(e){toast.error('Load failed');}
    finally{setLoading(false);}
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(()=>{load();}, [cid,tab,date,meal,mType,showHist]);

  const d=dash;
  const cancel=async id=>{try{await centerAdminAPI.cancelMessRegistration(cid,id);toast.success('Cancelled');load();}catch(_e){toast.error('Failed');}};

  return(<div className="space-y-5">
    {showReg&&<RegModal centerId={cid} onClose={()=>setShowReg(false)} onSuccess={load}/>}
    {showMeal&&<MealModal centerId={cid} onClose={()=>setShowMeal(false)} onSuccess={load}/>}
    {collectReg&&<FeeModal centerId={cid} reg={collectReg} onClose={()=>setCollectReg(null)} onSuccess={load}/>}

    <div className="page-header">
      <div><h1 className="page-title">Mess Management</h1><p className="page-subtitle">Registration · Tracking · Fees</p></div>
      <div className="flex gap-2">
        <button onClick={()=>setShowMeal(true)} className="btn-secondary"><Coffee className="w-4 h-4"/>Mark Meal</button>
        <button onClick={()=>setShowReg(true)} className="btn-primary"><Plus className="w-4 h-4"/>Register Student</button>
      </div>
    </div>

    <div className="flex gap-2 flex-wrap">{TABS.map(t=><button key={t.k} onClick={()=>setTab(t.k)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab===t.k?'bg-emerald-600 text-white shadow-sm':'bg-white border text-gray-600 hover:bg-gray-50'}`}>{t.l}</button>)}</div>

    {loading&&<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"/></div>}

    {!loading&&tab==='dashboard'&&<div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Mess Students" value={d.totalMessStudents||0} icon={UtensilsCrossed} gradient="bg-emerald-600"/>
        <StatCard title="Today's Meals" value={d.todayMealCount||0} icon={Coffee} gradient="bg-amber-500" subtitle={`B:${d.todayBreakfast||0} L:${d.todayLunch||0} D:${d.todayDinner||0}`}/>
        <StatCard title="Monthly Collection" value={`₹${(d.monthlyCollection||0).toLocaleString()}`} icon={CheckCircle} gradient="bg-teal-600"/>
        <StatCard title="Pending Fees" value={d.pendingCount||0} icon={AlertCircle} gradient="bg-red-500" subtitle="Not paid this month"/>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card"><h3 className="font-semibold text-gray-800 mb-4">🥦 Veg vs 🍗 Non-Veg</h3><div className="flex gap-8"><div className="text-center"><p className="text-3xl font-bold text-emerald-600">{d.vegCount||0}</p><p className="text-sm text-gray-500 mt-1">Veg</p></div><div className="text-center"><p className="text-3xl font-bold text-red-500">{d.nonVegCount||0}</p><p className="text-sm text-gray-500 mt-1">Non-Veg</p></div></div></div>
        <div className="card"><h3 className="font-semibold text-gray-800 mb-3">Today's Meal Breakdown</h3><div className="space-y-3">{[['☀️ Breakfast',d.todayBreakfast,'#f59e0b'],['🍛 Lunch',d.todayLunch,'#10b981'],['🌙 Dinner',d.todayDinner,'#6366f1']].map(([l,v,c])=><div key={l}><div className="flex justify-between text-sm mb-1"><span>{l}</span><span className="font-semibold" style={{color:c}}>{v||0}</span></div><div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{width:d.todayMealCount?`${((v||0)/d.todayMealCount)*100}%`:'0%',background:c}}/></div></div>)}</div></div>
      </div>
      {(d.pendingStudents||[]).length>0&&<div className="card"><h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-red-500"/>Pending Fees — Student-wise</h3><div className="table-container"><table className="w-full text-sm"><thead><tr>{['Student','PRN','Type','Fee','Fine','Due','Action'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>{d.pendingStudents.map((p,i)=><tr key={i} className="table-row"><td className="table-cell font-medium">{p.student?.fullName}</td><td className="table-cell font-mono text-xs text-emerald-600">{p.student?.prn||p.student?.applicationId}</td><td className="table-cell"><span className={`badge ${p.reg?.messType==='Veg'?'badge-green':'badge-red'}`}>{p.reg?.messType}</span></td><td className="table-cell">₹{p.reg?.monthlyFee||0}</td><td className="table-cell text-red-500 font-medium">₹{p.fine||0}</td><td className="table-cell font-bold text-red-600">₹{p.dueAmount||0}</td><td className="table-cell"><button onClick={()=>setCollectReg({...p.reg,student:p.student,fine:p.fine,monthlyFee:p.reg?.monthlyFee,_id:p.reg?._id})} className="btn-primary text-xs py-1">Collect</button></td></tr>)}</tbody></table></div></div>}
    </div>}

    {!loading&&tab==='register'&&<div>
      <div className="flex gap-3 mb-4"><select value={mType} onChange={e=>setMType(e.target.value)} className="input w-36"><option value="">All Types</option><option>Veg</option><option>Non-Veg</option></select><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button></div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Student','PRN','Type','Start Date','Fee/Month','Status','Action'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>{regs.length===0?<tr><td colSpan={7} className="table-cell text-center py-10 text-gray-400"><UtensilsCrossed className="w-8 h-8 mx-auto mb-2 opacity-30"/>No registrations yet</td></tr>:regs.map(r=><tr key={r._id} className="table-row"><td className="table-cell font-medium">{r.studentId?.fullName}</td><td className="table-cell font-mono text-xs text-emerald-600">{r.prn}</td><td className="table-cell"><span className={`badge ${r.messType==='Veg'?'badge-green':'badge-red'}`}>{r.messType}</span></td><td className="table-cell">{new Date(r.startDate).toLocaleDateString()}</td><td className="table-cell">₹{r.monthlyFee||0}</td><td className="table-cell"><span className={`badge ${r.isActive?'badge-green':'badge-gray'}`}>{r.isActive?'Active':'Cancelled'}</span></td><td className="table-cell">{r.isActive&&<button onClick={()=>cancel(r._id)} className="text-xs text-red-500 hover:underline font-medium">Cancel</button>}</td></tr>)}</tbody></table></div>
    </div>}

    {!loading&&tab==='meals'&&<div>
      <div className="flex gap-3 mb-4 flex-wrap"><input type="date" value={date} onChange={e=>setDate(e.target.value)} className="input w-40"/><select value={meal} onChange={e=>setMeal(e.target.value)} className="input w-36"><option value="">All Meals</option><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select><button onClick={load} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button></div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Student','PRN','Meal Type','Time'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>{logs.length===0?<tr><td colSpan={4} className="table-cell text-center py-10 text-gray-400"><UtensilsCrossed className="w-8 h-8 mx-auto mb-2 opacity-30"/>No logs for this date</td></tr>:logs.map(l=><tr key={l._id} className="table-row"><td className="table-cell font-medium">{l.studentId?.fullName}</td><td className="table-cell font-mono text-xs">{l.studentId?.prn||'—'}</td><td className="table-cell"><span className="badge" style={{background:`${MC[l.mealType]}20`,color:MC[l.mealType]}}>{l.mealType}</span></td><td className="table-cell text-gray-500 text-xs">{new Date(l.scanTime).toLocaleTimeString()}</td></tr>)}</tbody></table></div>
    </div>}

    {!loading&&tab==='fees'&&<div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          <span className="font-semibold text-red-500">{fees.filter(f=>!f.isFree&&!f.isPaid).length} pending</span>
          {' · '}
          <span className="font-semibold text-violet-500">{fees.filter(f=>f.isFree).length} scholarship (free)</span>
        </p>
        <button onClick={()=>setShowHist(v=>!v)} className="btn-secondary">{showHist?'Hide':'View'} History</button>
      </div>
      {!showHist&&<div className="table-container"><table className="w-full text-sm"><thead><tr>
        {['Student','PRN','Mess Type','Start Date','End / Free Till','Fee/Month','Fine','Status','Action'].map(h=><th key={h} className="table-header">{h}</th>)}
      </tr></thead><tbody>{fees.length===0?<tr><td colSpan={9} className="table-cell text-center py-8 text-gray-400">No fee records</td></tr>:fees.map(f=><tr key={f._id} className={`table-row ${f.isFree?'bg-violet-50/40':''}`}>
        <td className="table-cell">
          <div className="font-medium text-gray-900">{f.student?.fullName}</div>
          {f.isScholarship&&<span className="text-xs bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded-full font-medium">🎓 Scholarship</span>}
        </td>
        <td className="table-cell font-mono text-xs text-emerald-600">{f.prn}</td>
        <td className="table-cell"><span className={`badge ${f.messType==='Veg'?'badge-green':'badge-red'}`}>{f.messType}</span></td>
        <td className="table-cell text-xs text-gray-600">{f.startDate?new Date(f.startDate).toLocaleDateString():'—'}</td>
        <td className="table-cell text-xs">
          {f.isFree?(
            <div><div className="text-violet-600 font-medium">Free till</div><div className="text-violet-700 font-semibold">{new Date(f.freeUntil).toLocaleDateString()}</div></div>
          ):(
            <span className="text-gray-600">{f.endDate?new Date(f.endDate).toLocaleDateString():'—'}</span>
          )}
        </td>
        <td className="table-cell font-semibold">{f.isFree?<span className="text-violet-600">FREE</span>:<span>₹{f.monthlyFee||0}</span>}</td>
        <td className="table-cell text-red-500 font-medium">₹{f.fine||0}</td>
        <td className="table-cell">
          {f.isFree?<span className="badge" style={{background:'#ede9fe',color:'#7c3aed'}}>🎓 Free</span>
          :f.isPaid?<span className="badge badge-green">✓ Paid</span>
          :<span className="badge badge-red">Pending</span>}
        </td>
        <td className="table-cell">{!f.isFree&&<button onClick={()=>setCollectReg(f)} className="btn-primary text-xs py-1">Collect</button>}</td>
      </tr>)}</tbody></table></div>}
      {showHist&&<div className="table-container"><table className="w-full text-sm"><thead><tr>{['Receipt No','Student','Amount','Fine','Mode','Month','Date'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>{hist.length===0?<tr><td colSpan={7} className="table-cell text-center py-8 text-gray-400">No history</td></tr>:hist.map(p=><tr key={p._id} className="table-row"><td className="table-cell font-mono text-xs">{p.receiptNo}</td><td className="table-cell font-medium">{p.studentId?.fullName}</td><td className="table-cell font-bold text-emerald-600">₹{p.amountPaid}</td><td className="table-cell text-red-500">₹{p.fine||0}</td><td className="table-cell">{p.paymentMode}</td><td className="table-cell">{p.forMonth}</td><td className="table-cell text-xs text-gray-500">{new Date(p.paymentDate).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
    </div>}

    {!loading&&tab==='logs'&&<div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>
        {['Date & Time','Student Name','PRN','RFID Card No','Status','Reason'].map(h=><th key={h} className="table-header">{h}</th>)}
      </tr></thead><tbody>{scanLogs.length===0?<tr><td colSpan={6} className="table-cell text-center py-10 text-gray-400">No RFID access logs found</td></tr>:scanLogs.map(log=><tr key={log._id} className="table-row">
        <td className="table-cell text-xs text-gray-500 font-mono">{new Date(log.createdAt).toLocaleString()}</td>
        <td className="table-cell font-medium text-gray-900">{log.studentId?.fullName||'Unknown Student'}</td>
        <td className="table-cell font-mono text-xs text-emerald-600">{log.studentId?.prn||log.studentId?.applicationId||'—'}</td>
        <td className="table-cell font-mono text-xs text-gray-600">{log.studentId?.rfidCardNo||'—'}</td>
        <td className="table-cell"><span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${log.status==='Granted'?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700'}`}>{log.status==='Granted'?'✅ Granted':'❌ Denied'}</span></td>
        <td className="table-cell text-xs font-medium text-gray-600">{log.reason||'Valid Scan'}</td>
      </tr>)}</tbody></table></div>
    </div>}

  </div>);
};
export default CenterMess;
