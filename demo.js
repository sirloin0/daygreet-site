// The demonstration on the front page. Its rules are those of core/Items.kt (Day.view), in small:
// a message waits for "I saw it"; a reminder reads "Not pressed yet" after 30 minutes and leaves after 3 hours;
// after a press the screen says "Thank you" for two seconds.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var parts = { morning: [9, 15], afternoon: [13, 10], evening: [18, 20], night: [22, 40] };
  var ahead = { morning: 'Saturday, 3:00 PM: Anna comes to visit', afternoon: 'Saturday, 3:00 PM: Anna comes to visit', evening: 'Tomorrow is Tuesday. 10:00 AM Groceries', night: 'Tomorrow is Tuesday.' };
  var told = '';
  var plan = [[630, 'Hairdresser'], [840, 'Sarah visits'], [1110, 'Dinner with Joan']];
  var pics = { morning: ['kite', 'a child flying a kite on a beach', 'The kite at the beach'], afternoon: ['garden', 'a basket of tomatoes in the garden', 'From the garden'], evening: ['cake', 'a birthday cake with five candles', 'Five candles'], night: ['cabin', 'a cabin in the snow', 'The cabin'] };
  var asking = [], part = 'morning', thanks = false;
  var sent = [{ kind: 'message', text: 'Good morning, Mom!', state: 'seen', seen: '8:47 AM', at: 527 }];
  function clock(min) { var h = Math.floor(min / 60), m = min % 60; return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); }
  function now() { return parts[part][0] * 60 + parts[part][1]; }
  function age(s) { return (now() - s.at + 1440) % 1440; }
  function label(s) {
    if (s.state === 'way') return 'On its way';
    if (s.state === 'seen') return 'Seen at ' + s.seen;
    return s.kind === 'reminder' && age(s) >= 30 ? 'Not pressed yet' : 'On the screen, not pressed yet';
  }
  function line(list, tag, a, b, cls) { var li = document.createElement('li'), x = document.createElement(tag), y = document.createElement('span'); x.textContent = a; y.textContent = b; if (cls) y.className = cls; li.append(x, y); list.append(li); return li; }
  function tell(words) { $('live').textContent = words; }
  // Brings a half of the demonstration into view on a narrow page, where the two are not on screen together.
  function reveal(el) { var r = el.getBoundingClientRect(), h = window.innerHeight; if (r.top < 0 || r.bottom > h) el.scrollIntoView({ block: r.height > h ? 'start' : 'nearest' }); }
  function draw() {
    $('hero').dataset.part = part;
    $('time').textContent = clock(now()) + ', ' + part;
    $('clock').textContent = clock(now());
    $('plan').textContent = '';
    var next = plan.filter(function (p) { return p[0] > now(); })[0];
    plan.forEach(function (p) {
      var li = line($('plan'), 'b', clock(p[0]), p[1]);
      if (p[0] <= now()) li.className = 'past';
      if (p === next) { li.className = 'next'; var n = document.createElement('small'); n.textContent = 'Next'; li.prepend(n); }
    });
    $('hi').textContent = 'Good ' + part + ', Mom'; $('ahead').textContent = ahead[part];
    asking = asking.filter(function (s) { return s.kind !== 'reminder' || age(s) < 180; });
    var a = asking[0], read = sent.filter(function (s) { return s.kind === 'message' && s.state === 'seen'; }).length;
    $('foot').textContent = 'Today’s messages (' + read + ')'; $('foot').hidden = !read;
    $('ask').hidden = !a && !thanks;
    $('ask').className = 'ask' + (thanks ? ' done' : '');
    if (a) { $('who').textContent = a.who; $('dot').textContent = a.kind === 'message' ? a.who.slice(5, 6) : ''; $('dot').hidden = a.kind !== 'message'; $('words').textContent = a.text; $('words').className = 'words' + (a.text.length > 90 ? ' longer' : a.text.length > 45 ? ' long' : ''); }
    $('sent').textContent = '';
    sent.slice(0, 2).forEach(function (s) { line($('sent'), 'div', s.text, label(s), s.state === 'seen' ? 'seen' : ''); });
    document.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.p === part); });
    $('pic').src = 'img/' + pics[part][0] + '.svg'; $('cap').textContent = pics[part][2]; $('pic').alt = 'A picture from the family: ' + pics[part][1];
  }
  function put(kind, who, text) {
    var s = { kind: kind, who: who, text: text, seen: '', state: 'way', at: now() };
    sent.unshift(s); draw();
    setTimeout(function () {
      s.state = 'on'; asking.push(s); draw();
      tell('On her screen: ' + who + '. ' + text + ' Button: I saw it.');
      if (!thanks) { $('saw').focus({ preventScroll: true }); reveal($('tablet')); }
    }, 500);
  }
  $('send').addEventListener('click', function () { var t = $('say').value.trim().replace(/\s+/g, ' '); if (t) { put('message', 'From Emma', t); $('say').value = ''; } else $('say').focus(); });
  $('remind').addEventListener('click', function () { put('reminder', 'Reminder, ' + clock(now()), 'Trash goes out tonight'); });
  $('saw').addEventListener('click', function () {
    var a = asking.shift(); if (!a) return;
    a.seen = clock(now()); a.state = 'seen'; thanks = true; $('told').textContent = a.kind === 'message' ? a.who.slice(5) + ' will see that you saw it' : ''; draw();
    $('ask').focus({ preventScroll: true });
    tell('Her screen says: Thank you. Your phone shows: Seen at ' + a.seen + '.');
    setTimeout(function () {
      var here = document.activeElement === $('ask') || document.activeElement === document.body;
      thanks = false; draw();
      if (!here) return;
      if (asking.length) $('saw').focus({ preventScroll: true }); else { $('send').focus({ preventScroll: true }); reveal($('phone')); }
    }, 2000);
  });
  $('parts').addEventListener('click', function (e) { if (e.target.dataset.p) { $('hero').classList.add('live'); part = e.target.dataset.p; draw(); } });
  draw();
})();
