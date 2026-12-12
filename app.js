
// ===== CONFIG: paste your Supabase values (the anon key is safe to expose; RLS protects the data) =====
const SUPABASE_URL='https://klwujjandczvnwdqremt.supabase.co', SUPABASE_ANON_KEY='sb_publishable_OisoR7w3aW9_wqYNrjzbSw_yQgDhNa1';

const urlErr=new URLSearchParams(location.hash.slice(1)+'&'+location.search.slice(1)).get('error_description');   // login error sent back by Google/Supabase
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=n=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(n);
const fdate=s=>new Date(s).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
const strong=p=>p.length>=10&&/[a-z]/i.test(p)&&/\d/.test(p);
const initials=n=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const CAPY=z=>`<svg class="capy" viewBox="0 0 64 64" width="${z}" height="${z}" aria-hidden="true"><ellipse cx="14" cy="24" rx="5" ry="6" fill="#a37748"/><ellipse cx="50" cy="24" rx="5" ry="6" fill="#a37748"/><ellipse cx="32" cy="38" rx="24" ry="19" fill="#b98b62"/><ellipse cx="32" cy="47" rx="14" ry="9.5" fill="#d9b88e"/><ellipse cx="32" cy="41.5" rx="4.5" ry="3" fill="#5a3d27"/><circle cx="21" cy="34" r="2.7" fill="#3b2a1e"/><circle cx="43" cy="34" r="2.7" fill="#3b2a1e"/><circle cx="20.2" cy="33.1" r=".9" fill="#fff"/><circle cx="42.2" cy="33.1" r=".9" fill="#fff"/><ellipse cx="17" cy="43" rx="3.4" ry="2.2" fill="#f2c6b4" opacity=".75"/><ellipse cx="47" cy="43" rx="3.4" ry="2.2" fill="#f2c6b4" opacity=".75"/><circle cx="32" cy="16" r="8.5" fill="#f4c542"/><path d="M32 8c1-3.5 4.5-5 7-3.5-1 3.5-3.5 5-7 3.5z" fill="#6f9a5b"/></svg>`;
const hue=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%5;
const S={user:null,debtors:[],tx:[],filter:'all',q:'',open:null,view:'in',step:1,mode:'email',reset:false,cool:0,target:null};
let tt;const toast=(m,ms=3200)=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)};
addEventListener('error',e=>toast('Error: '+e.message,10000));   // show any hidden JS error on screen
addEventListener('unhandledrejection',e=>toast('Error: '+(e.reason&&e.reason.message||e.reason),10000));
const pw=(n,ac)=>`<div class="pw"><input name="${n}" type="password" required minlength="10" maxlength="72" autocomplete="${ac}"><button type="button" class="eye" data-act="eye">Show</button></div>`;
const balances=()=>{const B={};S.tx.forEach(t=>B[t.debtor_id]=(B[t.debtor_id]||0)+(t.type==='utang'?+t.amount:-t.amount));return B};

