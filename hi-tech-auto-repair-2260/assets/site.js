/* Hi-Tech Auto Repair demo — Sodaro Sites */
(() => {
  // Shop phone: fill in once confirmed, e.g. '+16315551234'. Until then call buttons point to the Visit section.
  const PHONE = '+16315337007';
  const PHONE_LABEL = '(631) 533-7007';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let lang = 'en';
  const ES = window.I18N_ES || {};
  const tr = t => (lang === 'es' && ES[t]) ? ES[t] : t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = (inner, vb = '0 0 24 24') => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  /* ---------- Phone wiring ---------- */
  $$('[data-call]').forEach(a => {
    if (PHONE) { a.href = 'tel:' + PHONE; if (a.hasAttribute('data-call-text')) a.textContent = PHONE_LABEL; }
  });

  /* ---------- Services ---------- */
  const SERVICES = [
    { id: 'diag', name: 'Diagnostics & check engine', d: 'Computer diagnostics to find the real cause of a warning light or problem.', i: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 12l3-3 2 2 4-4"/><path d="M9 20h6M12 16v4"/>' },
    { id: 'brakes', name: 'Brakes', d: 'Pads, rotors, calipers and brake lines. Squeals, grinding and soft pedals.', i: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M4.5 8.5A9 9 0 0 1 8.5 4.5"/>' },
    { id: 'oil', name: 'Oil change & maintenance', d: 'Oil, filters, fluids and scheduled maintenance to keep it running right.', i: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>' },
    { id: 'tires', name: 'Tires & alignment', d: 'Mounting, balancing, flat repair and alignment when it pulls to one side.', i: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>' },
    { id: 'susp', name: 'Suspension & steering', d: 'Shocks, struts, ball joints and tie rods. Clunks, bounces and loose steering.', i: '<path d="M12 2v3M12 19v3M7 5h10L7 8h10L7 11h10L7 14h10L7 17h10"/>' },
    { id: 'elec', name: 'Battery & electrical', d: 'Batteries, alternators, starters and wiring. No-starts and dim lights.', i: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5M17 7V5M13 10l-3 4h4l-3 4"/>' },
    { id: 'ac', name: 'AC & heating', d: 'AC recharge and repair, heater cores and blower motors.', i: '<path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 3.5l3 2 3-2M9 20.5l3-2 3 2"/>' },
    { id: 'engine', name: 'Engine & cooling', d: 'Leaks, overheating, belts, hoses, water pumps and engine repair.', i: '<path d="M4 10h3V7h8v3h3l2 2v5h-2l-2 2H8l-2-2H4z"/><path d="M10 7V5h4v2"/>' }
  ];
  const svcName = id => SERVICES.find(s => s.id === id).name;
  $('#svc-grid').innerHTML = SERVICES.map(s => `<li><button type="button" class="svc" data-book-svc="${s.id}">${svg(s.i)}<h3>${s.name}</h3><p>${s.d}</p><span class="go">Request this</span></button></li>`).join('');
  $('#foot-svcs').innerHTML = SERVICES.slice(0, 6).map(s => `<li>${s.name}</li>`).join('');

  /* ---------- Symptom finder (general guidance) ---------- */
  const U = { red: ['urg-red', 'Stop driving and call'], amber: ['urg-amber', 'Get it checked soon'], green: ['urg-green', 'Book when it suits you'] };
  const SYMPTOMS = {
    'Noises': [
      ['Squealing or grinding when I brake', 'Worn brake pads', 'A squeal is usually the wear indicator telling you pads are low. Grinding often means metal on metal, which damages rotors fast.', 'amber', 'brakes'],
      ['Clunk going over bumps', 'Worn suspension parts', 'Usually a worn sway bar link, ball joint, strut mount or control arm bushing.', 'amber', 'susp'],
      ['Squeal from under the hood at startup', 'Loose or worn belt', 'The serpentine belt may be slipping. If it breaks, you can lose charging and power steering.', 'amber', 'engine'],
      ['Humming that gets louder with speed', 'Wheel bearing or tire wear', 'Often a failing wheel bearing, or tires that have worn unevenly.', 'amber', 'tires'],
      ['Clicking when I turn', 'CV joint', 'A clicking sound on sharp turns usually points to a worn CV axle joint.', 'amber', 'susp']
    ],
    'Smells': [
      ['Sweet, syrupy smell', 'Coolant leak', 'Coolant leaking from a hose, radiator or heater core. Watch the temperature gauge.', 'amber', 'engine'],
      ['Burning oil smell', 'Oil leak onto hot parts', 'Oil dripping onto the exhaust. Common culprits are valve cover or oil pan gaskets.', 'amber', 'engine'],
      ['Rotten eggs', 'Catalytic converter or fuel mix', 'A sulfur smell can mean the catalytic converter is struggling or the engine is running rich.', 'amber', 'diag'],
      ['Raw gasoline smell', 'Possible fuel leak', 'Fuel leaks are a fire risk. Don\'t keep driving it. Have it looked at right away.', 'red', 'diag']
    ],
    'How it drives': [
      ['Steering wheel shakes when braking', 'Warped rotors', 'Uneven rotors make the wheel shake under braking. Usually fixed with new rotors and pads.', 'amber', 'brakes'],
      ['Car pulls to one side', 'Alignment or tire pressure', 'Check tire pressure first. If it still pulls, it likely needs an alignment.', 'green', 'tires'],
      ['Vibration at highway speed', 'Wheel balance', 'Most often an out-of-balance tire. A quick balance usually solves it.', 'green', 'tires'],
      ['Brake pedal feels soft or sinks', 'Brake fluid or hydraulic issue', 'A spongy or sinking pedal can mean air in the lines or a leak. This is a safety issue.', 'red', 'brakes']
    ],
    'Won\'t start': [
      ['Clicks but won\'t crank', 'Battery or starter', 'A weak battery or a failing starter. A battery test tells which.', 'amber', 'elec'],
      ['Cranks but won\'t start', 'Fuel or ignition', 'The engine turns over but doesn\'t catch. Often fuel delivery, spark or a sensor.', 'amber', 'diag'],
      ['Completely dead, no lights', 'Battery or connection', 'A dead battery or a loose or corroded terminal. A jump may get you to the shop.', 'amber', 'elec']
    ]
  };
  const cats = Object.keys(SYMPTOMS);
  let dxCat = cats[0], dxPick = null;
  $('#dx-cats').innerHTML = cats.map((c, i) => `<button role="tab" aria-selected="${i === 0}" data-cat="${c}">${c}</button>`).join('');
  const renderDx = () => {
    $('#dx-opts').innerHTML = SYMPTOMS[dxCat].map((s, i) => `<li><button type="button" aria-pressed="${dxPick === i}" data-i="${i}">${s[0]}</button></li>`).join('');
    const r = $('#dx-result');
    if (dxPick === null) { r.innerHTML = '<p class="dx-empty">Choose a symptom to see what it could mean.</p>'; return; }
    const [q, what, why, u, svcId] = SYMPTOMS[dxCat][dxPick];
    r.innerHTML = `<div class="pop"><span class="urg ${U[u][0]}">${U[u][1]}</span><h3>Likely: ${what}</h3><p>${why}</p><p class="dx-meta">Service: <strong>${svcName(svcId)}</strong></p><a class="btn btn-sig" href="#book" data-book-svc="${svcId}" data-book-note="${q}">Get this checked</a></div>`;
  };
  $('#dx-cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; dxCat = b.dataset.cat; dxPick = null; $$('#dx-cats button').forEach(x => x.setAttribute('aria-selected', x === b)); renderDx(); });
  $('#dx-opts').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; dxPick = +b.dataset.i; renderDx(); if (innerWidth < 1000) $('#dx-result').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); });
  renderDx();

  /* ---------- Warning lights ---------- */
  const VB = '0 0 40 36';
  const LIGHTS = [
    { id: 'cel', name: 'Check engine', c: 'amber', svc: 'diag', i: '<path d="M6 10h6v-4h12v4h6l4 4h4v-3h4v14h-4v-3h-4l-4 6H14l-4-4H6v-4H2v-6h4z"/>', t: 'Steady: the engine computer has logged a fault, from a loose gas cap to a failing sensor. Get it scanned soon. Flashing: a serious misfire that can damage the catalytic converter. Ease off and get it in right away.' },
    { id: 'oil', name: 'Oil pressure', c: 'red', svc: 'oil', i: '<path d="M2 14l6-4h10l4 4 14-4-10 14H8L2 20z"/><path d="M38 16c0 3-2 5-2 5s-2-2-2-5 2-5 2-5 2 2 2 5z"/>', t: 'The engine isn\'t getting enough oil pressure. Pull over safely and shut it off. Driving on low oil pressure can ruin an engine in minutes.' },
    { id: 'bat', name: 'Battery / charging', c: 'red', svc: 'elec', i: '<rect x="2" y="8" width="36" height="20" rx="2"/><path d="M8 8V4h6v4M26 8V4h6v4M8 18h7M29 15v7M25.5 18.5h7"/>', t: 'The charging system isn\'t keeping up, often the alternator or belt. The car is running on battery alone and may die soon.' },
    { id: 'temp', name: 'Engine temperature', c: 'red', svc: 'engine', i: '<path d="M20 2v20M20 6h7M20 11h7M20 16h7"/><circle cx="20" cy="25" r="4"/><path d="M4 32c4-3 8 3 12 0s8 3 12 0 8 3 12 0"/>', t: 'The engine is overheating. Pull over and turn it off. Don\'t open the radiator cap while it\'s hot.' },
    { id: 'brake', name: 'Brake system', c: 'red', svc: 'brakes', i: '<circle cx="20" cy="17" r="11"/><path d="M6 6a18 18 0 0 0 0 22M34 6a18 18 0 0 1 0 22M20 10v8"/><circle cx="20" cy="23" r="1"/>', t: 'Check that the parking brake is fully released. If it stays on, brake fluid may be low or there\'s a hydraulic problem. Get it checked before driving far.' },
    { id: 'tpms', name: 'Tire pressure', c: 'amber', svc: 'tires', i: '<path d="M8 6c-6 8-6 16 0 24h24c6-8 6-16 0-24"/><path d="M4 30h32M20 10v9"/><circle cx="20" cy="24" r="1"/>', t: 'One or more tires is low. Check pressures and fill to the number on the door sticker. If it comes back, there may be a slow leak.' },
    { id: 'abs', name: 'ABS', c: 'amber', svc: 'brakes', i: '<circle cx="20" cy="18" r="12"/><path d="M6 7a18 18 0 0 0 0 22M34 7a18 18 0 0 1 0 22"/><text x="20" y="22" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" stroke="none" font-family="Arial">ABS</text>', t: 'Anti-lock braking is off, usually a wheel speed sensor. Normal brakes still work, but they won\'t pulse in a hard stop.' },
    { id: 'bag', name: 'Airbag', c: 'red', svc: 'elec', i: '<circle cx="13" cy="7" r="3"/><path d="M11 12l-2 9h5M11 12h6l3 9"/><circle cx="28" cy="18" r="7"/><path d="M6 30h28"/>', t: 'The airbag system found a fault and may not deploy in a crash. Safe to drive carefully, but get it checked soon.' }
  ];
  const COL = { red: 'var(--red)', amber: 'var(--sig)' };
  $('#wl-grid').innerHTML = LIGHTS.map(l => `<li><button type="button" class="wl-btn" style="--c:${COL[l.c]}" aria-pressed="false" data-wl="${l.id}">${svg(l.i, VB).replace('stroke-width="1.8"', 'stroke-width="2.4"')}<span>${l.name}</span></button></li>`).join('');
  const showLight = id => {
    const l = LIGHTS.find(x => x.id === id);
    $$('.wl-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.wl === id));
    $('#wl-detail').innerHTML = `<div class="pop"><span class="urg ${l.c === 'red' ? 'urg-red' : 'urg-amber'}">${l.c === 'red' ? 'Red: pull over soon' : 'Amber: get it looked at'}</span><h3>${l.name} light</h3><p>${l.t}</p><a class="btn btn-sig" href="#book" data-book-svc="${l.svc}" data-book-note="${l.name} light is on">Get this checked</a></div>`;
  };
  $('#wl-grid').addEventListener('click', e => { const b = e.target.closest('[data-wl]'); if (b) { showLight(b.dataset.wl); if (innerWidth < 1000) $('#wl-detail').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); } });

  /* ---------- Hero dashboard: bulb check on load ---------- */
  const needle = $('.needle'), fill = $('.gauge-fill'), status = $('.cluster-status'), wls = $$('.cluster .wl');
  const setGauge = p => { needle.setAttribute('transform', `rotate(${p * 180})`); fill.style.strokeDashoffset = 100 - p * 100; };
  const runCheck = () => {
    if (reduce) { setGauge(.18); $('.wl-keep').classList.add('lit'); status.textContent = 'CHECK ENGINE'; return; }
    wls.forEach(w => w.classList.add('lit'));
    const t0 = performance.now(), D = 1600;
    const tick = t => {
      const k = Math.min(1, (t - t0) / D);
      const p = k < .5 ? (1 - Math.pow(1 - k * 2, 3)) : 1 - (1 - Math.pow(1 - (k - .5) * 2, 3)) * .82;
      setGauge(p);
      if (k < 1) requestAnimationFrame(tick);
      else {
        wls.filter(w => !w.classList.contains('wl-keep')).forEach((w, i) => setTimeout(() => w.classList.remove('lit'), 120 * i));
        setTimeout(() => { status.textContent = 'CHECK ENGINE'; status.style.fill = 'var(--sig)'; }, 800);
      }
    };
    requestAnimationFrame(tick);
  };
  setGauge(0);
  setTimeout(runCheck, 500);
  $('#cluster-msg').innerHTML = 'Check engine light on? <a href="#lights" data-open-light="cel">See what it means</a>.';
  document.addEventListener('click', e => { const a = e.target.closest('[data-open-light]'); if (a) showLight(a.dataset.openLight); });

  /* ---------- Booking request ---------- */
  const yearSel = $('#f-year'), makeSel = $('#f-make');
  const now = new Date();
  yearSel.innerHTML = '<option value="">Year</option>' + Array.from({ length: 33 }, (_, i) => now.getFullYear() + 1 - i).map(y => `<option>${y}</option>`).join('');
  const MAKES = ['Acura', 'Audi', 'BMW', 'Buick', 'Cadillac', 'Chevrolet', 'Chrysler', 'Dodge', 'Ford', 'GMC', 'Honda', 'Hyundai', 'Infiniti', 'Jeep', 'Kia', 'Lexus', 'Lincoln', 'Mazda', 'Mercedes-Benz', 'Mini', 'Mitsubishi', 'Nissan', 'Ram', 'Subaru', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo', 'Other'];
  makeSel.innerHTML = '<option value="">Make</option>' + MAKES.map(m => `<option>${m}</option>`).join('');
  $('#f-svcs').innerHTML = SERVICES.map(s => `<label><input type="checkbox" value="${s.id}"><span>${s.name}</span></label>`).join('') + '<label><input type="checkbox" value="unsure"><span>Not sure, need a look</span></label>';
  const dayOpts = [];
  for (let d = 1; dayOpts.length < 6; d++) { const x = new Date(now); x.setDate(now.getDate() + d); if (x.getDay() !== 0) dayOpts.push(x); }
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1).replace(/\.$/, '');
  const renderDays = () => {
    const sel = ($('input[name="day"]:checked') || {}).value;
    const loc = lang === 'es' ? 'es-US' : 'en-US';
    $('#f-days').innerHTML = dayOpts.map((x, i) => {
      const on = sel ? sel === x.toDateString() : i === 0;
      const md = lang === 'es' ? `${x.getDate()} ${x.toLocaleDateString(loc, { month: 'short' }).replace(/\.$/, '')}` : x.toLocaleDateString(loc, { month: 'short', day: 'numeric' });
      return `<label><input type="radio" name="day" value="${x.toDateString()}" ${on ? 'checked' : ''}><span>${i === 0 ? 'Tomorrow' : cap(x.toLocaleDateString(loc, { weekday: 'short' }))}<strong>${md}</strong></span></label>`;
    }).join('');
  };
  renderDays();

  const steps = $$('.bstep'), stepper = $$('.stepper li'), back = $('#b-back'), next = $('#b-next'), err = $('#form-err');
  let cur = 0;
  const showStep = n => {
    cur = n;
    steps.forEach((s, i) => s.classList.toggle('on', i === n));
    stepper.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); });
    back.disabled = n === 0;
    next.textContent = n === steps.length - 1 ? 'Send request' : 'Next';
    err.textContent = '';
  };
  const bad = (el, on) => el.closest('.field').classList.toggle('bad', on);
  const validate = () => {
    if (cur === 0) {
      const miss = [yearSel, makeSel, $('#f-model')].filter(el => !el.value.trim());
      [yearSel, makeSel, $('#f-model')].forEach(el => bad(el, !el.value.trim()));
      if (miss.length) { err.textContent = 'Add the year, make and model so the shop knows what\'s coming in.'; miss[0].focus(); return false; }
    }
    if (cur === 1 && !$$('#f-svcs input:checked').length && !$('#f-notes').value.trim()) { err.textContent = 'Pick at least one service, or describe the problem.'; return false; }
    if (cur === 3) {
      const n = $('#f-name'), p = $('#f-phone'); const digits = p.value.replace(/\D/g, '');
      bad(n, !n.value.trim()); bad(p, digits.length < 10);
      if (!n.value.trim()) { err.textContent = 'Add your first name.'; n.focus(); return false; }
      if (digits.length < 10) { err.textContent = 'Add a 10-digit mobile number so the shop can text you back.'; p.focus(); return false; }
    }
    return true;
  };
  back.addEventListener('click', () => cur > 0 && showStep(cur - 1));
  next.addEventListener('click', () => {
    if (!validate()) return;
    if (cur < steps.length - 1) return showStep(cur + 1);
    // Demo: build the text the shop would receive. Nothing is sent.
    const svcs = $$('#f-svcs input:checked').map(i => i.value === 'unsure' ? 'Not sure, needs a look' : svcName(i.value));
    const day = dayOpts.find(x => x.toDateString() === $('input[name="day"]:checked').value);
    const notes = $('#f-notes').value.trim();
    $('#pm-text').textContent =
      `${$('#f-year').value} ${$('#f-make').value} ${$('#f-model').value.trim()}\n` +
      `${svcs.join(', ') || 'See notes'}\n` +
      (notes ? `"${notes}"\n` : '') +
      `${day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}, ${$('input[name="tod"]:checked').value.toLowerCase()} · ${$('input[name="drop"]:checked').value.toLowerCase()}\n` +
      `${$('#f-name').value.trim()} · ${$('#f-phone').value.trim()}` +
      (lang === 'es' ? '\nPrefers Spanish / Prefiere español' : '');
    steps.forEach(s => s.classList.remove('on'));
    $('.stepper').hidden = true; $('.bnav').hidden = true; err.textContent = '';
    $('#sent').hidden = false;
    $('#sent').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  $('#b-again').addEventListener('click', () => {
    $('#booker').reset(); $('#sent').hidden = true; $('.stepper').hidden = false; $('.bnav').hidden = false;
    $$('.field.bad').forEach(f => f.classList.remove('bad')); showStep(0);
  });
  $('#booker').addEventListener('submit', e => e.preventDefault());
  $('#booker').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next.click(); } });

  // Any "request this / get this checked" link pre-fills the form
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-book-svc]'); if (!a) return;
    e.preventDefault();
    if (!$('#sent').hidden) $('#b-again').click();
    const box = $(`#f-svcs input[value="${a.dataset.bookSvc}"]`); if (box) box.checked = true;
    if (a.dataset.bookNote) $('#f-notes').value = tr(a.dataset.bookNote);
    $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Nav, drawer, progress, sticky bar ---------- */
  const nav = $('.nav'), bar = $('.progress span'), sticky = $('.sticky-book'), pill = $('.demo-pill');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('solid', y > 30);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const b = $('#book').getBoundingClientRect();
    const inBook = b.top < innerHeight * .7 && b.bottom > innerHeight * .3;
    sticky.classList.toggle('show', y > innerHeight * .5 && !inBook);
    pill.classList.toggle('away', y > innerHeight * .4);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  const menuBtn = $('.menu-btn'), drawer = $('#drawer');
  const setDrawer = open => { menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', tr(open ? 'Close menu' : 'Open menu')); drawer.hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; };
  menuBtn.addEventListener('click', () => setDrawer(drawer.hidden));
  $$('#drawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));

  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.head, .svc-grid, .dx, .wl-layout, .booker, .rev-demo, .visit-info').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- Walkthrough for the pitch ---------- */
  const STEPS = [
    { sel: '.hero', t: 'Looks like a real shop online', b: 'Right now Hi-Tech barely shows up online. This first screen says "professional, local, easy to deal with" in two seconds, with Request Service one tap away.' },
    { sel: '#services', t: 'Every service, one tap to book', b: 'Customers see what you fix. Tapping any service starts a request with it already filled in.' },
    { sel: '#diagnose', t: 'Turns "something\'s wrong" into a booking', b: 'People search "car grinding when braking" all the time. This tool answers them in plain English, then sends them straight to a request. It\'s the feature most shop websites don\'t have.' },
    { sel: '#lights', t: 'Warning light guide', b: 'The most common panicked search. Red or amber, what it means, and a button to get it checked at Hi-Tech.' },
    { sel: '#book', t: 'Booking, made easy', b: 'Four quick screens: car, problem, day, name. The shop gets a text with everything it needs before calling back. Fewer phone calls during the workday, and requests come in at 11pm too.' },
    { sel: '#reviews', t: 'Reviews that build trust', b: 'As reviews come in on Google, they show up here, and customers get a one-tap link to leave one after every job.' },
    { sel: '#visit', t: 'Find, call, drive over', b: 'Tap for directions or to call. Built for someone searching "mechanic near me" in Islip on their phone.' },
    { sel: '.hero', t: 'Built for phones', b: 'Most customers will find you on a phone. Everything works on mobile, including a Request Service button that follows them down the page.' }
  ];
  const tour = $('#tour'); let ti = 0;
  const paint = () => {
    const s = STEPS[ti];
    $('#tour-count').textContent = `${ti + 1} of ${STEPS.length}`;
    $('#tour-title').textContent = s.t; $('#tour-body').textContent = s.b;
    $('#tour-prev').disabled = ti === 0;
    $('#tour-next').textContent = ti === STEPS.length - 1 ? 'Finish' : 'Next';
    $$('.tour-spot').forEach(el => el.classList.remove('tour-spot'));
    const el = $(s.sel); el.classList.add('tour-spot');
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  const closeTour = () => { tour.hidden = true; pill.hidden = false; $$('.tour-spot').forEach(el => el.classList.remove('tour-spot')); };
  $('#tour-open').addEventListener('click', () => { ti = 0; tour.hidden = false; pill.hidden = true; paint(); });
  $('#tour-prev').addEventListener('click', () => { if (ti > 0) { ti--; paint(); } });
  $('#tour-next').addEventListener('click', () => { if (ti < STEPS.length - 1) { ti++; paint(); } else closeTour(); });
  $('#tour-close').addEventListener('click', closeTour);
  $('#drawer-tour').addEventListener('click', () => { setDrawer(false); $('#tour-open').click(); });

  /* ---------- English / Spanish ---------- */
  const norm = t => t.replace(/\s+/g, ' ').trim();
  const lookup = key => ES[key] || (/^\d+ of \d+$/.test(key) ? key.replace(' of ', ' de ') : null);
  const ORIG = new WeakMap(), ORIG_ATTR = new WeakMap();
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const skip = el => !el || el.closest('script,style,svg,[data-no-i18n]');
  const doText = n => {
    if (skip(n.parentElement)) return;
    if (!ORIG.has(n)) ORIG.set(n, n.nodeValue);
    const en = ORIG.get(n), key = norm(en);
    if (!key) return;
    let out = en;
    if (lang === 'es') { const t = lookup(key); if (t) out = en.match(/^\s*/)[0] + t + en.match(/\s*$/)[0]; }
    if (n.nodeValue !== out) n.nodeValue = out;
  };
  const doAttrs = el => {
    if (skip(el)) return;
    let o = ORIG_ATTR.get(el);
    if (!o) { o = {}; ATTRS.forEach(a => el.hasAttribute(a) && (o[a] = el.getAttribute(a))); ORIG_ATTR.set(el, o); }
    for (const a in o) { const t = lang === 'es' ? lookup(norm(o[a])) : null; el.setAttribute(a, t || o[a]); }
  };
  const doTree = root => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    root.querySelectorAll('*').forEach(doAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) doText(n);
  };
  const META = { title: document.title, desc: $('meta[name="description"]').content };
  const setLang = l => {
    lang = l;
    document.documentElement.lang = l;
    document.title = l === 'es' ? (ES[META.title] || META.title) : META.title;
    $('meta[name="description"]').content = l === 'es' ? (ES[META.desc] || META.desc) : META.desc;
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
    renderDays();
    doTree(document.body);
    try { localStorage.setItem('ht-lang', l); } catch (e) {}
  };
  new MutationObserver(ms => { if (lang !== 'es') return; ms.forEach(m => m.addedNodes.forEach(doTree)); })
    .observe(document.body, { childList: true, subtree: true });
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  let start = new URLSearchParams(location.search).get('lang');
  if (!start) { try { start = localStorage.getItem('ht-lang'); } catch (e) {} }
  if (start === 'es') setLang('es');
  if (new URLSearchParams(location.search).has('tour')) $('#tour-open').click();
})();
