import React,{useState}from'react';
import{Outlet,NavLink,useNavigate}from'react-router-dom';
import{LayoutDashboard,Building2,Users,UserCog,IndianRupee,BarChart3,Bell,Settings,Shield,LogOut,ChevronLeft,Menu,GraduationCap,HeadphonesIcon,Award}from'lucide-react';
import{useAuth}from'../../context/AuthContext';
import toast from'react-hot-toast';

const MENU=[
  {path:'/super/dashboard',l:'Dashboard',I:LayoutDashboard},
  {divider:true,l:'Management'},
  {path:'/super/centers',l:'Center Management',I:Building2},
  {path:'/super/admins',l:'Center Admins',I:UserCog},
  {path:'/super/students',l:'Student Monitor',I:Users},
  {path:'/super/merit',l:'Merit List Management',I:Award},
  {divider:true,l:'Finance'},
  {path:'/super/finance',l:'Financial Overview',I:IndianRupee},
  {path:'/super/reports',l:'Reports & Analytics',I:BarChart3},
  {divider:true,l:'System'},
  {path:'/super/notifications',l:'Notifications',I:Bell},
  {path:'/super/settings',l:'System Settings',I:Settings},
  {path:'/super/support',l:'Support & Tickets',I:HeadphonesIcon},
  {path:'/super/logs',l:'Security & Logs',I:Shield},
];

export default function SuperAdminLayout(){
  const[open,setOpen]=useState(true);
  const{user,logout}=useAuth();
  const nav=useNavigate();
  const doLogout=()=>{logout();toast.success('Logged out');nav('/admin-login');};
  return(
    <div className="flex h-screen overflow-hidden" style={{background:'#f0f2f5'}}>
      <aside style={{background:'linear-gradient(180deg,#0f172a 0%,#1e293b 100%)'}} className={`${open?'w-60':'w-16'} flex-shrink-0 flex flex-col h-full transition-all duration-300 z-30`}>
        <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">
          {open&&<div className="flex items-center gap-2.5"><div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:'#6366f1'}}><GraduationCap className="w-5 h-5 text-white"/></div><div><p className="text-white font-bold text-sm leading-none">Super Admin</p><p className="text-indigo-300 text-xs opacity-70">{user?.name||'Admin'}</p></div></div>}
          {!open&&<div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto" style={{background:'#6366f1'}}><GraduationCap className="w-5 h-5 text-white"/></div>}
          {open&&<button onClick={()=>setOpen(false)} className="p-1.5 rounded-md text-white/40 hover:text-white hover:bg-white/10"><ChevronLeft className="w-4 h-4"/></button>}
        </div>
        {!open&&<button onClick={()=>setOpen(true)} className="mt-3 mx-auto p-2 rounded-md text-white/40 hover:text-white hover:bg-white/10"><Menu className="w-5 h-5"/></button>}
        <nav className="flex-1 px-2 py-3 overflow-y-auto space-y-0.5">
          {MENU.map((item,i)=>{
            if(item.divider)return open?<div key={i} className="px-3 pt-5 pb-1"><p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">{item.l}</p></div>:<div key={i} className="my-2 border-t border-white/10"/>;
            const Ic=item.I;
            return(<NavLink key={item.path} to={item.path} title={!open?item.l:undefined} className={({isActive})=>`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${isActive?'bg-indigo-600 text-white':'text-slate-300 hover:bg-white/10 hover:text-white'}`}><Ic className="w-5 h-5 flex-shrink-0"/>{open&&<span className="truncate">{item.l}</span>}</NavLink>);
          })}
        </nav>
        <div className="border-t border-white/10 p-2">
          <button onClick={doLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-slate-300 hover:bg-white/10 hover:text-white w-full"><LogOut className="w-5 h-5"/>{open&&<span>Logout</span>}</button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="h-14 flex items-center justify-between px-6 border-b bg-white shadow-sm">
          <div className="flex items-center gap-3"><span className="font-semibold text-gray-700 text-sm">Raisina ERP</span><span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background:'#e0e7ff',color:'#3730a3'}}>Super Admin</span></div>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{background:'#6366f1'}}>{(user?.name||'S').charAt(0)}</div>
        </header>
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6"><Outlet/></main>
      </div>
    </div>
  );
}