// ===== EXTRAS =====
const I=n=>`<i data-lucide="${n}"></i>`;
new MutationObserver(()=>{if(window.lucide&&document.querySelector('i[data-lucide]'))lucide.createIcons()}).observe(document.body,{childList:true,subtree:true});
const iso=d=>d.toLocaleDateString('en-CA');
const SORT={balance:B=>(a,b)=>(B[b.id]||0)-(B[a.id]||0),name:()=>(a,b)=>a.name.localeCompare(b.name),recent:()=>{const L={};S.tx.forEach(t=>{if(!(L[t.debtor_id]>t.created_at))L[t.debtor_id]=t.created_at});return(a,b)=>(L[b.id]||'').localeCompare(L[a.id]||'')}};
function dueSoon(B){
  const a=iso(new Date()),z=iso(new Date(Date.now()+7*864e5));
  const L=S.tx.filter(t=>t.type==='utang'&&t.due_date>=a&&t.due_date<=z&&B[t.debtor_id]>0.005).sort((x,y)=>x.due_date.localeCompare(y.due_date)).slice(0,4);
  return L.length?`<h3>Due in the next 7 days</h3><div class="list two">${L.map(t=>{const p=S.debtors.find(x=>x.id===t.debtor_id);return p?`<button class="row card" data-act="open" data-id="${esc(p.id)}">${I('calendar-clock')}<span class="grow"><b>${esc(p.name)}</b><small>Due ${fdate(t.due_date)}</small></span><span class="amt">${peso(Math.min(t.amount,B[p.id]))}</span></button>`:''}).join('')}</div><br>`:'';
}
function dueChips(){
  const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate();
  return `<div class="chips">${[['In 1 week',new Date(y,m,d+7)],['Next 15th',new Date(y,d<15?m:m+1,15)],['End of month',new Date(y,m+1,0)]].map(([l,v])=>`<button type="button" data-act="due" data-v="${iso(v)}">${l}</button>`).join('')}</div>`;
}
function progress(T,b){
  const U=T.filter(t=>t.type==='utang').reduce((a,t)=>a+ +t.amount,0);if(!U)return '';
  const P=Math.max(0,Math.min(100,Math.floor((U-Math.max(b,0))/U*100)));
  return `<div class="prog"><i style="width:${P}%"></i></div><small>${P}% paid of ${peso(U)}</small>`;
}
function contact(x,b){
  if(!x.phone)return '';const n=x.phone.replace(/[^\d+]/g,'');
  return `<a class="btn" href="tel:${n}">${I('phone')}Call</a>`+(b>0.005?`<a class="btn" href="sms:${n}?body=${encodeURIComponent(rmsg(x,b))}">${I('message-square')}Text reminder</a>`:'');
}
const PF=x=>[['name','Name',80],['phone','Phone (optional)',20],['notes','Notes (optional)',300]].map(([k,l,n])=>`<label>${l}</label><input name="${k}" maxlength="${n}" value="${esc(x[k])}"${k==='name'?' required':''}>`).join('');
const ask=(t,m,fn,ok='Delete')=>dialog(t,`<p class="mute">${m}</p>`,fn,ok);

const idleMin=()=>{try{const v=localStorage.idle;return v===undefined?15:+v}catch{return 15}};
const tpl=()=>{let v;try{v=localStorage.tpl}catch{}return v||'Hi {name}, friendly reminder po na may balance ka pa na {amount}. Salamat! 🙏'};
const rmsg=(x,b)=>tpl().split('{name}').join(x.name).split('{amount}').join(peso(b));
function overdue(d){   // payments are applied to the oldest utang first
  const P={},O=new Set();S.tx.forEach(t=>{if(t.type==='payment')P[t.debtor_id]=(P[t.debtor_id]||0)+ +t.amount});
  S.tx.filter(t=>t.type==='utang').sort((a,b)=>a.created_at.localeCompare(b.created_at)).forEach(t=>{const p=Math.min(P[t.debtor_id]||0,t.amount);P[t.debtor_id]=(P[t.debtor_id]||0)-p;if(t.amount-p>0.005&&t.due_date&&t.due_date<d)O.add(t.debtor_id)});
  return O;
}
function chart(){
  const n=new Date(),M=[];for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1);M.push({k:iso(d).slice(0,7),l:d.toLocaleDateString('en',{month:'short'}),u:0,p:0})}
  S.tx.forEach(t=>{const m=M.find(x=>x.k===iso(new Date(t.created_at)).slice(0,7));if(m)m[t.type==='utang'?'u':'p']+= +t.amount});
  const mx=Math.max(1,...M.map(m=>Math.max(m.u,m.p)));
  return `<h3>Last 6 months</h3><div class="card chart">${M.map(m=>`<div><span class="bars"><i class="u" style="height:${m.u/mx*100}%" title="Lent ${peso(m.u)}"></i><i class="p" style="height:${m.p/mx*100}%" title="Collected ${peso(m.p)}"></i></span><small>${m.l}</small></div>`).join('')}</div><small class="legend"><i class="u"></i>Lent<i class="p"></i>Collected</small>`;
}
async function account(){
  const u=S.user,um=u.user_metadata||{},em=u.app_metadata?.provider==='email';
  const sq=em?(await sb.rpc('my_security_question')).data||'':'';
  dialog('Account',`<label>Display name</label><input name="name" maxlength="60" value="${esc(um.name||um.full_name||'')}">
  ${em?`<label>Email</label><input name="email" type="email" maxlength="120" value="${esc(u.email)}"><label>New password (optional)</label><input name="password" type="password" minlength="10" maxlength="72" autocomplete="new-password"><label>Security question</label><input name="sq" maxlength="120" placeholder="Write your own question" value="${esc(sq)}"><label>Answer</label><input name="sa" maxlength="100" autocomplete="off" placeholder="Fill in to set or change"><small>Treat the answer like a password.</small><label>Current password (to confirm changes)</label><input name="cur" type="password" autocomplete="current-password">`:`<small style="margin-top:10px">Signed in with ${esc(u.app_metadata?.provider||'Google')} · ${esc(u.email||'')}</small>`}
  <label>Auto sign-out when idle</label><select name="idle">${[[5,'5 minutes'],[15,'15 minutes'],[30,'30 minutes'],[60,'1 hour'],[0,'Never']].map(([v,l])=>`<option value="${v}" ${idleMin()===v?'selected':''}>${l}</option>`).join('')}</select>
  <label>Reminder message</label><textarea name="tpl" rows="3" maxlength="300">${esc(tpl())}</textarea><small>Use {name} and {amount}. Saved on this device.</small>
  <div class="chips"><button type="button" data-act="csv">Export CSV</button><button type="button" data-act="sall">Sign out everywhere</button><button type="button" data-act="wipe" style="color:var(--red)">Delete all data</button></div>`,async f=>{
    const up={data:{name:f.get('name').trim()}};
    if(em){const e=f.get('email').trim(),p=f.get('password');
      if(p&&!strong(p)){toast('Use 10+ characters with letters and numbers');return false}
      if(p)up.password=p;if(e&&e!==u.email)up.email=e}
    const q=(f.get('sq')||'').trim(),a=(f.get('sa')||'').trim();
    if(em&&(up.password||up.email||q||a)){
      if((q||a)&&!(q&&a)){toast('Enter both the question and the answer');return false}
      if((await sb.auth.signInWithPassword({email:u.email,password:f.get('cur')||''})).error){toast('Current password is wrong');return false}
      if(q&&a&&(await sb.rpc('set_security_question',{p_question:q,p_answer:a})).error){toast('Could not save. Run security-setup.sql in Supabase first.',6000);return false}
    }
    const {data,error}=await sb.auth.updateUser(up);if(error){toast(error.message);return false}
    S.user=data.user;try{localStorage.idle=f.get('idle');localStorage.tpl=f.get('tpl').trim()}catch{}
    bump();render();toast(up.email?'Check your new email to confirm the change':'Saved');
  });
}

