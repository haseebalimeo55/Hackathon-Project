const $ = s => document.querySelector(s);
const login = new URLSearchParams(location.search).get('mode') === 'login';
if (login) {
  document.title = 'Log in | SehatConnect';
  $('#title').textContent = 'Welcome back';
  $('#head').textContent = $('#go').textContent = 'Log in';
  $('[name=name]').hidden = true;
  $('[name=name]').required = false;
  $('#forgot').hidden = false;
  $('#swap').textContent = 'New here? Sign up';
  $('#swap').href = 'signup.html';
}
async function send(path, body) {
  try {
    const r = await fetch('/api/' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    const d = await r.json();
    if (r.ok) return true;
    $('#msg').textContent = d.error;
  } catch {
    $('#msg').textContent = 'Cannot reach the server. Start it with: node server.js, then open http://localhost:3000';
  }
  return false;
}
$('#form').onsubmit = async e => {
  e.preventDefault();
  if (await send(login ? 'login' : 'register', Object.fromEntries(new FormData(e.target)))) location.assign('index.html');
};
$('#forgot').onclick = async () => {
  if (await send('forgot', {email: $('[name=email]').value})) $('#msg').textContent = 'If that email is registered, a reset link has been sent.';
};
