import React,{useState,useEffect}from'react';
import{BarChart3,TrendingUp,TrendingDown,IndianRupee,Plus,X,Trash2,RefreshCw,CreditCard,Hotel,UtensilsCrossed,Users,AlertCircle,CheckCircle,Filter}from'lucide-react';
import{useAuth}from'../../context/AuthContext';
import{centerAdminAPI}from'../../api';
import toast from'react-hot-toast';
import StatCard from'../../components/cards/StatCard';

const TABS=[{k:'analytics',l:'📊 Analytics'},{k:'income',l:'💰 Income'},{k:'expenses',l:'📤 Expenses'},{k:'fees',l:'💳 Fee Collection'},{k:'hostel',l:'🏠 Hostel Accounts'},{k:'mess',l:'🍽️ Mess Accounts'}];
const EXP_CATS=['Salary','Utilities','Maintenance','Rent','Stationery','Food & Supplies','Transport','Events','Miscellaneous'];
const INC_CATS=['Donations','Grants','Sponsorship','Other Income'];
const MODES=['Cash','UPI','Online','Card','Bank Transfer'];
const fmtCurr=v=>`₹${(v||0).toLocaleString()}`;
const fmtDate=d=>d?new Date(d).toLocaleDateString():'—';

// ── Add Entry Modal ───────────────────────────────────────────────────────────
const AddModal=({centerId,type,onClose,onSuccess})=>{
  const[form,setForm]=useState({type,category:'',amount:'',description:'',date:new Date().toISOString().split('T')[0],paymentMode:'Cash'});
  const[loading,setLoading]=useState(false);
  const cats=type==='Income'?INC_CATS:EXP_CATS;
  const submit=async e=>{e.preventDefault();if(!form.category||!form.amount){toast.error('Fill all required fields');return;}setLoading(true);try{await centerAdminAPI.addExpense(centerId,form);toast.success(`${type} added!`);onSuccess();onClose();}catch(err){toast.error(err.response?.data?.error||'Failed');}finally{setLoading(false);}};
  return(<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl"><div className="flex items-center justify-between p-5 border-b"><h2 className="font-bold text-gray-900">Add {type}</h2><button onClick={onClose}><X className="w-4 h-4"/></button></div><form onSubmit={submit} className="p-5 space-y-4"><div><label className="input-label">Category *</label><select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} required className="input"><option value="">-- Select --</option>{cats.map(c=><option key={c}>{c}</option>)}</select></div><div className="grid grid-cols-2 gap-3"><div><label className="input-label">Amount (₹) *</label><input type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} className="input" required/></div><div><label className="input-label">Date</label><input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} className="input"/></div></div><div><label className="input-label">Payment Mode</label><select value={form.paymentMode} onChange={e=>setForm(f=>({...f,paymentMode:e.target.value}))} className="input">{MODES.map(m=><option key={m}>{m}</option>)}</select></div><div><label className="input-label">Description</label><input value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} className="input" placeholder="Optional notes"/></div><button type="submit" disabled={loading} className="btn-primary w-full justify-center" style={{background:type==='Income'?'#10b981':'#ef4444'}}>{loading?'Saving...':type==='Income'?'Add Income':'Add Expense'}</button></form></div></div>);
};

// ── Mini Bar Chart ────────────────────────────────────────────────────────────
const BarChart=({data})=>{
  const maxInc=Math.max(...data.map(d=>d.income),1);
  const maxExp=Math.max(...data.map(d=>d.expense),1);
  const maxVal=Math.max(maxInc,maxExp);
  return(<div className="flex items-end gap-2 h-32 mt-4">{data.map((d,i)=><div key={i} className="flex-1 flex flex-col items-center gap-0.5"><div className="w-full flex items-end gap-0.5 h-24"><div className="flex-1 rounded-t transition-all" style={{height:`${(d.income/maxVal)*100}%`,background:'#10b981',minHeight:2}}/><div className="flex-1 rounded-t transition-all" style={{height:`${(d.expense/maxVal)*100}%`,background:'#ef4444',minHeight:2}}/></div><p className="text-[9px] text-gray-400 text-center">{d.label}</p></div>)}</div>);
};

// ── Donut Chart ───────────────────────────────────────────────────────────────
const DonutChart=({items,total})=>{
  const colors=['#6366f1','#10b981','#f59e0b','#ef4444','#06b6d4','#8b5cf6','#ec4899','#14b8a6'];
  let cumulative=0;
  const r=50,cx=60,cy=60,circ=2*Math.PI*r;
  return(<div className="flex gap-6 items-center"><svg width={120} height={120}>{items.map(([cat,val],i)=>{const pct=total?val/total:0;const dash=pct*circ;const offset=circ-(cumulative/total)*circ;cumulative+=val;return(<circle key={cat} cx={cx} cy={cy} r={r} fill="transparent" strokeWidth={16} stroke={colors[i%colors.length]} strokeDasharray={`${dash} ${circ-dash}`} strokeDashoffset={offset} style={{transform:'rotate(-90deg)',transformOrigin:`${cx}px ${cy}px`}}/>);})}<circle cx={cx} cy={cy} r={42} fill="white"/><text x={cx} y={cy-4} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">Total</text><text x={cx} y={cy+10} textAnchor="middle" fontSize={9} fill="#6b7280">₹{(total||0).toLocaleString()}</text></svg><div className="space-y-1.5">{items.slice(0,6).map(([cat,val],i)=><div key={cat} className="flex items-center gap-2 text-xs"><div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{background:colors[i%colors.length]}}/><span className="text-gray-600 truncate max-w-[80px]">{cat}</span><span className="font-semibold ml-auto">₹{val.toLocaleString()}</span></div>)}</div></div>);
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const CenterAccounts=()=>{
  const{user}=useAuth();
  const cid=user?.centerId;
  const[tab,setTab]=useState('analytics');
  const[dash,setDash]=useState(null);
  const[records,setRecords]=useState([]);
  const[feeReport,setFeeReport]=useState([]);
  const[loading,setLoading]=useState(false);
  const[showAdd,setShowAdd]=useState(null); // 'Income' | 'Expense' | null
  const[filterType,setFilterType]=useState('');
  const[filterFrom,setFilterFrom]=useState('');
  const[filterTo,setFilterTo]=useState('');
  const[feeSource,setFeeSource]=useState('');

  const loadDash=()=>centerAdminAPI.getAccountsDashboard(cid).then(r=>setDash(r.data?.data)).catch(()=>toast.error('Failed'));
  const loadRecords=()=>{
    const p={};if(filterType)p.type=filterType;if(filterFrom)p.from=filterFrom;if(filterTo)p.to=filterTo;
    centerAdminAPI.getExpenses(cid,p).then(r=>setRecords(r.data?.data||[])).catch(()=>{});
  };
  const loadFees=()=>{
    const p={};if(feeSource)p.type=feeSource;if(filterFrom)p.from=filterFrom;if(filterTo)p.to=filterTo;
    centerAdminAPI.getFeeCollectionReport(cid,p).then(r=>setFeeReport(r.data?.data||[])).catch(()=>{});
  };

  useEffect(()=>{
    if(!cid)return;
    setLoading(true);
    const p=tab==='analytics'?loadDash():tab==='income'||tab==='expenses'?loadRecords():loadFees();
    Promise.resolve(p).finally(()=>setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[cid,tab,filterType,filterFrom,filterTo,feeSource]);

  const del=async id=>{if(!window.confirm('Delete this record?'))return;try{await centerAdminAPI.deleteExpense(cid,id);toast.success('Deleted');loadRecords();}catch(_e){toast.error('Failed');}};

  const d=dash||{};
  const incomeItems=Object.entries(d.expenseByCategory||{});
  const expenseItems=incomeItems;

  // filter records by tab
  const tabRecords=tab==='income'?records.filter(r=>r.type==='Income'):tab==='expenses'?records.filter(r=>r.type==='Expense'):records;
  const hostelFees=feeReport.filter(r=>r.source==='Hostel');
  const messFees=feeReport.filter(r=>r.source==='Mess');

  return(<div className="space-y-5">
    {showAdd&&<AddModal centerId={cid} type={showAdd} onClose={()=>setShowAdd(null)} onSuccess={()=>{loadRecords();loadDash();}}/>}

    <div className="page-header">
      <div><h1 className="page-title">Accounts</h1><p className="page-subtitle">Income · Expenses · Fee Collections · Analytics</p></div>
      <div className="flex gap-2">
        <button onClick={()=>setShowAdd('Income')} className="btn-secondary"><Plus className="w-4 h-4"/>Add Income</button>
        <button onClick={()=>setShowAdd('Expense')} className="btn-primary" style={{background:'#ef4444'}}><Plus className="w-4 h-4"/>Add Expense</button>
      </div>
    </div>

    <div className="flex gap-2 flex-wrap">{TABS.map(t=><button key={t.k} onClick={()=>setTab(t.k)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab===t.k?'bg-indigo-600 text-white shadow-sm':'bg-white border text-gray-600 hover:bg-gray-50'}`}>{t.l}</button>)}</div>

    {loading&&<div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>}

    {/* ── ANALYTICS ── */}
    {!loading&&tab==='analytics'&&<div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Income" value={fmtCurr(d.totalIncome)} icon={TrendingUp} gradient="bg-emerald-600"/>
        <StatCard title="Total Expense" value={fmtCurr(d.totalExpense)} icon={TrendingDown} gradient="bg-red-500"/>
        <StatCard title="Net Balance" value={fmtCurr(d.netBalance)} icon={IndianRupee} gradient={d.netBalance>=0?'bg-blue-600':'bg-orange-500'} subtitle={d.netBalance>=0?'Surplus':'Deficit'}/>
        <StatCard title="This Month Collection" value={fmtCurr((d.monthlyFeeIncome||0)+(d.monthlyHostelIncome||0)+(d.monthlyMessIncome||0))} icon={CreditCard} gradient="bg-violet-600"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Income Breakdown */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-500"/>Income Breakdown</h3>
          <div className="space-y-3">
            {[['Admission Fees',d.feeIncome,'#6366f1',<CreditCard className="w-4 h-4"/>],['Hostel Fees',d.hostelIncome,'#f59e0b',<Hotel className="w-4 h-4"/>],['Mess Fees',d.messIncome,'#10b981',<UtensilsCrossed className="w-4 h-4"/>],['Other Income',d.otherIncome,'#06b6d4',<IndianRupee className="w-4 h-4"/>]].map(([l,v,c,ic])=><div key={l} className="flex items-center justify-between p-3 rounded-lg border" style={{borderColor:`${c}30`,background:`${c}08`}}><div className="flex items-center gap-2" style={{color:c}}>{ic}<span className="text-sm font-medium text-gray-700">{l}</span></div><span className="font-bold text-sm" style={{color:c}}>{fmtCurr(v)}</span></div>)}
          </div>
        </div>

        {/* 6-month trend chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-indigo-500"/>6-Month Trend</h3>
          <div className="flex items-center gap-4 mb-2"><div className="flex items-center gap-1.5 text-xs text-gray-500"><div className="w-3 h-3 rounded bg-emerald-500"/>Income</div><div className="flex items-center gap-1.5 text-xs text-gray-500"><div className="w-3 h-3 rounded bg-red-500"/>Expense</div></div>
          {d.monthlyStats&&<BarChart data={d.monthlyStats}/>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Expense category pie */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><TrendingDown className="w-4 h-4 text-red-500"/>Expense by Category</h3>
          {Object.keys(d.expenseByCategory||{}).length===0?<p className="text-sm text-gray-400">No expenses recorded</p>:<DonutChart items={Object.entries(d.expenseByCategory||{})} total={d.totalExpense}/>}
        </div>

        {/* Student summary */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Users className="w-4 h-4 text-blue-500"/>Student Summary</h3>
          <div className="space-y-3">
            {[['Total Students',d.totalStudents,'#6366f1'],['Scholarship (Free)',d.scholarshipCount,'#8b5cf6'],['Pending Fees',d.pendingFeeCount,'#ef4444'],['Monthly Expense',fmtCurr(d.monthlyExpense),'#f59e0b']].map(([l,v,c])=><div key={l} className="flex justify-between items-center py-2 border-b last:border-0"><span className="text-sm text-gray-600">{l}</span><span className="font-bold text-sm" style={{color:c}}>{v}</span></div>)}
          </div>
        </div>
      </div>
    </div>}

    {/* ── INCOME / EXPENSES ── */}
    {!loading&&(tab==='income'||tab==='expenses')&&<div className="space-y-4">
      <div className="filter-bar">
        <select value={filterFrom} onChange={e=>setFilterFrom(e.target.value)} className="input w-40"><option value="">From Date</option></select>
        <input type="date" value={filterFrom} onChange={e=>setFilterFrom(e.target.value)} className="input w-40"/>
        <input type="date" value={filterTo} onChange={e=>setFilterTo(e.target.value)} className="input w-40"/>
        <button onClick={loadRecords} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button>
        <div className="ml-auto font-semibold text-sm" style={{color:tab==='income'?'#10b981':'#ef4444'}}>
          Total: {fmtCurr(tabRecords.reduce((s,r)=>s+r.amount,0))}
        </div>
      </div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Date','Category','Description','Amount','Mode','Receipt','Action'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
        {tabRecords.length===0?<tr><td colSpan={7} className="table-cell text-center py-10 text-gray-400"><BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-30"/>No records yet</td></tr>:tabRecords.map(r=><tr key={r._id} className="table-row">
          <td className="table-cell text-xs text-gray-500">{fmtDate(r.date)}</td>
          <td className="table-cell"><span className="badge badge-blue">{r.category}</span></td>
          <td className="table-cell text-gray-600">{r.description||'—'}</td>
          <td className="table-cell font-bold" style={{color:r.type==='Income'?'#10b981':'#ef4444'}}>{fmtCurr(r.amount)}</td>
          <td className="table-cell">{r.paymentMode}</td>
          <td className="table-cell font-mono text-xs">{r.receiptNo}</td>
          <td className="table-cell"><button onClick={()=>del(r._id)} className="p-1 rounded text-red-400 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5"/></button></td>
        </tr>)}
      </tbody></table></div>
    </div>}

    {/* ── FEE COLLECTION ── */}
    {!loading&&tab==='fees'&&<div className="space-y-4">
      <div className="filter-bar">
        <select value={feeSource} onChange={e=>setFeeSource(e.target.value)} className="input w-40"><option value="">All Sources</option><option value="admission">Admission</option><option value="hostel">Hostel</option><option value="mess">Mess</option></select>
        <input type="date" value={filterFrom} onChange={e=>setFilterFrom(e.target.value)} className="input w-40"/>
        <input type="date" value={filterTo} onChange={e=>setFilterTo(e.target.value)} className="input w-40"/>
        <button onClick={loadFees} className="btn-secondary"><RefreshCw className="w-4 h-4"/></button>
        <div className="ml-auto font-semibold text-emerald-600">Total: {fmtCurr(feeReport.reduce((s,r)=>s+r.amount,0))}</div>
      </div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Date','Source','Student','PRN','Scholarship','Amount','Mode','Receipt'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
        {feeReport.length===0?<tr><td colSpan={8} className="table-cell text-center py-10 text-gray-400">No fee collection records</td></tr>:feeReport.map((r,i)=><tr key={i} className="table-row">
          <td className="table-cell text-xs text-gray-500">{fmtDate(r.date)}</td>
          <td className="table-cell"><span className={`badge ${r.source==='Hostel'?'badge-yellow':r.source==='Mess'?'badge-blue':'badge-green'}`}>{r.source}</span></td>
          <td className="table-cell font-medium">{r.studentName||'—'}</td>
          <td className="table-cell font-mono text-xs text-indigo-600">{r.prn||'—'}</td>
          <td className="table-cell"><span className={`badge ${r.scholarshipStatus==='Scholarship'?'badge-blue':'badge-gray'}`}>{r.scholarshipStatus||'Regular'}</span></td>
          <td className="table-cell font-bold text-emerald-600">{fmtCurr(r.amount)}</td>
          <td className="table-cell">{r.mode}</td>
          <td className="table-cell font-mono text-xs">{r.receiptNo||'—'}</td>
        </tr>)}
      </tbody></table></div>
    </div>}

    {/* ── HOSTEL ACCOUNTS ── */}
    {!loading&&tab==='hostel'&&<div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center"><p className="text-2xl font-bold text-amber-600">{fmtCurr(d.hostelIncome)}</p><p className="text-sm text-gray-500 mt-1">Total Hostel Collection</p></div>
        <div className="card text-center"><p className="text-2xl font-bold text-amber-600">{fmtCurr(d.monthlyHostelIncome)}</p><p className="text-sm text-gray-500 mt-1">This Month</p></div>
        <div className="card text-center"><p className="text-2xl font-bold text-red-500">{d.pendingFeeCount||0}</p><p className="text-sm text-gray-500 mt-1">Students Pending</p></div>
      </div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Date','Student','PRN','Amount','Fine','Mode','Receipt'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
        {hostelFees.length===0?<tr><td colSpan={7} className="table-cell text-center py-10 text-gray-400"><Hotel className="w-8 h-8 mx-auto mb-2 opacity-30"/>No hostel fee records</td></tr>:hostelFees.map((r,i)=><tr key={i} className="table-row">
          <td className="table-cell text-xs">{fmtDate(r.date)}</td><td className="table-cell font-medium">{r.studentName}</td><td className="table-cell font-mono text-xs text-amber-600">{r.prn}</td><td className="table-cell font-bold text-emerald-600">{fmtCurr(r.amount)}</td><td className="table-cell text-red-500">₹0</td><td className="table-cell">{r.mode}</td><td className="table-cell font-mono text-xs">{r.receiptNo}</td>
        </tr>)}
      </tbody></table></div>
    </div>}

    {/* ── MESS ACCOUNTS ── */}
    {!loading&&tab==='mess'&&<div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center"><p className="text-2xl font-bold text-cyan-600">{fmtCurr(d.messIncome)}</p><p className="text-sm text-gray-500 mt-1">Total Mess Collection</p></div>
        <div className="card text-center"><p className="text-2xl font-bold text-cyan-600">{fmtCurr(d.monthlyMessIncome)}</p><p className="text-sm text-gray-500 mt-1">This Month</p></div>
        <div className="card text-center"><p className="text-2xl font-bold text-violet-600">{d.scholarshipCount||0}</p><p className="text-sm text-gray-500 mt-1">Free (Scholarship)</p></div>
      </div>
      <div className="table-container"><table className="w-full text-sm"><thead><tr>{['Date','Student','PRN','Mess Type','Amount','Fine','Mode','Month','Receipt'].map(h=><th key={h} className="table-header">{h}</th>)}</tr></thead><tbody>
        {messFees.length===0?<tr><td colSpan={9} className="table-cell text-center py-10 text-gray-400"><UtensilsCrossed className="w-8 h-8 mx-auto mb-2 opacity-30"/>No mess fee records</td></tr>:messFees.map((r,i)=><tr key={i} className="table-row">
          <td className="table-cell text-xs">{fmtDate(r.date)}</td><td className="table-cell font-medium">{r.studentName}</td><td className="table-cell font-mono text-xs text-cyan-600">{r.prn}</td><td className="table-cell">—</td><td className="table-cell font-bold text-emerald-600">{fmtCurr(r.amount)}</td><td className="table-cell text-red-500">₹0</td><td className="table-cell">{r.mode}</td><td className="table-cell">—</td><td className="table-cell font-mono text-xs">{r.receiptNo}</td>
        </tr>)}
      </tbody></table></div>
    </div>}
  </div>);
};
export default CenterAccounts;