// ===== AUTH SCREENS =====
function renderAuth(){
  const v=S.view;
  app.innerHTML=`<div class="auth"><div class="box"><div class="mascot">${CAPY(92)}</div><div class="logo">Utang Book</div><p class="mute">Chill with your utang 🌿 private, calm &amp; organized.</p>
  ${v==='forgot'?forgotHTML():`<div class="tabs"><button data-act="view" data-v="in" class="${v==='in'?'on':''}">Sign in</button><button data-act="view" data-v="up" class="${v==='up'?'on':''}">Create account</button></div>
  <form id="fa">${v==='up'?'<label>Name</label><input name="name" required maxlength="60" autocomplete="name">':''}
  <label>Email</label><input name="email" type="email" required maxlength="120" autocomplete="email">
  <label>Password</label>${pw('password',v==='up'?'new-password':'current-password')}
  ${v==='in'?'<button type="button" class="link" data-act="forgot">Forgot password?</button>':'<small>10+ characters with letters and numbers.</small>'}
  <button class="btn pri">${v==='in'?'Sign in':'Create account'}</button></form>
  <div class="or">or</div><button class="btn" data-act="google"><b style="color:#4285f4">G</b>&nbsp; Continue with Google</button>`}</div></div>`;
}
function forgotHTML(){
  const s=S.step;
  if(s===1)return `<h2 style="margin-top:20px">Reset password</h2><p class="mute">Enter your email and we'll send you a reset link.</p>
  <form id="fs"><label>Email address</label><input name="email" type="email" required maxlength="120" autocomplete="email" value="${esc(S.target?.email||'')}"><button class="btn pri">Send reset link</button></form>
  <button class="link" data-act="view" data-v="in">← Back to sign in</button><br><button class="link" data-act="sq">Can't open your email? Use your security question</button>`;
  if(s===4)return `<h2 style="margin-top:20px">Security question</h2><p class="mute">${esc(S.sqq)}</p><form id="fq"><label>Your answer</label><input name="answer" required maxlength="100" autocomplete="off"><label>New password</label>${pw('password','new-password')}<label>Confirm password</label>${pw('confirm','new-password')}<button class="btn pri">Reset password</button></form><small>No security question set? Use the email link instead.</small><br><button class="link" data-act="forgot">← Back</button>`;
  if(s===2)return `<h2 style="margin-top:20px">Check your email</h2><p class="mute">If <b>${esc(S.target.email)}</b> has an account, we sent a link to reset your password. Open it on this device. Check your spam folder too.</p>
  <form id="fv"><label>Got a code in the email? Enter it here</label><input name="code" required inputmode="numeric" pattern="\\d{6,10}" maxlength="10" autocomplete="one-time-code"><button class="btn">Verify code</button></form>
  <button class="link" data-act="resend" ${S.cool?'disabled':''}>${S.cool?`Resend in ${S.cool}s`:'Resend email'}</button><br><button class="link" data-act="view" data-v="in">← Back to sign in</button>`;
  return `<h2 style="margin-top:20px">Set a new password</h2><form id="fp"><label>New password</label>${pw('password','new-password')}<label>Confirm password</label>${pw('confirm','new-password')}<button class="btn pri">Update password</button></form>`;
}
function startCool(){clearInterval(startCool.i);S.cool=60;const i=startCool.i=setInterval(()=>{S.cool--;const b=$('[data-act=resend]');if(b){b.disabled=S.cool>0;b.textContent=S.cool>0?`Resend in ${S.cool}s`:'Resend code'}if(S.cool<=0)clearInterval(i)},1000)}
async function send(target){
  const {error}=await sb.auth.resetPasswordForEmail(target.email,{redirectTo:location.origin});
  if(error)return toast(error.status===429?'Too many requests. Please wait a few minutes.':'Could not send the email. Please try again later.');
  S.target=target;S.step=2;renderAuth();startCool();toast('If that account exists, a reset link is on its way');   // same message either way: no account enumeration
}
const forms={
  async fa(f){
    const email=f.get('email').trim(),password=f.get('password');
    if(S.view==='up'){
      if(!strong(password))return toast('Use 10+ characters with letters and numbers');
      const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin,data:{name:f.get('name').trim()}}});
      if(error)return toast(error.message);
      if(!data.session)toast('Check your email to confirm your account');
    }else{
      const lk=(()=>{try{return JSON.parse(localStorage.lk||'{}')}catch{return{}}})(),w=lk.until-Date.now();
      if(w>0)return toast(`Too many attempts. Try again in ${Math.ceil(w/60000)} min.`);
      const {error}=await sb.auth.signInWithPassword({email,password});
      try{if(error){lk.n=(lk.n||0)+1;if(lk.n>=5)lk.until=Date.now()+Math.min(30,2**(lk.n-5)*2)*60000;localStorage.lk=JSON.stringify(lk)}else localStorage.removeItem('lk')}catch{}
      if(error)toast('Invalid email or password');
    }
  },
  async fq(f){
    const p=f.get('password');
    if(p!==f.get('confirm'))return toast('Passwords do not match');
    if(!strong(p))return toast('Use 10+ characters with letters and numbers');
    const {data,error}=await sb.rpc('reset_with_security_answer',{p_email:S.target.email,p_answer:f.get('answer'),p_new_password:p});
    if(error)return toast('Could not reset. Try the email link instead.');
    if(!data)return toast('Wrong answer, or too many tries. Try again later.');
    const {error:e2}=await sb.auth.signInWithPassword({email:S.target.email,password:p});
    if(e2){S.view='in';S.step=1;renderAuth();return toast('Password changed. Please sign in.')}
    toast('Password updated');
  },
  fs:f=>send({email:f.get('email').trim()}),
  async fv(f){
    S.reset=true;   // keep the app locked on the reset screen until a new password is set
    const t=S.target,token=f.get('code').trim();
    const {error}=await sb.auth.verifyOtp({email:t.email,token,type:'recovery'});
    if(error){S.reset=false;return toast('Invalid or expired code')}
    S.step=3;renderAuth();
  },
  async fp(f){
    const p=f.get('password');
    if(p!==f.get('confirm'))return toast('Passwords do not match');
    if(!strong(p))return toast('Use 10+ characters with letters and numbers');
    const {error}=await sb.auth.updateUser({password:p});
    if(error){
      if(/session/i.test(error.message)){S.reset=false;S.step=1;renderAuth();return toast('This reset link has expired. Please request a new one.')}
      return toast(error.message);
    }
    S.reset=false;S.step=1;S.view='in';toast('Password updated');
    const {data}=await sb.auth.getSession();data.session?enter(data.session.user):leave();
  }
};

