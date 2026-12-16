// Favicon: the small logo in the browser tab. Added by JavaScript so every page shares it.
var icon = document.createElement('link');
icon.rel = 'icon';
icon.type = 'image/svg+xml';
icon.href = 'logo.svg';
document.head.appendChild(icon);

// Menu design: round gold tabs. This style is added by JavaScript so every page shares it.
var tabStyle = document.createElement('style');
tabStyle.textContent =
  'header nav{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:10px 12px}' +
  'header nav::-webkit-scrollbar{display:none}' +
  'header nav a{flex:0 0 auto;white-space:nowrap;padding:8px 16px;border-radius:999px;border:1px solid #2a2412;background:#0c0c0e;color:#d9c27a;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;transition:all .2s}' +
  'header nav a:hover{border-color:#d4af37;color:#f0d36d;transform:translateY(-1px)}' +
  'header nav a.on{background:linear-gradient(135deg,#f0d36d,#b58a22);border-color:#f0d36d;color:#050505;font-weight:700;box-shadow:0 0 14px rgba(212,175,55,.55)}' +
  'header nav a#adminTab{border-style:dashed;border-color:#d4af37}';
document.head.appendChild(tabStyle);

// Menu: add the extra tabs to every page that does not have them yet.
var nav = document.querySelector('nav');
var extraTabs = [
  { href: 'staff.html', text: 'Staff' },
  { href: 'players.html', text: 'Players' },
  { href: 'report.html', text: 'Report' },
  { href: 'administrator.html', text: 'Administrator' },
  { href: 'leadership.html', text: 'Leadership' }
];
if (nav) {
  for (var k = 0; k < extraTabs.length; k++) {
    if (!nav.querySelector('a[href="' + extraTabs[k].href + '"]')) {
      var link = document.createElement('a');
      link.href = extraTabs[k].href;
      link.textContent = extraTabs[k].text;
      if (location.pathname.split('/').pop() === extraTabs[k].href) { link.className = 'on'; }
      nav.appendChild(link);
    }
  }
}

// Admin tab: only the admin accounts see it in the menu.
var adminIds = [
  'l7aplAtWWEQXa7QJjr9fkKRBDCk1',
  '3AElu5MNaxTp9trOAAVXtyFLMKI2'
];
function showAdminTab(){
  var old = document.getElementById('adminTab');
  var isAdm = currentUser && adminIds.indexOf(currentUser.uid) !== -1;
  if (isAdm && !old && nav) {
    var a = document.createElement('a');
    a.id = 'adminTab';
    a.href = 'admin.html';
    a.textContent = 'Admin';
    if (location.pathname.split('/').pop() === 'admin.html') { a.className = 'on'; }
    nav.appendChild(a);
  }
  if (!isAdm && old) { old.remove(); }
}

// Firebase settings. These are public and safe to show.
var firebaseConfig = {
  apiKey: "AIzaSyBp5qFdWkb9dRBRnyeBXqX8CMVTObRjp6Y",
  authDomain: "elite-mobile-rp.firebaseapp.com",
  projectId: "elite-mobile-rp",
  storageBucket: "elite-mobile-rp.firebasestorage.app",
  messagingSenderId: "777062955053",
  appId: "1:777062955053:web:d0778442d82f97c99d20a4"
};

var auth = null;
var fb = null;
var db = null;
var fs = null;
var currentUser = null;
var mode = 'login';

// Load Firebase from Google.
var base = 'https://www.gstatic.com/firebasejs/10.12.2/';
Promise.all([
  import(base + 'firebase-app.js'),
  import(base + 'firebase-auth.js'),
  import(base + 'firebase-firestore.js')
]).then(function(m){
  var app = m[0].initializeApp(firebaseConfig);
  fb = m[1];
  fs = m[2];
  auth = fb.getAuth(app);
  db = fs.getFirestore(app);
  fb.onAuthStateChanged(auth, function(u){ currentUser = u; showUser(); showAdminTab(); });
}).catch(function(){});

// Save the player's username in the public players list (only once per account).
function savePlayer(u, name){
  if (!db || !u) return Promise.resolve();
  var ref = fs.doc(db, 'players', u.uid);
  return fs.getDoc(ref).then(function(s){
    if (!s.exists()) {
      return fs.setDoc(ref, { username: name, createdAt: fs.serverTimestamp() });
    }
  }).catch(function(){});
}

// Celebration: a small "ding" sound made by code (no sound file needed).
function playDing(){
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    var notes = [659, 784, 988, 1319];
    for (var i = 0; i < notes.length; i++) {
      (function(n){
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        var t = ctx.currentTime + n * 0.12;
        o.type = 'sine';
        o.frequency.value = notes[n];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.45);
      })(i);
    }
  } catch (e) {}
}

