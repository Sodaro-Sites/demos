/* Pibby's Handyman demo — Sodaro Sites */
(() => {
  let lang = 'en';
  const ES = window.I18N_ES || {};
  const tr = t => (lang === 'es' && ES[t]) ? ES[t] : t;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = i => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i}</svg>`;

  /* ---------- Services (from public listings) ---------- */
  const SERVICES = [
    { id: 'carp', name: 'Carpentry', d: 'Doors, shelving, framing, closets and custom woodwork.', i: '<path d="M3 21l7-7M14 4l6 6-8 8-6-6z"/><path d="M12 6l6 6"/>' },
    { id: 'floor', name: 'Flooring', d: 'Vinyl plank, laminate and hardwood installed clean and level.', i: '<path d="M3 3h18v18H3z"/><path d="M3 9h9M12 3v6M3 15h18M9 15v6M15 9v6M12 9h9"/>' },
    { id: 'paint', name: 'Painting', d: 'Interior walls, ceilings, trim and doors with sharp, clean lines.', i: '<rect x="3" y="3" width="15" height="6" rx="1"/><path d="M18 6h3v5h-9v3"/><rect x="10" y="14" width="4" height="7" rx="1"/>' },
    { id: 'dry', name: 'Drywall', d: 'New drywall, patches, holes and cracks, finished smooth.', i: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M8 4v16M3 12h5M14 10l3 3M17 10l-3 3"/>' },
    { id: 'trim', name: 'Trim & moldings', d: 'Baseboards, crown molding, door and window casing.', i: '<path d="M3 19h18M3 15h18M5 15V7c3 0 4-2 4-4M19 15V7c-3 0-4-2-4-4"/>' },
    { id: 'rail', name: 'Handrails', d: 'Stair railings and handrails installed solid and safe.', i: '<path d="M3 20l18-12M5 19V12M9 16.5V9.5M13 14V7M17 11.5V5"/>' },
    { id: 'tile', name: 'Tile', d: 'Backsplashes, bathroom floors and walls.', i: '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>' },
    { id: 'fix', name: 'Repairs & odd jobs', d: 'The list of small fixes that never seems to get done.', i: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>' }
  ];
  const svcName = id => SERVICES.find(s => s.id === id).name;
  $('#svc-grid').innerHTML = SERVICES.map(s => `<li><button type="button" class="svc" data-est="${s.id}">${svg(s.i)}<h3>${s.name}</h3><p>${s.d}</p><span class="go">Get an estimate</span></button></li>`).join('');
  $('#foot-svcs').innerHTML = SERVICES.slice(0, 6).map(s => `<li>${s.name}</li>`).join('');
  $('#f-svcs').innerHTML = SERVICES.map(s => `<label><input type="checkbox" value="${s.id}"><span>${svg(s.i)}${s.name}</span></label>`).join('');

  /* ---------- Hero to-do list ---------- */
  const TODO = [
    ['Patch the hole in the hallway wall', 'dry'],
    ['Paint the kids\' bedroom', 'paint'],
    ['Fix the loose stair railing', 'rail'],
    ['New floors in the basement', 'floor'],
    ['Replace the old baseboards', 'trim']
  ];
  const tick = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 17l7 7L28 5"/></svg>';
  $('#todo-list').innerHTML = TODO.map(([t, id]) => `<li><button type="button" data-est="${id}" data-note="${t}"><span class="box">${tick}</span><span class="label">${t}</span></button></li>`).join('');
  const items = $$('#todo-list button');
  if (reduce) { items[0].classList.add('done'); items[1].classList.add('done'); }
  else { setTimeout(() => items[0].classList.add('done'), 700); setTimeout(() => items[1].classList.add('done'), 1300); }

  /* ---------- Estimate request ---------- */
  const steps = $$('.bstep'), stepper = $$('.stepper li'), back = $('#b-back'), next = $('#b-next'), err = $('#form-err');
  let cur = 0, photos = [];
  const showStep = n => {
    cur = n;
    steps.forEach((s, i) => s.classList.toggle('on', i === n));
    stepper.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); });
    back.disabled = n === 0;
    next.textContent = n === steps.length - 1 ? 'Send for a free estimate' : 'Next';
    err.textContent = '';
  };
  const renderThumbs = () => {
    $('#thumbs').innerHTML = photos.map((p, i) => `<li><img src="${p}" alt="Photo ${i + 1}"><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join('');
  };
  $('#f-photos').addEventListener('change', e => {
    [...e.target.files].slice(0, 6 - photos.length).forEach(f => photos.push(URL.createObjectURL(f)));
    renderThumbs(); e.target.value = '';
  });
  $('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { photos.splice(+b.dataset.rm, 1); renderThumbs(); } });
  const bad = (el, on) => el.closest('.field').classList.toggle('bad', on);
  const validate = () => {
    if (cur === 0 && !$$('#f-svcs input:checked').length) { err.textContent = 'Pick at least one type of job.'; return false; }
    if (cur === 1 && !$('#f-notes').value.trim() && !photos.length) { err.textContent = 'Add a short description or a photo so Pibby\'s can price it.'; return false; }
    if (cur === 3) {
      const n = $('#f-name'), p = $('#f-phone'), digits = p.value.replace(/\D/g, '');
      bad(n, !n.value.trim()); bad(p, digits.length < 10);
      if (!n.value.trim()) { err.textContent = 'Add your first name.'; n.focus(); return false; }
      if (digits.length < 10) { err.textContent = 'Add a 10-digit mobile number so Pibby\'s can text you the estimate.'; p.focus(); return false; }
    }
    return true;
  };
  back.addEventListener('click', () => cur > 0 && showStep(cur - 1));
  next.addEventListener('click', () => {
    if (!validate()) return;
    if (cur < steps.length - 1) return showStep(cur + 1);
    // Demo: show the text Pibby's would receive. Nothing is sent.
    const jobs = $$('#f-svcs input:checked').map(i => svcName(i.value));
    const notes = $('#f-notes').value.trim(), town = $('#f-town').value.trim();
    $('#pm-text').textContent =
      `${jobs.join(', ')}\n` + (notes ? `"${notes}"\n` : '') +
      `${$('input[name="size"]:checked').value} · ${$('input[name="when"]:checked').value}\n` +
      `${$('#f-name').value.trim()}${town ? ', ' + town : ''} · ${$('#f-phone').value.trim()}` +
      (photos.length ? `\n${photos.length} photo${photos.length > 1 ? 's' : ''} attached` : '') +
      (lang === 'es' ? '\nPrefers Spanish / Prefiere español' : '');
    $('#pm-photos').innerHTML = photos.map(p => `<li><img src="${p}" alt=""></li>`).join('');
    steps.forEach(s => s.classList.remove('on'));
    $('.stepper').hidden = true; $('.bnav').hidden = true; err.textContent = '';
    $('#sent').hidden = false;
    $('#sent').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  const resetForm = () => { $('#booker').reset(); photos = []; renderThumbs(); $('#sent').hidden = true; $('.stepper').hidden = false; $('.bnav').hidden = false; $$('.field.bad').forEach(f => f.classList.remove('bad')); showStep(0); };
  $('#b-again').addEventListener('click', resetForm);
  $('#booker').addEventListener('submit', e => e.preventDefault());
  $('#booker').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next.click(); } });

  // Any service or to-do item pre-fills the estimate
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-est]'); if (!a) return;
    e.preventDefault();
    if (a.closest('#todo-list')) a.classList.add('done');
    if (!$('#sent').hidden) resetForm();
    const box = $(`#f-svcs input[value="${a.dataset.est}"]`); if (box) box.checked = true;
    if (a.dataset.note) $('#f-notes').value = tr(a.dataset.note);
    setTimeout(() => $('#estimate').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), a.closest('#todo-list') && !reduce ? 450 : 0);
  });

  /* ---------- Nav, drawer, progress, sticky bar ---------- */
  const nav = $('.nav'), bar = $('.progress span'), sticky = $('.sticky-book'), pill = $('.demo-pill');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('solid', y > 30);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const b = $('#estimate').getBoundingClientRect();
    sticky.classList.toggle('show', y > innerHeight * .5 && !(b.top < innerHeight * .7 && b.bottom > innerHeight * .3));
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
    $$('.head, .svc-grid, .steps, .booker, .quote, .facts').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- Walkthrough for the pitch ---------- */
  const STEPS = [
    { sel: '.hero', t: 'A real home online', b: 'Right now Pibby\'s only shows up on directory sites. This is a website that\'s his, with his name, his number and a free estimate one tap away.' },
    { sel: '#services', t: 'Every service, clearly shown', b: 'Homeowners see right away that Pibby\'s handles carpentry, floors, painting, drywall and more. Tapping a service starts an estimate.' },
    { sel: '#how', t: 'A simple process', b: 'Three steps that tell the customer exactly what happens next. Less back and forth on the phone.' },
    { sel: '#estimate', t: 'Estimates from photos', b: 'Customers pick the job, snap photos and send. Pibby\'s gets a text with the photos and details, so he can price jobs without driving out first. Requests come in at night and on weekends too.' },
    { sel: '#review', t: 'Reviews that build trust', b: 'His real reviews, shown where new customers see them, with a one-tap link after every job to collect more.' },
    { sel: '#contact', t: 'Call, text or request', b: 'Every way to reach him, one tap each. Built for someone searching "handyman near me" in Islip.' },
    { sel: '.hero', t: 'English and Spanish', b: 'One tap switches the whole site to Spanish, including the estimate form. Spanish-speaking customers are flagged so he knows how to reply.' }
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
    doAttrs(root); root.querySelectorAll('*').forEach(doAttrs);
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
    doTree(document.body);
    try { localStorage.setItem('pibbys-lang', l); } catch (e) {}
  };
  new MutationObserver(ms => { if (lang !== 'es') return; ms.forEach(m => m.addedNodes.forEach(doTree)); })
    .observe(document.body, { childList: true, subtree: true });
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  let start = new URLSearchParams(location.search).get('lang');
  if (!start) { try { start = localStorage.getItem('pibbys-lang'); } catch (e) {} }
  if (start === 'es') setLang('es');
  if (new URLSearchParams(location.search).has('tour')) $('#tour-open').click();
})();