// ===== APP SCREENS =====
function render(){
  if(S.reset||!S.user)return;
  const d=new Date().toLocaleDateString('en-CA'),B=balances();
  const od=overdue(d);
  const owed=Object.values(B).reduce((a,b)=>a+Math.max(b,0),0);
  const mo=S.tx.filter(t=>t.type==='payment'&&new Date(t.created_at).toLocaleDateString('en-CA').slice(0,7)===d.slice(0,7)).reduce((a,t)=>a+ +t.amount,0);
  const um=S.user.user_metadata||{},nm=um.name||um.full_name||(S.user.email||S.user.phone||'friend').split('@')[0];
  app.innerHTML=`<header class="top"><div class="logo">${CAPY(34)}Utang Book</div><div>${[['hide','eye-off','Hide amounts'],['theme','sun-moon','Theme'],['acct','settings','Account'],['out','log-out','Sign out']].map(([k,i,l])=>`<button class="ic" data-act="${k}" title="${l}" aria-label="${l}">${I(i)}</button>`).join('')}</div></header>
  <main class="wrap">${S.open?detail(S.open,B,od):home(nm,B,od,owed,mo)}</main>`;
}
function home(nm,B,od,owed,mo){
  const q=S.q.toLowerCase(),has=x=>B[x.id]>0.005;
  const L=S.debtors.filter(x=>(x.name+' '+(x.phone||'')+' '+(x.notes||'')).toLowerCase().includes(q)&&({all:1,owing:has(x),overdue:od.has(x.id),settled:!has(x)})[S.filter]).sort(SORT[S.sort||'balance'](B));
  return `<div class="greet"><div><h1>Hi, ${esc(nm)} 🌿</h1><p class="mute">Take it easy — here's your utang today.</p></div>${CAPY(76)}</div>
  <section class="stats"><div class="card big"><span class="mute">${I('wallet')}Total to collect</span><div class="num">${peso(owed)}</div></div>
  <div class="card"><span class="mute">${I('sprout')}Collected this month</span><div class="num sm g">${peso(mo)}</div></div>
  <div class="card"><span class="mute">${I('alarm-clock')}Overdue</span><div class="num sm r">${od.size}</div></div></section>
  ${dueSoon(B)}<div class="bar"><input id="q" placeholder="Search name, phone or notes…" value="${esc(S.q)}" maxlength="80"><button class="btn pri" data-act="newd">${I('user-plus')}Add person</button></div>
  <div class="chips">${['all','owing','overdue','settled'].map(f=>`<button data-act="filter" data-f="${f}" class="${S.filter===f?'on':''}">${f}</button>`).join('')}<select id="sort" aria-label="Sort by">${[['balance','Highest balance'],['name','Name A–Z'],['recent','Recent activity']].map(([v,l])=>`<option value="${v}" ${S.sort===v?'selected':''}>${l}</option>`).join('')}</select></div>
  <div class="list two">${L.map(x=>`<button class="row card" data-act="open" data-id="${esc(x.id)}"><span class="av c${hue(x.name)}">${esc(initials(x.name))}</span><span class="grow"><b>${esc(x.name)}</b><small>${od.has(x.id)?'<i class="tag">Overdue</i>':esc(x.phone||'—')}</small></span><span class="amt ${has(x)?'r':'g'}">${peso(Math.max(B[x.id]||0,0))}</span></button>`).join('')||`<div class="empty">${CAPY(92)}<p>Nobody here yet.<br>Add your first borrower to start your book 🍊</p></div>`}</div>${S.tx.length?chart():''}`;
}
function detail(id,B,od){
  const x=S.debtors.find(y=>y.id===id);if(!x){S.open=null;return ''}
  const b=B[id]||0,T=S.tx.filter(t=>t.debtor_id===id).sort((a,c)=>c.created_at.localeCompare(a.created_at));
  return `<button class="link" data-act="back">← Back</button><div class="card hero"><span class="av c${hue(x.name)}">${esc(initials(x.name))}</span><h1>${esc(x.name)}</h1><p class="mute">${esc([x.phone,x.notes].filter(Boolean).join(' · '))}</p>
  <div class="num">${peso(Math.max(b,0))}</div><span class="mute">${b>0.005?(od.has(id)?'Overdue balance':'Outstanding balance'):'All settled 🎉'}</span>${progress(T,b)}
  <div class="acts2"><button class="btn pri" data-act="utang">${I('receipt')}Add utang</button><button class="btn" data-act="pay" ${b>0.005?'':'disabled'}>${I('hand-coins')}Record payment</button><button class="btn" data-act="remind">${I('copy')}Copy reminder</button><button class="btn danger" data-act="deld">${I('trash-2')}Delete</button><button class="btn" data-act="edit">${I('pencil')}Edit</button>${b>0.005?`<button class="btn" data-act="settle">${I('check-check')}Mark paid</button>`:''}<button class="btn" data-act="stmt">${I('share-2')}Statement</button>${contact(x,b)}</div></div>
  <h3>History</h3><div class="list">${T.map(t=>`<div class="row card"><span class="grow"><b>${t.type==='utang'?'Utang':'Payment'}</b><small>${fdate(t.created_at)}${t.due_date?' · due '+esc(t.due_date):''}${t.note?' · '+esc(t.note):''}</small></span><span class="amt ${t.type==='utang'?'r':'g'}">${t.type==='utang'?'+':'−'}${peso(t.amount)}</span><button class="ic" data-act="edt" data-id="${esc(t.id)}" title="Edit" aria-label="Edit">${I('pencil')}</button><button class="ic" data-act="delt" data-id="${esc(t.id)}" title="Delete" aria-label="Delete">${I('x')}</button></div>`).join('')||`<div class="empty">${CAPY(72)}<p>No transactions yet.</p></div>`}</div>`;
}
function dialog(title,body,onsubmit,ok='Save'){
  const d=$('#dlg');
  d.innerHTML=`<form><h2>${title}</h2>${body}<div class="row"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn pri">${ok}</button></div></form>`;
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(await onsubmit(new FormData(e.target))!==false)d.close()};
  d.showModal();
}
function txDialog(type){
  const max=type==='payment'?Math.round((balances()[S.open]||0)*100)/100:'';
  dialog(type==='utang'?'Add utang':'Record payment',`<label>Amount (₱)</label><input name="amount" type="number" step="0.01" min="0.01" ${max?`max="${max}"`:''} required><div class="chips">${[20,50,100,500].map(v=>`<button type="button" data-act="amt" data-v="${v}">+${v}</button>`).join('')}${max?`<button type="button" data-act="amt" data-v="${max}" data-set="1">Full balance</button>`:''}</div><label>Note</label><input name="note" maxlength="200" placeholder="e.g. rice, load, cigarettes"><label>Date</label><input name="date" type="date" value="${iso(new Date())}" max="${iso(new Date())}">${type==='utang'?'<label>Due date (optional)</label><input name="due" type="date">'+dueChips():''}`,async f=>{
    const amount=Math.round(parseFloat(f.get('amount'))*100)/100;
    if(!(amount>0)||(max&&amount>max))return false;
    const {error}=await sb.from('transactions').insert({debtor_id:S.open,type,amount,note:f.get('note').trim()||null,due_date:f.get('due')||null,...(f.get('date')&&f.get('date')!==iso(new Date())?{created_at:new Date(f.get('date')+'T12:00:00').toISOString()}:{})});
    if(error){toast('Could not save');return false}
    await reload();
  });
}
const reload=async()=>{
  const [a,b]=await Promise.all([sb.from('debtors').select('*'),sb.from('transactions').select('*')]);
  if(a.error||b.error){console.error(a.error||b.error);toast('Could not load data. Did you run supabase_setup.sql?');render();return}
  S.debtors=a.data;S.tx=b.data;render();
};
const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};   // blocks CSV formula injection
function exportCSV(){
  const N=Object.fromEntries(S.debtors.map(x=>[x.id,x]));
  const rows=[['Name','Phone','Type','Amount','Note','Due date','Date'],...S.tx.map(t=>[N[t.debtor_id]?.name,N[t.debtor_id]?.phone,t.type,t.amount,t.note,t.due_date,t.created_at.slice(0,10)])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv'}));
  a.download='utang-book.csv';a.click();URL.revokeObjectURL(a.href);
}

// ===== EVENTS =====
document.addEventListener('submit',e=>{e.preventDefault();forms[e.target.id]?.(new FormData(e.target))});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;render();const q=$('#q');q.focus();q.setSelectionRange(99,99)}});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,D=b.dataset;
  if(a==='eye'){const i=b.previousElementSibling,s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'Hide':'Show'}
  else if(a==='view'){S.view=D.v;S.step=1;renderAuth()}
  else if(a==='forgot'){S.view='forgot';S.step=1;renderAuth()}
  else if(a==='mode'){S.mode=D.m;renderAuth()}
  else if(a==='resend'){send(S.target)}
  else if(a==='sq'){const em=($('[name=email]')?.value||S.target?.email||'').trim();if(!em)return toast('Enter your email first');
    const {data,error}=await sb.rpc('get_security_question',{p_email:em});if(error)return toast('Security question is not set up yet');
    S.target={email:em};S.sqq=data;S.step=4;renderAuth()}
  else if(a==='google'){const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin,queryParams:{prompt:'select_account'}}});if(error)toast(error.message)}
  else if(a==='close')$('#dlg').close();
  else if(a==='theme'){const t=document.documentElement.dataset.t==='dark'?'light':'dark';document.documentElement.dataset.t=t;try{localStorage.theme=t}catch{}}
  else if(a==='csv')exportCSV();
  else if(a==='out')sb.auth.signOut();
  else if(a==='filter'){S.filter=D.f;render()}
  else if(a==='open'){S.open=D.id;render();scrollTo(0,0)}
  else if(a==='back'){S.open=null;render()}
  else if(a==='newd')dialog('Add person','<label>Name</label><input name="name" required maxlength="80"><label>Phone (optional)</label><input name="phone" type="tel" maxlength="20"><label>Notes (optional)</label><input name="notes" maxlength="300">',async f=>{
    const {error}=await sb.from('debtors').insert({name:f.get('name').trim(),phone:f.get('phone').trim()||null,notes:f.get('notes').trim()||null});
    if(error){toast('Could not save');return false}await reload();
  });
  else if(a==='hide'){const h=document.documentElement.toggleAttribute('data-hide');try{localStorage.hide=h?1:''}catch{}}
  else if(a==='amt'){const i=$('#dlg [name=amount]');i.value=D.set?D.v:Math.round(((+i.value||0)+ +D.v)*100)/100;if(i.max&&+i.value>+i.max)i.value=i.max}
  else if(a==='due')$('#dlg [name=due]').value=D.v;
  else if(a==='edit'){const x=S.debtors.find(y=>y.id===S.open);dialog('Edit person',PF(x),async f=>{
    const v=k=>f.get(k).trim()||null;
    if(!v('name'))return false;
    const {data,error}=await sb.from('debtors').update({name:v('name'),phone:v('phone'),notes:v('notes')}).eq('id',x.id).select();
    if(error||!data.length){toast('Your database rules blocked this edit',8000);return false}
    await reload();
  })}
  else if(a==='acct')account();
  else if(a==='sall'){await sb.auth.signOut({scope:'global'});$('#dlg').close()}
  else if(a==='wipe'){$('#dlg').close();dialog('Delete all data?','<p class="mute">Every person and record will be erased. Type DELETE to confirm.</p><input name="c" autocomplete="off">',async f=>{
    if(f.get('c').trim()!=='DELETE'){toast('Type DELETE to confirm');return false}
    const e1=(await sb.from('transactions').delete().not('id','is',null)).error,e2=(await sb.from('debtors').delete().not('id','is',null)).error;
    if(e1||e2){toast('Could not delete');return false}
    S.open=null;await reload();toast('All data deleted');
  },'Delete everything')}
  else if(a==='settle'){const b=Math.round((balances()[S.open]||0)*100)/100;
    ask('Mark as fully paid?',`This records a ${peso(b)} payment.`,async()=>{const {error}=await sb.from('transactions').insert({debtor_id:S.open,type:'payment',amount:b,note:'Fully paid'});if(error)return toast('Could not save');await reload();toast('All settled 🎉')},'Mark paid')}
  else if(a==='stmt'){const x=S.debtors.find(y=>y.id===S.open),b=balances()[x.id]||0,T=S.tx.filter(t=>t.debtor_id===x.id).sort((p,q)=>p.created_at.localeCompare(q.created_at));
    const txt=`Utang statement for ${x.name}\n`+T.map(t=>`${fdate(t.created_at)}  ${t.type==='utang'?'+':'-'}${peso(t.amount)}${t.note?'  '+t.note:''}`).join('\n')+`\nBalance: ${peso(Math.max(b,0))}`;
    if(navigator.share)try{await navigator.share({text:txt});return}catch(err){if(err.name==='AbortError')return}
    try{await navigator.clipboard.writeText(txt);toast('Statement copied')}catch{toast('Could not copy')}}
  else if(a==='edt'){const t=S.tx.find(y=>y.id===D.id);dialog('Edit record',`<label>Amount (₱)</label><input name="amount" type="number" step="0.01" min="0.01" required value="${esc(t.amount)}"><label>Note</label><input name="note" maxlength="200" value="${esc(t.note)}">${t.type==='utang'?`<label>Due date</label><input name="due" type="date" value="${esc(t.due_date)}">`:''}`,async f=>{
    const amount=Math.round(parseFloat(f.get('amount'))*100)/100;if(!(amount>0))return false;
    const {data,error}=await sb.from('transactions').update({amount,note:f.get('note').trim()||null,...(t.type==='utang'?{due_date:f.get('due')||null}:{})}).eq('id',t.id).select();
    if(error||!data.length){toast('Your database rules blocked this edit',8000);return false}
    await reload();
  })}
  else if(a==='utang')txDialog('utang');
  else if(a==='pay')txDialog('payment');
  else if(a==='remind'){const x=S.debtors.find(y=>y.id===S.open);
    try{await navigator.clipboard.writeText(rmsg(x,balances()[x.id]||0));toast('Reminder copied')}catch{toast('Could not copy')}}
  else if(a==='deld'){ask('Delete this person?','All their records will be deleted too. This cannot be undone.',async()=>{const {error}=await sb.from('debtors').delete().eq('id',S.open);if(error)return toast('Could not delete');S.open=null;await reload()})}
  else if(a==='delt'){ask('Delete this record?','This cannot be undone.',async()=>{const {error}=await sb.from('transactions').delete().eq('id',D.id);if(error)return toast('Could not delete');await reload()})}
});
document.addEventListener('change',e=>{if(e.target.id==='sort'){S.sort=e.target.value;render()}});
try{if(localStorage.hide)document.documentElement.setAttribute('data-hide','')}catch{}

