import {useState} from 'react';
import {useNavigate,Link,useLocation} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import {ArrowRight,ShieldCheck,Eye,EyeOff} from 'lucide-react';

export default function Auth({mode='login'}){
 const signup=mode==='signup';
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [showPassword,setShowPassword]=useState(false);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const {login,signup:register}=useApp();
 const nav=useNavigate();
 const loc=useLocation();
 const submit=e=>{
  e.preventDefault();setBusy(true);
  Promise.resolve(signup?register(name,email,password):login(email,password)).then(err=>{
   setBusy(false);
   if(err)setError(err);else nav(loc.state?.from||'/',{replace:true});
  }).catch(error=>{
   setBusy(false);
   setError(error instanceof Error ? error.message : 'Authentication failed. Please try again.');
  });
 };
 return <div className="auth-page">
  <div className="auth-decoration">
   <div className="auth-brand"><div className="brand-mark">A</div> AFNAN AHMED</div>
   <div className="auth-promo"><span className="eyebrow">YOUR COMMERCE WORKSPACE</span><h1>Everything your store needs. <em>In one place.</em></h1><p>Manage products, people, orders and operations with one clear view of your business.</p><div className="auth-proof"><ShieldCheck size={18}/> Local account workspace · Session-based sign in</div></div>
   <div className="auth-foot">© 2026 AFNAN AHMED</div>
  </div>
  <div className="auth-panel">
   <div className="auth-form-wrap">
    <div className="auth-mobile-brand"><div className="brand-mark">A</div> AFNAN AHMED</div>
    <span className="eyebrow">WELCOME {signup?'ABOARD':'BACK'}</span>
    <h2>{signup?'Create your account':'Sign in to your account'}</h2>
    <p className="muted">{signup?'Start managing your commerce workspace today.':'Enter your details to access your dashboard.'}</p>
    <form onSubmit={submit} className="auth-form">
     {signup&&<label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required/></label>}
     <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label>
     <label>Password
      <span className="password-field"><input type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></span>
     </label>
     {error&&<div className="form-error" role="alert">{error}</div>}
     <button className="btn btn-primary btn-wide" disabled={busy}>{busy?<><span className="button-spinner"/> Processing...</>:<>{signup?'Create account':'Sign in'} <ArrowRight size={16}/></>}</button>
    </form>
    <div className="auth-switch">{signup?'Already have an account?':'New to AFNAN AHMED?'} <Link to={signup?'/login':'/signup'}>{signup?'Sign in':'Create an account'}</Link></div>
    <div className="demo-hint"><b>Demo note</b><span>Sign up with any email to create a local demo account. Your account and workspace are saved in this browser. This frontend demo is not production authentication.</span></div>
   </div>
  </div>
 </div>
}
