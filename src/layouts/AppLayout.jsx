import {Outlet,useNavigate,useLocation} from 'react-router-dom';import {useEffect,useState} from 'react';import Sidebar from '../components/Sidebar';import Topbar from '../components/Topbar';import {useApp} from '../context/AppContext';
export default function AppLayout(){
 const [open,setOpen]=useState(false);
 const {user,logout:signOut}=useApp();
 const nav=useNavigate();
 const location=useLocation();
 const logout=()=>{signOut();nav('/login',{replace:true})};
 useEffect(()=>{
  if(!open)return;
  const closeOnEscape=e=>{if(e.key==='Escape')setOpen(false)};
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  window.addEventListener('keydown',closeOnEscape);
  return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',closeOnEscape)};
 },[open]);
 return <div className="app-shell">
  <Sidebar open={open} onClose={()=>setOpen(false)} onLogout={logout}/>
  <main className="main-area">
   <Topbar onMenu={()=>setOpen(value=>!value)} menuOpen={open} user={user}/>
   <div className="page-wrap" key={location.pathname}><Outlet/></div>
  </main>
 </div>
}
