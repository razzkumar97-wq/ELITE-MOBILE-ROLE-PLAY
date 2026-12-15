// Favicon: the small logo in the browser tab. Added by JavaScript so every page shares it.
var icon = document.createElement('link');
icon.rel = 'icon';
icon.type = 'image/svg+xml';
icon.href = 'logo.svg';
document.head.appendChild(icon);

// Menu: add the Staff tab to every page that does not have it yet.
var nav = document.querySelector('nav');
if (nav && !nav.querySelector('a[href="staff.html"]')) {
  var staffLink = document.createElement('a');
  staffLink.href = 'staff.html';
  staffLink.textContent = 'Staff';
  nav.appendChild(staffLink);
}

// Sign In popup (demo). It is created by JavaScript so every page shares it.
var mode = 'login';
var box = document.createElement('div');
box.id = 'modal';
box.innerHTML =
  '<div class="box">' +
  '<div class="tabs"><button id="tabLogin" class="on">Login</button><button id="tabReg">Register</button></div>' +
  '<div id="msg"></div>' +
  '<input id="user" placeholder="Username" autocomplete="off">' +
  '<input id="pass" type="password" placeholder="Password">' +
  '<button class="btn gold" id="go">LOGIN</button>' +
  '<button class="btn outline" id="close">CLOSE</button>' +
  '<p class="note">Demo only: saves just your username in this browser. Real accounts need a server.</p>' +
  '</div>';
document.body.appendChild(box);

function save(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function load(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function remove(k){ try { localStorage.removeItem(k); } catch(e){} }

function showUser(){
  var u = load('elite_user');
  document.getElementById('signBtn').textContent = u ? u + ' ▾' : 'Sign In';
}
function openModal(){
  var u = load('elite_user');
  if (u) {
    if (confirm('Log out ' + u + '?')) { remove('elite_user'); showUser(); }
    return;
  }
  document.getElementById('msg').textContent = '';
  box.classList.add('open');
}
function closeModal(){ box.classList.remove('open'); }
function setTab(t){
  mode = t;
  document.getElementById('tabLogin').className = t === 'login' ? 'on' : '';
  document.getElementById('tabReg').className = t === 'reg' ? 'on' : '';
  document.getElementById('go').textContent = t === 'login' ? 'LOGIN' : 'CREATE ACCOUNT';
  document.getElementById('msg').textContent = '';
}
function submitForm(){
  var u = document.getElementById('user').value.trim();
  var p = document.getElementById('pass').value;
  var m = document.getElementById('msg');
  if (u.length < 3) { m.textContent = 'Username must be at least 3 letters.'; return; }
  if (p.length < 6) { m.textContent = 'Password must be at least 6 characters.'; return; }
  save('elite_user', u);
  document.getElementById('pass').value = '';
  closeModal();
  showUser();
}
document.getElementById('tabLogin').onclick = function(){ setTab('login'); };
document.getElementById('tabReg').onclick = function(){ setTab('reg'); };
document.getElementById('go').onclick = submitForm;
document.getElementById('close').onclick = closeModal;
box.onclick = function(e){ if (e.target === box) closeModal(); };
showUser();