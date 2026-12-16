(function () {
  'use strict';
  var C = (window.HOME && window.HOME.supabase) || {};
  var $ = function (id) { return document.getElementById(id); };
  var sb = null, user = null, uname = '', mode = 'signin', busy = false, pendingFactor = null;

  var UNRULE = 'Usernames are 3 to 30 letters, numbers, dots, dashes or underscores.';
  var PWRULE = 'Use at least 10 characters, including an uppercase letter, a lowercase letter and a number.';
  var unOk = function (u) { return /^[a-z0-9_.-]{3,30}$/.test(u); };
  var pwOk = function (p) { return p.length >= 10 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p); };
  function say(id, t, err) { var e = $(id); e.textContent = t || ''; e.classList.toggle('err', !!err); }

  function friendly(e) {
    var c = (e && (e.code || e.error_code)) || '', s = e && e.status;
    if (e instanceof TypeError || /fetch/i.test((e && e.message) || '')) return 'Cannot reach the server. Check your connection and try again.';
    if (c === 'invalid_credentials') return 'Username or password is incorrect.';
    if (c === 'username_taken') return 'That username is taken. Try another.';
    if (c === 'bad_username') return UNRULE;
    if (c === 'signup_disabled') return 'New accounts are turned off right now.';
    if (c === 'bad_code') return 'That backup code did not work. Each code works only once.';
    if (c === 'email_not_confirmed') return 'Confirm your email first: check your inbox for the link.';
    if (s === 429 || /rate_limit/.test(c)) return 'Too many attempts. Wait a few minutes and try again.';
    if (c === 'weak_password') return PWRULE;
    if (c === 'same_password') return 'Choose a password different from your current one.';
    if (/mfa|totp/.test(c) || c === 'invalid_code') return 'That code did not work. Use the newest code and check your device clock.';
    if (c === 'reauthentication_needed') return 'For safety, sign out and use "Forgot password?" on money.chappy.fish.';
    if (c === 'network') return 'Could not reach the account service. Try again.';
    return 'Something went wrong. Please try again.';
  }

  async function fnCall(body) {
    var r = await sb.functions.invoke('plaid', { body: body });
    if (r.error) {
      var c = 'network';
      try { c = (await r.error.context.json()).error || c; } catch (e) {}
      throw { code: c, status: r.error.context && r.error.context.status };
    }
    return r.data;
  }

  /* Stay signed in for one day, like Money Thing. */
  var DAY = 864e5, SINCE = 'home-since';
  function since() { try { return +localStorage.getItem(SINCE) || 0; } catch (e) { return 0; } }
  function stamp(v) { try { v ? localStorage.setItem(SINCE, String(v)) : localStorage.removeItem(SINCE); } catch (e) {} }
  async function dayOver() {
    var s = since();
    if (!s) { stamp(Date.now()); return false; }
    if (Date.now() - s < DAY) return false;
    await sb.auth.signOut({ scope: 'local' }).catch(function () {});
    return true;
  }

  /* ---- top-right button + greeting ---- */
  function paint() {
    var w = $('who'), h = $('hello');
    w.textContent = '';
    if (!user) { w.textContent = 'Sign in'; w.classList.remove('in'); h.hidden = true; return; }
    var name = uname || (user.user_metadata && user.user_metadata.username) || (user.email || '').split('@')[0] || 'you';
    var dot = document.createElement('span'); dot.className = 'av'; dot.textContent = name.charAt(0).toUpperCase();
    w.appendChild(dot); w.appendChild(document.createTextNode(name)); w.classList.add('in');
    h.textContent = 'Hi, ' + name; h.hidden = false;
  }
  function setUser(u) { user = u; if (!u) uname = ''; paint(); }

  /* ---- sign-in dialog ---- */
  var SUB = {
    signin: 'Use your Money Thing username or email.',
    signup: 'Create your free account. It works on Money, Planner, Mail, People and Study too.',
    mfa: 'Enter the 6-digit code from your authenticator app.',
    backup: 'Enter one of your backup codes. It signs you in and turns 2-step off, so you can set it up on your new phone.'
  };
  var BTN = { signin: 'Sign in', signup: 'Create account', mfa: 'Verify', backup: 'Use backup code' };
  function setMode(m, note, err) {
    mode = m;
    var sh = function (id, on) { $(id).hidden = !on; };
    var up = m === 'signup', inn = m === 'signin';
    $('siTitle').textContent = up ? 'Create an account' : 'Sign in';
    $('siSub').textContent = SUB[m]; $('siBtn').textContent = BTN[m];
    sh('lUser', inn || up); sh('lEmail', up); sh('lPass', inn || up); sh('lPass2', up); sh('lCode', m === 'mfa'); sh('lBackup', m === 'backup');
    $('lUserT').textContent = up ? 'Username' : 'Username or email';
    $('siUser').autocomplete = up ? 'off' : 'username'; $('siPass').autocomplete = up ? 'new-password' : 'current-password';
    sh('siNew', inn); sh('siToIn', up); sh('siForgot', inn); sh('siToBackup', m === 'mfa'); sh('siToMfa', m === 'backup');
    $('siPass').value = ''; $('siPass2').value = ''; $('siCode').value = ''; $('siBackup').value = '';
    say('siMsg', note, err);
  }
  function openSignin() { setMode('signin'); if (!$('signin').open) $('signin').showModal(); $('siUser').focus(); }

  $('siForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (busy || !sb) return;
    var u = $('siUser').value.trim().toLowerCase(), pw = $('siPass').value, code = $('siCode').value.replace(/\s/g, '');
    var bcode = $('siBackup').value.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (mode === 'signin' && !u) return say('siMsg', 'Enter your username or email.', true);
    if (mode === 'signin' && !pw) return say('siMsg', 'Enter your password.', true);
    var email = $('siEmail').value.trim(), pw2 = $('siPass2').value;
    if (mode === 'signup') {
      if (!unOk(u)) return say('siMsg', UNRULE, true);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say('siMsg', 'Enter a valid email address.', true);
      if (!pwOk(pw)) return say('siMsg', PWRULE, true);
      if (pw !== pw2) return say('siMsg', 'The two passwords do not match.', true);
    }
    if (mode === 'mfa' && !/^\d{6}$/.test(code)) return say('siMsg', 'Enter the 6 digits from your app.', true);
    if (mode === 'backup' && bcode.length !== 10) return say('siMsg', 'Backup codes are 10 letters and numbers, like abcde-fgh23.', true);
    busy = true; $('siBtn').disabled = true; say('siMsg', 'One moment…');
    try {
      if (mode === 'signin') {
        stamp(0);
        if (u.indexOf('@') >= 0) {
          var r1 = await sb.auth.signInWithPassword({ email: u, password: pw }); if (r1.error) throw r1.error;
        } else {
          var s = await fnCall({ action: 'login', username: u, password: pw });
          var r2 = await sb.auth.setSession(s); if (r2.error) throw r2.error;
        }
        say('siMsg', '');
      } else if (mode === 'signup') {
        var free = await fnCall({ action: 'username_free', username: u });
        if (!free.free) throw { code: 'username_taken' };
        var su = await sb.auth.signUp({ email: email, password: pw, options: { emailRedirectTo: location.origin + '/', data: { username: u } } });
        if (su.error) throw su.error;
        setMode('signin', 'Check your email for a confirmation link, then sign in here with your username.');
        $('siUser').value = u;
      } else if (mode === 'mfa') {
        var f = await sb.auth.mfa.listFactors();
        var fac = f.data && f.data.totp && f.data.totp[0];
        if (!fac) throw { code: 'mfa_missing' };
        var v = await sb.auth.mfa.challengeAndVerify({ factorId: fac.id, code: code }); if (v.error) throw v.error;
        await afterAuth((await sb.auth.getSession()).data.session);
      } else {
        await fnCall({ action: 'backup_code_use', code: bcode });
        await sb.auth.refreshSession();
        await afterAuth((await sb.auth.getSession()).data.session);
      }
    } catch (err) { say('siMsg', friendly(err), true); }
    finally { busy = false; $('siBtn').disabled = false; }
  });
  $('siNew').onclick = function () { setMode('signup'); $('siUser').focus(); };
  $('siToIn').onclick = function () { setMode('signin'); $('siUser').focus(); };
  $('siToBackup').onclick = function () { setMode('backup'); };
  $('siToMfa').onclick = function () { setMode('mfa'); };
  $('siClose').onclick = function () { $('signin').close(); };
  $('signin').addEventListener('close', function () {
    // Closed halfway through 2-step: don't leave a half-signed-in session behind.
    if (!user && sb && (mode === 'mfa' || mode === 'backup')) sb.auth.signOut({ scope: 'local' }).catch(function () {});
  });

  async function afterAuth(session) {
    if (!session) return;
    if (await dayOver()) { setUser(null); return; }
    var a = (await sb.auth.mfa.getAuthenticatorAssuranceLevel()).data;
    if (a && a.nextLevel === 'aal2' && a.currentLevel !== 'aal2') {
      setUser(null); setMode('mfa'); if (!$('signin').open) $('signin').showModal(); $('siCode').focus(); return;
    }
    setUser(session.user);
    if ($('signin').open) $('signin').close();
    fnCall({ action: 'username' }).then(function (r) { if (r && r.username) { uname = r.username; paint(); } }, function () {});
  }

  /* ---- profile dialog ---- */
  async function mfaRefresh() {
    $('mfaSetup').hidden = true; $('mfaOn').hidden = true; $('mfaOff').hidden = true;
    $('mfaOff').textContent = 'Turn off 2-step verification';
    var r = await sb.auth.mfa.listFactors();
    if (r.error) { $('mfaState').textContent = friendly(r.error); return; }
    var all = r.data.all || [];
    for (var i = 0; i < all.length; i++) if (all[i].status === 'unverified') await sb.auth.mfa.unenroll({ factorId: all[i].id });
    var on = !!(r.data.totp && r.data.totp.length);
    $('mfaState').textContent = on ? 'On. Signing in needs a code from your authenticator app.' : 'Off. Turn it on so a stolen password is not enough to get in.';
    $('mfaOn').hidden = on; $('mfaOff').hidden = !on; $('bkBox').hidden = !on; $('bkCodes').hidden = true; $('bkState').textContent = '';
    try {
      var b = await fnCall({ action: 'backup_codes' });
      if (on) $('bkState').textContent = b.left ? 'Backup codes: ' + b.left + ' left. Use one if you lose your phone.' : 'No backup codes yet. Make some in case you lose your phone.';
    } catch (e) {}
  }
  async function bkMake() {
    var b = $('bkNew'); b.disabled = true;
    try {
      var r = await fnCall({ action: 'backup_codes_new' });
      $('bkCodes').textContent = r.codes.join('\n'); $('bkCodes').hidden = false;
      $('bkState').textContent = 'Save these somewhere safe (not on your phone). Each works once. Any older codes have stopped working.';
    } catch (e) { say('mfaMsg', friendly(e), true); } finally { b.disabled = false; }
  }
  async function dropPending() { if (pendingFactor) { await sb.auth.mfa.unenroll({ factorId: pendingFactor }); pendingFactor = null; } }

  $('who').onclick = async function () {
    if (!user) return openSignin();
    $('aEmail').textContent = 'Signed in as ' + user.email;
    say('uMsg'); say('mfaMsg'); say('passMsg'); $('newPass').value = ''; $('uName').value = uname || '';
    fnCall({ action: 'username' }).then(function (r) {
      $('uName').value = r.username || '';
      if (!r.username) say('uMsg', 'Pick a username so you can sign in without your email.');
    }, function () {});
    $('acct').showModal();
    await mfaRefresh();
  };
  $('acctClose').onclick = async function () { await dropPending(); $('acct').close(); };
  $('mfaOn').onclick = async function () {
    say('mfaMsg');
    var r = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Home ' + Date.now() });
    if (r.error) return say('mfaMsg', friendly(r.error), true);
    pendingFactor = r.data.id;
    var qr = String(r.data.totp.qr_code || '');
    $('mfaQr').src = qr.indexOf('data:image/svg+xml') === 0 ? qr : (qr.trim().indexOf('<svg') === 0 ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(qr) : '');
    $('mfaSecret').textContent = 'Or type this key into the app: ' + r.data.totp.secret;
    $('mfaCode').value = ''; $('mfaOn').hidden = true; $('mfaSetup').hidden = false; $('mfaCode').focus();
  };
  $('mfaVerify').onclick = async function () {
    var code = $('mfaCode').value.replace(/\s/g, '');
    if (!/^\d{6}$/.test(code)) return say('mfaMsg', 'Enter the 6 digits from your app.', true);
    var r = await sb.auth.mfa.challengeAndVerify({ factorId: pendingFactor, code: code });
    if (r.error) return say('mfaMsg', friendly(r.error), true);
    pendingFactor = null; await mfaRefresh(); say('mfaMsg', '2-step verification is on.'); await bkMake();
  };
  $('bkNew').onclick = bkMake;
  $('mfaCancel').onclick = async function () { await dropPending(); await mfaRefresh(); };
  $('mfaOff').onclick = async function () {
    var b = $('mfaOff');
    if (b.dataset.sure !== '1') {
      b.dataset.sure = '1'; b.textContent = 'Tap again to turn it off';
      setTimeout(function () { b.dataset.sure = ''; b.textContent = 'Turn off 2-step verification'; }, 5000);
      return;
    }
    b.dataset.sure = '';
    var f = (await sb.auth.mfa.listFactors()).data;
    var t = (f && f.totp) || [];
    for (var i = 0; i < t.length; i++) { var u = await sb.auth.mfa.unenroll({ factorId: t[i].id }); if (u.error) return say('mfaMsg', friendly(u.error), true); }
    await sb.auth.refreshSession(); await mfaRefresh(); say('mfaMsg', '2-step verification is off.');
  };
  $('passSave').onclick = async function () {
    var pw = $('newPass').value;
    if (!pwOk(pw)) return say('passMsg', PWRULE, true);
    var r = await sb.auth.updateUser({ password: pw });
    if (r.error) return say('passMsg', friendly(r.error), true);
    $('newPass').value = ''; say('passMsg', 'Password changed.');
  };
  $('uSave').onclick = async function () {
    var u = $('uName').value.trim().toLowerCase();
    if (!unOk(u)) return say('uMsg', UNRULE, true);
    try {
      var r = await fnCall({ action: 'username_set', username: u });
      uname = r.username; $('uName').value = r.username; paint();
      say('uMsg', 'Saved. Sign in with ' + r.username + ' next time.');
    } catch (e) { say('uMsg', friendly(e), true); }
  };
  async function out(scope) {
    await sb.auth.signOut(scope ? { scope: scope } : undefined).catch(function () {});
    stamp(0); setUser(null); $('acct').close();
  }
  $('outBtn').onclick = function () { out(); };
  $('outAll').onclick = function () { out('global'); };

  /* ---- start ---- */
  if (!window.supabase || !/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(C.url || '') || !C.key) {
    $('who').hidden = true; return;
  }
  sb = window.supabase.createClient(C.url, C.key, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'chappy-auth', storage: window.chappySSO }
  });
  sb.auth.onAuthStateChange(function (ev, session) {
    setTimeout(function () {
      if (ev === 'SIGNED_OUT') { if (user) setUser(null); return; }
      if ((ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN') && session) {
        if (!user || user.id !== session.user.id) afterAuth(session).catch(function () {});
      }
    }, 0);
  });
  setInterval(function () { if (user) dayOver().then(function (over) { if (over) setUser(null); }); }, 6e4);
})();
