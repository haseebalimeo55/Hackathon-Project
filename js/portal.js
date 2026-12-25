const $=s=>document.querySelector(s),admin=/\/admin(\.html)?$/.test(location.pathname);
async function call(path,body){try{await fetch('/api/me')}catch{$('#msg').textContent='Cannot reach the server. Start it with: node server.js';throw Error('offline')}const r=await fetch('/api/'+path,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();$('#msg').textContent=d.error||'';if(!r.ok)throw Error(d.error);return d}
function row(list,text,buttons=[]){const li=document.createElement('li');li.textContent=text+' ';for(const [label,path,body] of buttons){const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{await call(path,body);await load()};li.append(b)}$(list).append(li)}
async function load(){
 const role=(await call('me')).user?.role,ok=role===(admin?'admin':'hospital');
 $('#login').hidden=ok;$('#panel').hidden=!ok;if($('#register'))$('#register').hidden=ok;
 if(role&&!ok)$('#msg').textContent='This account cannot use this page. Log in with the right one.';
 if(!ok)return;document.querySelectorAll('ul').forEach(u=>u.replaceChildren());
 const d=await call(admin?'admin':'hospital'),date=t=>t?new Date(t).toLocaleDateString():'not started';
 if(admin){$('#status').textContent=`Hospitals: ${d.hospitals.length}. Bookings: ${d.bookings}.`;
  d.hospitals.forEach(h=>row('#hospitals',`${h.name}, ${h.city}, ${h.phone}, ${h.email}. Plan: ${h.plan}. ${h.status}. Paid until: ${date(h.paid_until)}.`,[['Approve','admin-set',{id:h.id,action:'approve'}],['Block','admin-set',{id:h.id,action:'block'}],['Payment received (1 month)','admin-set',{id:h.id,action:'paid'}]]));return}
 const h=d.hospital;$('#status').textContent=`${h.name}: ${h.status}. Listed until ${date(h.paid_until)}. Next payment: $${d.due}.`;
 d.doctors.forEach(x=>{row('#doctors',`${x.name}, ${x.specialty}, Rs ${x.fee}`,[['Remove','hospital-remove',{type:'doctor',id:x.id}],['Call next','next',{doctor:x.id}]])});
 d.prices.forEach(p=>row('#prices',`${p.test}: Rs ${p.price} + ${p.collection}`,[['Remove','hospital-remove',{type:'price',id:p.id}]]));
 (await call('bookings')).forEach(b=>row('#queue',`Token ${b.token}: ${b.doctor}, ${b.slot}, ${b.status}`));
}
document.querySelectorAll('form').forEach(f=>f.onsubmit=async e=>{e.preventDefault();await call(f.dataset.api,Object.fromEntries(new FormData(f)));f.reset();await load()});
$('#logout').onclick=async()=>{await call('logout',{});await load()};
const plan=new URLSearchParams(location.search).get('plan');if(plan&&$('[name=plan]'))$('[name=plan]').value=plan;
load();
