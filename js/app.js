
const $=s=>document.querySelector(s);let me,mode;
const el=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
async function call(path,body){const r=await fetch('/api/'+path,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok){$('#msg').textContent=d.error;throw Error(d.error)}return d}
async function load(){
 me=await call('me');const u=me.user;if(u?.role==='hospital'||u?.role==='admin')return location.assign(u.role+'.html');const staff=u?.role==='reception';
 $('#auth').hidden=!!u||!mode;$('#guest').hidden=!!u;$('#queue').hidden=!u;$('#book').hidden=!u||staff;
 $('[name=doctor]').replaceChildren(...me.doctors.map(d=>new Option(`${d.name}, ${d.specialty}, ${d.city}, Rs ${d.fee}`,d.id)));
 $('[name=slot]').replaceChildren(...me.slots.map(s=>new Option(s)));$('[name=day]').min=me.today;pick();
 $('#staff').replaceChildren();if(staff)me.doctors.forEach(d=>el('button','Call next: '+d.name,$('#staff')).onclick=()=>act('next',{doctor:d.id},'Queue updated.'));
 await list();
}
async function list(){
 if(!me.user)return;const rows=await call('bookings');$('#list').replaceChildren();
 if(!rows.length)el('li','No bookings yet.',$('#list'));
 rows.forEach(b=>{const wait=b.status==='waiting'?`, ${b.ahead} ahead, estimated wait ${b.ahead*10} min${b.day>me.today?' after the clinic starts':''}`:'';
  const li=el('li',`Token ${b.token}: ${b.doctor}, ${b.day} ${b.slot}, ${b.status}${wait} `,$('#list'));
  if(me.user.role==='patient'&&b.status==='waiting')el('button','Cancel booking',li).onclick=()=>act('cancel',{id:b.id},'Booking cancelled.')});
}
async function act(path,body,done){await call(path,body);await load();$('#msg').textContent=done}
const data=f=>Object.fromEntries(new FormData(f));
$('#account').onsubmit=e=>{e.preventDefault();act(mode,data(e.target),'You are logged in.')};
$('#booking').onsubmit=e=>{e.preventDefault();act('book',data(e.target),'Appointment booked.')};
$('#logout').onclick=()=>act('logout',{},'You are logged out.');
$('#search').onsubmit=async e=>{e.preventDefault();const rows=await call('prices?'+new URLSearchParams(data(e.target)));$('#prices').replaceChildren();
 if(!rows.length)el('li','No matching tests. Try another name or city.',$('#prices'));
 rows.forEach(p=>el('li',`${p.test} at ${p.lab}, ${p.city}: total Rs ${p.total} (${p.test.startsWith('CT ')?'at the centre':`test ${p.price} + home collection ${p.collection}`}). Price checked ${p.verified}.`,$('#prices')))};
new EventSource('/api/events').onmessage=()=>me&&list();load();
const token=location.hash.startsWith('#reset=')&&location.hash.slice(7);
if(token){history.replaceState(null,'','/');$('#account').hidden=true;$('#reset').hidden=false}
$('#forgot').onclick=async()=>{await call('forgot',{email:$('[name=email]').value});$('#msg').textContent='If that email is registered, a reset link has been sent.'};
$('#reset').onsubmit=async e=>{e.preventDefault();await call('reset',{token,password:data(e.target).password});e.target.hidden=true;$('#account').hidden=false;$('#msg').textContent='Password saved. Log in with it.'};
$('#change').onsubmit=async e=>{e.preventDefault();await act('change-password',data(e.target),'Password changed. Other devices were logged out.');e.target.reset()};
function openAuth(m){location.assign('signup.html'+(m==='login'?'?mode=login':''))}
document.querySelectorAll('[data-auth]').forEach(b=>b.onclick=()=>openAuth(b.dataset.auth));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(['booking','list'].includes(b.dataset.go)&&!me.user)return openAuth('login');
 const t=$('#'+b.dataset.go);if(t.closest('[hidden]')){$('#msg').textContent='Booking is for patient accounts.';return}(t.closest('section')||t).scrollIntoView()});
if(token)$('#auth').hidden=false,mode='login';
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const s=[...document.querySelectorAll('footer summary')].find(x=>x.textContent===b.dataset.open);s.parentElement.open=true;s.scrollIntoView()});
document.querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{const f=$('#search');f.test.value=b.dataset.test;f.city.value='';f.requestSubmit();f.closest('section').scrollIntoView()});
const seen=()=>{try{return document.cookie.includes('cookieok=1')}catch{return false}};
$('#cookie').hidden=seen();
$('#cookieOk').onclick=()=>{$('#cookie').hidden=true;try{document.cookie='cookieok=1; Max-Age=31536000; Path=/; SameSite=Lax'}catch{}};
new ResizeObserver(()=>document.documentElement.style.setProperty('--nav',$('nav').offsetHeight+'px')).observe($('nav'));
let want;const menus=()=>document.querySelectorAll('.menu');
const closeNav=()=>{menus().forEach(m=>m.open=false);$('#links').classList.remove('open');$('#burger').setAttribute('aria-expanded','false')};
$('#burger').onclick=()=>$('#burger').setAttribute('aria-expanded',$('#links').classList.toggle('open'));
function pick(){const d=me.doctors.find(d=>d.specialty===want);if(d)$('[name=doctor]').value=d.id}
document.querySelectorAll('[data-treat]').forEach(b=>b.onclick=()=>{want=b.dataset.treat;closeNav();
 if(!me.user)return openAuth('login');
 if($('#book').hidden){$('#msg').textContent='Booking is for patient accounts.';return}pick();$('#book').scrollIntoView()});
document.addEventListener('click',e=>{if(!e.target.closest('nav')||e.target.closest('#links button'))closeNav()});
$('#links').addEventListener('click',e=>{if(e.target.closest('button')){closeNav();document.documentElement.style.setProperty('--nav',$('nav').offsetHeight+'px')}},true);