// ===== SESSION =====
async function enter(user){S.user=user;bump();if(S.busy)return;S.busy=1;try{await reload()}catch(e){console.error(e);toast('Something went wrong. Please refresh the page.')}finally{S.busy=0}}
function leave(){S.user=null;S.debtors=[];S.tx=[];S.open=null;S.view='in';S.step=1;renderAuth();if(urlErr&&!leave.shown){leave.shown=1;toast(urlErr,12000);history.replaceState(null,'',location.pathname)}}
let idle;const bump=()=>{clearTimeout(idle);if(S.user&&idleMin())idle=setTimeout(()=>{sb.auth.signOut();toast('Signed out after '+idleMin()+' minutes of inactivity')},idleMin()*60e3)};   // auto-logout
['click','keydown','touchstart'].forEach(ev=>addEventListener(ev,bump,{passive:true}));
document.documentElement.dataset.t=(()=>{try{return localStorage.theme}catch{}})()||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const recover=()=>{S.reset=true;S.user=null;S.view='forgot';S.step=3;renderAuth()};   // reset link opened: show "set a new password"
if(new URLSearchParams(location.hash.slice(1)).get('type')==='recovery')recover();   // don't touch the URL here: supabase-js still has to read the token from it
sb.auth.onAuthStateChange((ev,ses)=>{
  if(ev==='PASSWORD_RECOVERY'){recover();history.replaceState(null,'',location.pathname);return}
  if(S.reset)return;
  if(ses&&S.user&&ses.user.id===S.user.id){S.user=ses.user;return}   // same user (tab refocus, token refresh): don't reload
  setTimeout(()=>ses?enter(ses.user):leave(),0);
});
setTimeout(async()=>{   // safety net: never get stuck on "Loading…"
  if(S.user||$('.auth'))return;
  const {data}=await sb.auth.getSession();
  data.session?enter(data.session.user):leave();
},3500);
