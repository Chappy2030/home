(function(){
  var H = window.HOME;

  function tile(t){
    var a = document.createElement('a');
    a.className = 'app' + (t.soon ? ' soon' : '');
    a.href = t.url;
    a.dataset.name = (t.name + ' ' + t.desc).toLowerCase();
    var ic = document.createElement('div'); ic.className = 'icon';
    if (t.img) {
      ic.classList.add('img'); if (t.pad) ic.classList.add('pad');
      var im = new Image(); im.src = t.img; im.alt = ''; im.draggable = false; ic.appendChild(im);
    } else {
      ic.textContent = t.icon;
      var c = t.color || ['#6b7280', '#374151'];
      ic.style.setProperty('--c1', c[0]); ic.style.setProperty('--c2', c[1]);
    }
    var s = document.createElement('small'); s.textContent = t.name;
    a.appendChild(ic); a.appendChild(s);
    if (t.status && !t.soon) {
      var d = document.createElement('i'); d.className = 'dot'; ic.appendChild(d);
      ping(t.url, d);
      setInterval(function(){ ping(t.url, d); }, 60000);
    }
    return a;
  }

  // no-cors fetch resolves on any HTTP response, rejects when unreachable/timed out.
  function ping(url, dot){
    var c = new AbortController();
    var timer = setTimeout(function(){ c.abort(); }, 5000);
    fetch(url, { mode: 'no-cors', cache: 'no-store', signal: c.signal })
      .then(function(){ dot.className = 'dot up'; })
      .catch(function(){ dot.className = 'dot down'; })
      .then(function(){ clearTimeout(timer); });
  }

  function fill(id, list){
    var el = document.getElementById(id);
    list.forEach(function(t){ el.appendChild(tile(t)); });
  }
  fill('apps', H.apps);
  fill('homelab', H.homelab);

  var time = document.getElementById('time'), date = document.getElementById('date');
  function tick(){
    var d = new Date();
    time.textContent = d.toLocaleTimeString([], { hour:'numeric', minute:'2-digit' });
    date.textContent = d.toLocaleDateString([], { weekday:'long', month:'long', day:'numeric' });
  }
  tick(); setInterval(tick, 15000);
})();
