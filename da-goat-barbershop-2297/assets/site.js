/* Da Goat Barbershop demo — Sodaro Sites */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CDN = 'https://d2zdpiztbgorvt.cloudfront.net';
  const BOOKSY = {
    willy: 'https://booksy.com/en-us/137704_willy-da-goat-barbershop_barber-shop_30598_islip',
    daniel: 'https://booksy.com/en-us/1051032_daniel-da-goat-barbershop_barber-shop_30598_islip',
    any: 'https://booksy.com/en-us/1384137_da-goat-barbershop_barber-shop_30598_islip'
  };

  /* ---------- Data (verified from Booksy listings) ---------- */
  const SERVICES = [
    { id: 'haircut', cat: 'cuts', name: 'Haircut', desc: 'Fades, tapers and classic cuts.', price: '$40+', time: '30–35 min', by: ['willy', 'daniel'] },
    { id: 'cutbeard', cat: 'cuts beard', name: 'Haircut & Beard', desc: 'Cut plus beard shaped and lined up.', price: '$50+', time: '45–50 min', by: ['willy', 'daniel'] },
    { id: 'lineup', cat: 'cuts', name: 'Line Up', desc: 'Sharp edges between cuts.', price: '$15+', time: '15–20 min', by: ['willy', 'daniel'] },
    { id: 'lineupbeard', cat: 'beard', name: 'Line Up & Beard', desc: 'Edges and beard, cleaned up.', price: '$25+', time: '30 min', by: ['willy'] },
    { id: 'shave', cat: 'beard', name: 'Shave', desc: 'Clean shave.', price: '$25', time: '20 min', by: ['daniel'] },
    { id: 'kids', cat: 'kids', name: 'Kids Haircut (8+)', desc: 'Ages 8 and up. Must be able to sit alone.', price: '$35', time: '30–35 min', by: ['willy', 'daniel'] },
    { id: 'vip', cat: 'premium', name: 'VIP Service', desc: 'Haircut, eyebrow work, exfoliation, 5-minute massage and pigmentation.', price: '$65', time: '1 hr 10 min', by: ['daniel'] },
    { id: 'house', cat: 'premium', name: 'House Call Haircut', desc: 'Daniel comes to you.', price: '$65', time: '45 min', by: ['daniel'] },
    { id: 'housebeard', cat: 'premium beard', name: 'House Call Haircut & Beard', desc: 'Cut and beard, at your place.', price: '$75', time: '1 hr', by: ['daniel'] },
    { id: 'emergency', cat: 'premium', name: 'After-Hours Emergency Cut', desc: 'Outside regular hours. Call or text to arrange.', price: '$100', time: '1 hr', by: ['daniel'] }
  ];
  const BARBER_PRICES = {
    willy: { haircut: ['$40+', '30 min'], cutbeard: ['$50+', '45 min'], lineup: ['$15+', '20 min'], lineupbeard: ['$25+', '30 min'], kids: ['$35', '30 min'] },
    daniel: { haircut: ['$40', '35 min'], cutbeard: ['$50', '50 min'], lineup: ['$15', '15 min'], shave: ['$25', '20 min'], kids: ['$35', '35 min'], vip: ['$65', '1 hr 10 min'], house: ['$65', '45 min'], housebeard: ['$75', '1 hr'], emergency: ['$100', '1 hr'] }
  };
  const NAMES = { willy: 'Willy', daniel: 'Daniel', any: 'the next available barber' };

  const W = id => `${CDN}/region1/us/137704/${id}`;
  const D = id => `${CDN}/region1/us/1051032/${id}`;
  const PHOTOS = [
    { src: W('inspiration/6e6161dadc0840fbbb8fac5d6ff9f8-willy-da-goat-barbershop-inspiration-5e5be69ed15b47cfa44e0845cb361e-booksy.jpeg'), by: 'willy', tall: true },
    { src: D('inspiration/eb359b4476824100aa8355ac7f1450-da-goat-barbershop-inspiration-c466e60408d54899b196f5468b9650-booksy.jpeg'), by: 'daniel' },
    { src: W('inspiration/350bddb93c294da7ae614518e2b1fd-willy-da-goat-barbershop-inspiration-d8dcc923b2f74c649c50ed361e24c2-booksy.jpeg'), by: 'willy' },
    { src: D('inspiration/909523cc8d854ad392c11d084b9db0-da-goat-barbershop-inspiration-9529cc8b47c34eb0b6d1112f9415ad-booksy.jpeg'), by: 'daniel' },
    { src: W('inspiration/9446cb98a3724a228327e8d65526ec-willy-da-goat-barbershop-inspiration-4fe43b37213e4f53986ce78bfe780b-booksy.jpeg'), by: 'willy' },
    { src: D('inspiration/caafbfc7ba774695bcbda2283aa096-da-goat-barbershop-inspiration-ee36280739a04564b8b4b4d01adefb-booksy.jpeg'), by: 'daniel', tall: true },
    { src: W('inspiration/a07f4d9ce9a24dc39c0bbaed14b651-willy-da-goat-barbershop-inspiration-f94588d8621c4aceb65370996558a5-booksy.jpeg'), by: 'willy' },
    { src: D('inspiration/20e75b9c8048459a904663f12af4dd-da-goat-barbershop-inspiration-192f601c214e48878edeef902ed898-booksy.jpeg'), by: 'daniel' },
    { src: W('inspiration/f7676ab2394b49c49338c4978eccd2-willy-da-goat-barbershop-inspiration-c2230439ac5e47e191c0d6d2e0fb81-booksy.jpeg'), by: 'willy' },
    { src: D('inspiration/79ee070bb97c4a418f5b200479dc52-da-goat-barbershop-inspiration-a2deaf1a6017408089dd342e18a8b4-booksy.jpeg'), by: 'daniel' },
    { src: W('review_photos/78c31210a8cf4bedab71b8f2acd0d880.jpeg'), by: 'willy', client: true },
    { src: W('review_photos/4b0f7adf04ca4ee890d6f06084a2f5d3.jpeg'), by: 'willy', client: true },
    { src: W('review_photos/a8311d1a873c431185ff1c9a2b5570b5.jpeg'), by: 'willy', client: true },
    { src: W('review_photos/98423e8992074f20bfedce678ffa91a9.jpeg'), by: 'willy', client: true },
    { src: W('review_photos/2ec525fe96e743ee8b435fc26e8458ba.jpeg'), by: 'willy', client: true },
    { src: W('review_photos/ced4a87d42cb44e7af8c1b82fd65e30b.jpeg'), by: 'willy', client: true }
  ];

  /* ---------- Loader ---------- */
  const done = () => document.documentElement.classList.add('loaded') || document.body.classList.add('loaded');
  window.addEventListener('load', () => setTimeout(done, reduce ? 0 : 650));
  setTimeout(done, 2500); // never hold the page hostage to slow images

  /* ---------- Image fallbacks ---------- */
  const onFail = img => {
    const mode = img.dataset.fallback;
    if (mode === 'hide' || mode === 'initial') img.remove();
  };
  $$('img[data-fallback]').forEach(img => {
    if (img.complete && img.naturalWidth === 0) onFail(img);
    else img.addEventListener('error', () => onFail(img), { once: true });
  });

  /* ---------- Nav, drawer, progress, parallax, sticky bar ---------- */
  const pill = $('.demo-pill'), nav = $('.nav'), bar = $('.progress span'), sticky = $('.sticky-book'), heroImg = $('.hero-img');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('solid', y > 40);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const bookEl = $('#book').getBoundingClientRect();
    const inBook = bookEl.top < innerHeight * .6 && bookEl.bottom > innerHeight * .4;
    sticky.classList.toggle('show', y > innerHeight * .6 && !inBook);
    pill.classList.toggle('away', y > innerHeight * .5);
    if (heroImg && !reduce && y < innerHeight * 1.2 && document.body.classList.contains('loaded')) heroImg.style.translate = `0 ${y * 0.18}px`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  const menuBtn = $('.menu-btn'), drawer = $('#drawer');
  const setDrawer = open => {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setDrawer(drawer.hidden));
  $$('#drawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));

  /* ---------- Services menu ---------- */
  const list = $('#menu-list');
  list.innerHTML = SERVICES.map(s => `
    <li class="menu-item" data-cat="${s.cat}">
      <span class="mi-name">${s.name}<span class="mi-desc">${s.desc} ${s.by.length === 2 ? 'Willy or Daniel' : 'With ' + NAMES[s.by[0]]}.</span></span>
      <span class="mi-price">${s.price}<small>${s.time}</small></span>
      <a class="btn btn-line mi-book" href="#book" data-svc="${s.id}">Book</a>
    </li>`).join('');
  const setTabs = (group, attr, val) => group.forEach(b => b.setAttribute('aria-selected', b.dataset[attr] === val));
  const svcTabs = $$('[data-filter]');
  svcTabs.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter; setTabs(svcTabs, 'filter', f);
    $$('.menu-item').forEach(li => li.hidden = f !== 'all' && !li.dataset.cat.split(' ').includes(f));
  }));

  /* ---------- Gallery + lightbox ---------- */
  const gal = $('#gallery');
  gal.innerHTML = PHOTOS.map((p, i) => `
    <li class="${p.tall ? 'tall' : ''}" data-by="${p.by}">
      <button type="button" data-i="${i}" aria-label="View photo ${i + 1}, ${p.client ? 'client photo' : 'work'} by ${NAMES[p.by]}">
        <img loading="lazy" decoding="async" src="${p.src}" alt="Haircut by ${NAMES[p.by]} at Da Goat Barbershop, Islip">
      </button>
      <span class="g-cap">${NAMES[p.by]}${p.client ? ', client photo' : ''}</span>
    </li>`).join('');
  $$('#gallery img').forEach(img => img.addEventListener('error', () => {
    img.closest('li').remove();
    if (!gal.children.length) gal.innerHTML = '<li class="gallery-empty">Photos are loading from Booksy. Open the barbers\' pages to see their full portfolios.</li>';
  }, { once: true }));
  const galTabs = $$('[data-gf]');
  const filterGallery = f => {
    setTabs(galTabs, 'gf', f);
    $$('#gallery li[data-by]').forEach(li => li.hidden = f !== 'all' && li.dataset.by !== f);
  };
  galTabs.forEach(b => b.addEventListener('click', () => filterGallery(b.dataset.gf)));
  $$('[data-gfilter]').forEach(a => a.addEventListener('click', () => filterGallery(a.dataset.gfilter)));

  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  let cur = 0, lastFocus = null;
  const visible = () => $$('#gallery li[data-by]:not([hidden]) button').map(b => +b.dataset.i);
  const show = i => {
    cur = i; const p = PHOTOS[i];
    lbImg.src = p.src; lbImg.alt = `Haircut by ${NAMES[p.by]} at Da Goat Barbershop`;
    const v = visible(); lbCap.textContent = `${NAMES[p.by]}${p.client ? ', client photo' : ''} · ${v.indexOf(i) + 1} of ${v.length}`;
  };
  const step = d => { const v = visible(); show(v[(v.indexOf(cur) + d + v.length) % v.length]); };
  const openLb = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-close').focus(); };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  gal.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) openLb(+b.dataset.i); });
  $('.lb-close').addEventListener('click', closeLb);
  $('.lb-prev').addEventListener('click', () => step(-1));
  $('.lb-next').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  let tx = null;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); tx = null; });

  /* ---------- Booking helper ---------- */
  const svcBox = $('#opt-svc'), summary = $('#summary'), go = $('#go-book');
  let pick = { barber: null, svc: null };
  const servicesFor = b => b === 'any'
    ? SERVICES.filter(s => s.by.length === 2).map(s => [s.id, s.price, s.time])
    : Object.entries(BARBER_PRICES[b]).map(([id, [p, t]]) => [id, p, t]);
  const renderSvcs = () => {
    const opts = servicesFor(pick.barber);
    if (!opts.some(([id]) => id === pick.svc)) pick.svc = null;
    svcBox.innerHTML = opts.map(([id, p, t]) => {
      const s = SERVICES.find(x => x.id === id);
      return `<label class="opt"><input type="radio" name="svc" value="${id}" ${pick.svc === id ? 'checked' : ''}><span><strong>${s.name}</strong><em>${p} · ${t}</em></span></label>`;
    }).join('');
  };
  const update = () => {
    const ready = pick.barber && pick.svc;
    summary.classList.toggle('ready', !!ready);
    go.classList.toggle('is-disabled', !ready);
    go.setAttribute('aria-disabled', !ready);
    const main = $('.summary-main'), sub = $('.summary-sub');
    if (!pick.barber) { main.textContent = 'Choose a barber and a service'; sub.textContent = 'Your price and time will show here.'; go.href = '#book'; go.removeAttribute('target'); return; }
    if (!pick.svc) { main.textContent = `With ${NAMES[pick.barber]}`; sub.textContent = 'Now pick a service.'; return; }
    const s = SERVICES.find(x => x.id === pick.svc);
    const [p, t] = pick.barber === 'any' ? [s.price, s.time] : BARBER_PRICES[pick.barber][pick.svc];
    main.textContent = `${s.name} with ${NAMES[pick.barber]}`;
    sub.textContent = `${p} · ${t}. Next: choose your time on Booksy.`;
    go.href = BOOKSY[pick.barber]; go.target = '_blank'; go.rel = 'noopener';
    go.textContent = pick.barber === 'any' ? 'See times on Booksy' : `See ${NAMES[pick.barber]}'s times`;
  };
  $('#opt-barber').addEventListener('change', e => { pick.barber = e.target.value; renderSvcs(); update(); });
  svcBox.addEventListener('change', e => { pick.svc = e.target.value; update(); });
  // Any "Book" button that names a service pre-selects it
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-svc]'); if (!a) return;
    const id = a.dataset.svc, s = SERVICES.find(x => x.id === id);
    if (!pick.barber || !s.by.includes(pick.barber)) {
      pick.barber = s.by.length === 2 ? (pick.barber || 'any') : s.by[0];
      $(`#opt-barber input[value="${pick.barber}"]`).checked = true;
    }
    pick.svc = id; renderSvcs(); update();
  });

  /* ---------- Quiet section-head reveals ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
    $$('.head, .feature-cards, .team, .booker, .scores, .visit-info').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- Walkthrough (for presenting to the owner) ---------- */
  const STEPS = [
    { sel: '.hero', t: 'First impression', b: 'Customers decide in seconds. A sharp first screen makes Da Goat look like the premium shop it already is, with Book Appointment one tap away.' },
    { sel: '#services', t: 'Prices up front', b: 'Every service, price and time in one place. It answers the questions people call about, and each row books in one tap.' },
    { sel: '#barbers', t: 'Each barber, featured', b: 'Regulars find their barber instantly. New clients see ratings and specialties, then book straight into that barber\'s calendar.' },
    { sel: '#work', t: 'The work sells itself', b: 'Real cuts from the chair, on display 24/7. This is what turns a Google search into a booking.' },
    { sel: '#book', t: 'Booking, made easy', b: 'Today a new client has to find the right barber\'s page on Booksy. Here it\'s three taps: barber, service, time. Nothing changes for the shop; the site just sends more people into the calendar you already use.' },
    { sel: '#reviews', t: 'Your reputation, front and center', b: 'Hundreds of five-star reviews already exist on Booksy. The site puts them where new customers see them first.' },
    { sel: '#visit', t: 'Call, directions, done', b: 'Tap to call, tap for directions. Built for someone searching "barber near me" in Islip on their phone.' },
    { sel: '.hero', t: 'Built for phones', b: 'Most clients will find you on a phone. Everything here works on mobile, including a Book button that follows them down the page.' }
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
  if (new URLSearchParams(location.search).has('tour')) $('#tour-open').click();
})();