// Celebration: emoji fly up the screen and fade away, with the ding sound.
function celebrate(list){
  var emojis = list || ['🎉', '🥳', '🎊'];
  playDing();
  for (var i = 0; i < 28; i++) {
    (function(){
      var el = document.createElement('span');
      var dur = 1.8 + Math.random() * 1.4;
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = 'position:fixed;bottom:-50px;z-index:99999;pointer-events:none;opacity:1;' +
        'left:' + (Math.random() * 92) + 'vw;' +
        'font-size:' + (24 + Math.random() * 22) + 'px;' +
        'transition:transform ' + dur + 's ease-out,opacity ' + dur + 's ease-in;';
      document.body.appendChild(el);
      setTimeout(function(){
        el.style.transform = 'translateY(-' + (70 + Math.random() * 40) + 'vh) rotate(' + (Math.random() * 360 - 180) + 'deg)';
        el.style.opacity = '0';
      }, 30 + Math.random() * 400);
      setTimeout(function(){ el.remove(); }, 4500);
    })();
  }
}

// Sign In popup. It is created by JavaScript so every page shares it.
var box = document.createElement('div');
box.id = 'modal';
box.innerHTML =
  '<div class="box">' +
  '<div class="tabs"><button id="tabLogin" class="on">Login</button><button id="tabReg">Register</button></div>' +
  '<div id="msg"></div>' +
  '<input id="user" placeholder="Username" autocomplete="off" style="display:none">' +
  '<input id="email" type="email" placeholder="Email" autocomplete="off">' +
  '<input id="pass" type="password" placeholder="Password">' +
  '<a id="forgot" href="#" style="display:block;text-align:right;color:#f0d36d;font-size:13px;margin:0 0 12px">Forgot password?</a>' +
  '<button class="btn gold" id="go">LOGIN</button>' +
  '<button class="btn outline" id="close">CLOSE</button>' +
  '<p class="note">Your password is handled securely by Google Firebase. This site never sees it.</p>' +
  '</div>';
document.body.appendChild(box);

function showUser(){
  var b = document.getElementById('signBtn');
  if (currentUser) {
    var n = currentUser.displayName || currentUser.email.split('@')[0];
    b.textContent = n + ' ▾';
  } else {
    b.textContent = 'Sign In';
  }
}
function openModal(){
  if (currentUser) {
    if (confirm('Log out ' + (currentUser.displayName || currentUser.email) + '?')) {
      fb.signOut(auth);
    }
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
  document.getElementById('user').style.display = t === 'reg' ? 'block' : 'none';
  document.getElementById('forgot').style.display = t === 'login' ? 'block' : 'none';
  document.getElementById('go').textContent = t === 'login' ? 'LOGIN' : 'CREATE ACCOUNT';
  document.getElementById('msg').textContent = '';
}
function niceError(code){
  if (code === 'auth/email-already-in-use') return 'This email is already registered. Try Login.';
  if (code === 'auth/invalid-email') return 'This email is not valid.';
  if (code === 'auth/weak-password') return 'Password is too weak. Use at least 6 characters.';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'Wrong email or password.';
  if (code === 'auth/too-many-requests') return 'Too many tries. Please wait and try again.';
  if (code === 'auth/network-request-failed') return 'No internet. Please check your connection.';
  return 'Something went wrong. Please try again.';
}
function forgotPassword(){
  var m = document.getElementById('msg');
  var email = document.getElementById('email').value.trim();
  if (!auth) { m.textContent = 'Please wait a moment and try again.'; return; }
  if (email.indexOf('@') === -1) { m.textContent = 'Type your email above first, then tap Forgot password.'; return; }
  m.textContent = 'Please wait...';
  fb.sendPasswordResetEmail(auth, email).then(function(){
    m.textContent = 'Reset link sent. Check your email (also check Spam).';
  }).catch(function(e){
    m.textContent = niceError(e.code);
  });
}
function submitForm(){
  var m = document.getElementById('msg');
  var name = document.getElementById('user').value.trim();
  var email = document.getElementById('email').value.trim();
  var p = document.getElementById('pass').value;
  if (!auth) { m.textContent = 'Please wait a moment and try again.'; return; }
  if (mode === 'reg' && name.length < 3) { m.textContent = 'Username must be at least 3 letters.'; return; }
  if (mode === 'reg' && name.length > 20) { m.textContent = 'Username can be at most 20 letters.'; return; }
  if (email.indexOf('@') === -1) { m.textContent = 'Please enter a valid email.'; return; }
  if (p.length < 6) { m.textContent = 'Password must be at least 6 characters.'; return; }
  m.textContent = 'Please wait...';
  var job;
  if (mode === 'reg') {
    job = fb.createUserWithEmailAndPassword(auth, email, p).then(function(c){
      return fb.updateProfile(c.user, { displayName: name }).then(function(){
        return savePlayer(c.user, name);
      });
    });
  } else {
    job = fb.signInWithEmailAndPassword(auth, email, p).then(function(c){
      var n = (c.user.displayName || c.user.email.split('@')[0]).slice(0, 20);
      return n.length >= 3 ? savePlayer(c.user, n) : null;
    });
  }
  job.then(function(){
    currentUser = auth.currentUser;
    document.getElementById('pass').value = '';
    closeModal();
    showUser();
  }).catch(function(e){
    m.textContent = niceError(e.code);
  });
}
document.getElementById('tabLogin').onclick = function(){ setTab('login'); };
document.getElementById('tabReg').onclick = function(){ setTab('reg'); };
document.getElementById('go').onclick = submitForm;
document.getElementById('forgot').onclick = function(e){ e.preventDefault(); forgotPassword(); };
document.getElementById('close').onclick = closeModal;
box.onclick = function(e){ if (e.target === box) closeModal(); };
showUser();