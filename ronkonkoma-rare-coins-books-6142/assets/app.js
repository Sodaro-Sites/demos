import{Coin,load,qx,qy,qz,qm,slerp,facing}from'./coin.js?v=3';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const I=[0,0,0,1],BACK=qx(Math.PI),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const seen=(el,fn)=>{new IntersectionObserver(e=>fn(e[0].isIntersecting),{rootMargin:'80px'}).observe(el)};

/* ---------- hours, in the shop's own time zone ---------- */
{const H={1:[630,1020],2:[630,1020],3:[630,1020],4:[630,1020],5:[630,1020],6:[660,900]},N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 const t=m=>{const h=Math.floor(m/60),n=m%60;return(h%12||12)+(n?':'+String(n).padStart(2,'0'):'')+(h<12?' AM':' PM')};
 const tick=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'long',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const d=N.indexOf(p.weekday),m=+p.hour*60+ +p.minute,h=H[d];let a,b;
  if(h&&m>=h[0]&&m<h[1]){a='Open now';b=`until ${t(h[1])} today.`}
  else if(h&&m<h[0]){a='Opens today';b=`at ${t(h[0])}.`}
  else{let k=1;while(!H[(d+k)%7])k++;a='Closed now.';b=`Opens ${k===1?'tomorrow':N[(d+k)%7]} at ${t(H[(d+k)%7][0])}.`}
  $$('[data-open]').forEach(e=>{e.innerHTML=`<b>${a}</b> ${b} Hours as listed online.`});
  $$('#hours tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d))};
 try{tick();setInterval(tick,6e4)}catch{}}

/* ---------- the shop medal ---------- */
const hero=$('.hero'),toss=$('#toss'),shadow=$('.shadow'),landed=$('#landed');
let side='heads',flips=0,same=0,medal=null;
const say=s=>{side=s;hero.dataset.side=s;landed.innerHTML=s==='heads'?'<b>Heads.</b> <a href="#cases">See coins</a>':'<b>Tails.</b> <a href="#cases" data-open-item="books">See books</a>'};
let flight=null,drag=null,vel=0,lean=[0,0],aim=[0,0],q=I,near=true,run=0,last=0,settle=0,idle=0;
const rest=()=>side==='heads'?I:BACK;
function flip(to){
  if(flight)return;
  if(!to){to=Math.random()<.5?'heads':'tails';if(!flips)to='tails';if(to===side){if(same)to=side==='heads'?'tails':'heads'}same=to===side?1:0}
  flips++;
  if(!medal||calm.matches){say(to);if(medal){q=rest();wake()}return}
  const odd=to!==side;flight={t:0,n:odd?7:6,to,from:q};wake()}
function frame(now){
  run=0;const dt=Math.min(.04,(now-last)/1000||.016);last=now;let live=false,h=0;
  for(let i=0;i<2;i++){const d=aim[i]-lean[i];lean[i]+=d*Math.min(1,dt*7);if(Math.abs(d)>.0015)live=true}
  if(flight){flight.t+=dt/1.25;const t=Math.min(1,flight.t),e=t<.86?t/.86:1;h=4*e*(1-e);
    const a=flight.n*Math.PI*(1-Math.pow(1-e,1.35));q=qm(qm(qz(Math.sin(e*Math.PI)*.22),qx(-a)),flight.from);
    if(t>=.86)settle=1;if(t>=1||e>=1){q=flight.to==='heads'?I:BACK;say(flight.to);flight=null;settle=1}live=true}
  else if(drag){live=true}
  else{ if(Math.abs(vel)>.4){q=qm(qy(vel*dt),q);vel*=Math.pow(.08,dt);live=true;if(Math.abs(vel)<=.4){vel=0;const s=facing(q)>=0?'heads':'tails';if(s!==side)say(s)}}
    else{const r=rest(),d=Math.abs(q[0]*r[0]+q[1]*r[1]+q[2]*r[2]+q[3]*r[3]);if(d<.99999){q=slerp(q,r,Math.min(1,dt*6));live=true}else q=r}}
  let wob=I;if(settle>0){settle=Math.max(0,settle-dt*1.5);const w=settle*settle*.2,p=(1-settle)*26;wob=qm(qx(Math.cos(p)*w),qy(Math.sin(p)*w));live=true}
  if(!calm.matches&&!drag&&!flight){idle+=dt;if(near)live=true}
  const sx=calm.matches?0:Math.sin(idle*.55)*.13,sy=calm.matches?0:Math.cos(idle*.41)*.08;
  medal.q=qm(qm(qm(qy(lean[0]*.42+sx-.06),qx(-lean[1]*.36+sy+.08)),wob),q);medal.lamp=[lean[0]*.7-.1,lean[1]*.7+.3];medal.draw();
  toss.style.transform=h?`translateY(${-h*34}%) scale(${1+h*.12})`:'';shadow.style.setProperty('--h',h.toFixed(3));
  if(live&&near&&!document.hidden)wake()}
function wake(){if(!run&&medal){last=last&&performance.now()-last<100?last:performance.now();run=requestAnimationFrame(frame)}}
$('#flip').onclick=()=>flip();
$$('[data-flip]').forEach(b=>b.onclick=()=>{if(b.dataset.flip!==side)flip(b.dataset.flip);else flip(side==='heads'?'tails':'heads')});
{let x0=0,y0=0,lx=0,lt=0,moved=0;
 toss.addEventListener('pointerdown',e=>{if(e.button)return;x0=lx=e.clientX;y0=e.clientY;lt=e.timeStamp;moved=0;vel=0;if(medal&&!flight){drag=e.pointerId;wake()}});
 addEventListener('pointermove',e=>{if(drag===e.pointerId){const w=toss.clientWidth*.42,dx=e.clientX-lx;moved=Math.max(moved,Math.hypot(e.clientX-x0,e.clientY-y0));if(moved>5){q=qm(qy(dx/w),q);vel=.7*vel+.3*(dx/w)/Math.max(.004,(e.timeStamp-lt)/1000)}lx=e.clientX;lt=e.timeStamp}
  else if(e.pointerType==='mouse'&&near&&medal&&!calm.matches){const r=toss.getBoundingClientRect();aim=[clamp((e.clientX-r.left-r.width/2)/r.width,-1,1),clamp(-(e.clientY-r.top-r.height/2)/r.height,-1,1)];wake()}},{passive:true});
 const end=e=>{if(drag!==e.pointerId){if(!medal&&e.type==='pointerup'&&toss.contains(e.target)&&Math.hypot(e.clientX-x0,e.clientY-y0)<8)flip();return}drag=null;
  if(e.type==='pointerup'&&moved<8){vel=0;flip()}else{vel=clamp(vel,-16,16);if(e.timeStamp-lt>90||calm.matches)vel=0;if(Math.abs(vel)<=.4){vel=0;const s=facing(q)>=0?'heads':'tails';if(s!==side)say(s)}}wake()};
 addEventListener('pointerup',end);addEventListener('pointercancel',end)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();chip&&chip.wake()}});
addEventListener('resize',()=>{wake();chip&&chip.wake()});
const boot=async()=>{try{const c=new Coin($('#coin'),{lost(){hero.classList.remove('live');medal=null}});const[a,b]=await Promise.all([load('assets/tx-heads.webp'),load('assets/tx-tails.webp')]);c.texture(0,a);c.texture(1,b);medal=c;q=rest();seen(toss,v=>{near=v;if(v)wake()});last=performance.now();frame(last);hero.classList.add('live')}catch(e){hero.classList.remove('live')}};
(window.requestIdleCallback||(f=>setTimeout(f,60)))(boot,{timeout:400});

/* ---------- pick a piece up ---------- */
const PIECES={
 us:{t:'U.S. coins',i:['us',.27,.31],b:`<p>Cents, nickels, dimes, quarters, halves and silver dollars, for the album you're filling or the one you were handed.</p><dl><dt>The date and the mint mark</dt><dd>A small letter can matter as much as the year: S for San Francisco, D for Denver, O for New Orleans, CC for Carson City.</dd><dt>The high points</dt><dd>Wear shows first where the design stands tallest. That's where a grade begins.</dd></dl><p class="cap">Pictured: a wheat-ear cent (1909 to 1958), a shield nickel (1866 to 1883) and a wreath dime.</p>`,a:['Check a date','#silver']},
 world:{t:'World and ancient coins',i:['world',.33,.36],b:`<p>Coins from other countries and other centuries, including some struck by hand with a hammer.</p><dl><dt>Uneven is normal</dt><dd>Ancient coins were struck one at a time. An off-center design or a ragged edge is how they were made.</dd><dt>Leave the crust</dt><dd>The dark or green surface on old bronze is patina. Scrubbing it off can't be undone.</dd></dl><p class="cap">Pictured: an owl after the silver coins of ancient Athens, and Chinese cash with a hole for stringing them on a cord.</p>`},
 metals:{t:'Silver and gold',i:['metals',.5,.35],b:`<p>Bars, rounds and bullion coins, to buy or to sell.</p><dl><dt>Find the stamp</dt><dd>999 means 99.9% pure. 925 or &ldquo;sterling&rdquo; means 92.5% silver.</dd><dt>Mind the ounce</dt><dd>Metal is sold by the troy ounce, about 31.1 grams. A kitchen ounce is about 28.3, so a kitchen scale will mislead you.</dd></dl><p class="cap">Pictured: a ten-ounce silver bar and two gold rounds.</p>`},
 books:{t:'Rare books',i:['books',.52,.72],b:`<p>Old and uncommon books share the shop with the coins, so there's a shelf to browse while someone else looks at the cases.</p><dl><dt>Start at the title page</dt><dd>The date, the publisher and any note about the edition are usually there or on the back of that page.</dd><dt>Check that it's all there</dt><dd>Maps, plates and the original dust jacket count for a lot. Keep loose pieces with the book.</dd></dl><p class="cap">Pictured: three leather bindings with gilt spines.</p>`},
 media:{t:'Cards, comics, records',i:['media',.7,.62],b:`<p>Not everything worth collecting is metal. Cards, comics, records and old paper turn up here too.</p><dl><dt>Corners and covers</dt><dd>Sharp corners on a card and a comic cover that's still firmly attached make a real difference. Never tape a tear.</dd><dt>Keep the sleeve</dt><dd>A record's sleeve and inserts matter as much as the disc.</dd></dl><p class="cap">Pictured: made-up examples, drawn for this site.</p>`},
 tin:{t:'The coffee can',i:['tin',.42,.7],b:`<p>Every family has one: a can, a jar or a cigar box of coins nobody has sorted. You don't have to know what's in it.</p><dl><dt>Pull the old ones</dt><dd>Set aside dimes, quarters and halves dated 1964 or earlier. Those are 90% silver.</dd><dt>Then stop</dt><dd>No washing, no polishing. Bring the rest as it is.</dd></dl><p class="cap">Pictured: cents, nickels, dimes and a few Chinese cash.</p>`,a:['Check a date','#silver']}};
const keys=Object.keys(PIECES),dlg=$('#piece'),glass=$('#glass'),loupe=$('#loupe'),pimg=$('#piece-img');let cur='us',L=[.5,.5],LT=[.5,.5],lr=0;const Z=2.1;
const place=()=>{const w=glass.clientWidth,h=glass.clientHeight,s=Math.max(w,h),d=loupe.offsetWidth,ox=(s-w)/2,oy=(s-h)/2,x=L[0]*w,y=L[1]*h;loupe.style.transform=`translate(${x}px,${y}px)`;loupe.style.backgroundSize=`${s*Z}px ${s*Z}px`;loupe.style.backgroundPosition=`${d/2-(x+ox)*Z}px ${d/2-(y+oy)*Z}px`};
const glide=()=>{lr=0;let go=false;for(let i=0;i<2;i++){const d=LT[i]-L[i];L[i]+=calm.matches?d:d*.28;if(Math.abs(d)>.0008)go=true}place();if(go)lr=requestAnimationFrame(glide)};
const moveTo=(x,y)=>{LT=[clamp(x,.04,.96),clamp(y,.04,.96)];if(!lr)lr=requestAnimationFrame(glide)};
function show(k){cur=k;const p=PIECES[k],src=`assets/${p.i[0]}.webp`;$('#piece-h').textContent=p.t;$('#piece-body').innerHTML=p.b;pimg.src=`assets/${p.i[0]}-s.webp`;loupe.style.backgroundImage=`url(assets/${p.i[0]}-s.webp)`;
  load(src).then(()=>{if(cur===k){pimg.src=src;loupe.style.backgroundImage=`url(${src})`}},()=>{});
  $('#piece-acts').innerHTML=(p.a?`<a class="btn navy" href="${p.a[1]}" data-close>${p.a[0]}</a>`:'')+`<a class="btn copper" href="tel:+16313791768"><svg aria-hidden="true"><use href="#i-phone"/></svg>Ask the shop</a>`;
  dlg.scrollTop=0;$('.notes').scrollTop=0;L=[p.i[1]+.14,p.i[2]+.1];moveTo(p.i[1],p.i[2])}
function openPiece(k){document.documentElement.style.overflow='hidden';dlg.showModal?dlg.showModal():dlg.setAttribute('open','');show(k);glass.focus({preventScroll:true})}
const closePiece=()=>dlg.close?dlg.close():dlg.removeAttribute('open');
dlg.addEventListener('close',()=>{document.documentElement.style.overflow='';const b=$(`[data-item=${cur}]`);b&&b.focus({preventScroll:true})});
$('#tray').addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(b)openPiece(b.dataset.item)});
landed.addEventListener('click',e=>{const a=e.target.closest('[data-open-item]');if(a){e.preventDefault();openPiece(a.dataset.openItem)}});
$('#shut').onclick=closePiece;dlg.addEventListener('click',e=>{if(e.target===dlg)closePiece();const a=e.target.closest('[data-close]');if(a){e.preventDefault();closePiece();setTimeout(()=>$(a.getAttribute('href')).scrollIntoView(),30)}});
$('#pnext').onclick=()=>show(keys[(keys.indexOf(cur)+1)%keys.length]);$('#pprev').onclick=()=>show(keys[(keys.indexOf(cur)+keys.length-1)%keys.length]);
const track=e=>{const r=glass.getBoundingClientRect(),lift=e.pointerType==='touch'?56:0;moveTo((e.clientX-r.left)/r.width,(e.clientY-r.top-lift)/r.height)};
glass.addEventListener('pointerdown',track);glass.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons||e.pressure)track(e)});
glass.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();moveTo(LT[0]+d[0]*.05,LT[1]+d[1]*.05)}});
new ResizeObserver(place).observe(glass);

/* ---------- is it silver? ---------- */
const M={silver:{F0:[.96,.94,.90],tarn:[.15,.13,.12],e:[.93,.91,.87],c:'#f4f7fa'},bronze:{F0:[.80,.43,.26],tarn:[.13,.05,.025],e:[.72,.38,.23],c:'#a9643a'},steel:{F0:[.60,.63,.67],tarn:[.13,.14,.16],e:[.55,.58,.62],c:'#8b98a6'},brass:{F0:[.86,.58,.28],tarn:[.14,.08,.03],e:[.78,.5,.24],c:'#bd8a45'},zinc:{F0:[.97,.55,.35],tarn:[.2,.07,.03],e:[.95,.52,.33],c:'#d07a4c'},nickel:{F0:[.70,.67,.62],tarn:[.13,.12,.11],e:[.66,.63,.58],c:'#9d9a94'},war:{F0:[.80,.79,.77],tarn:[.10,.10,.11],e:[.74,.73,.71],c:'#dfe6ee'},clad:{F0:[.76,.74,.71],tarn:[.13,.12,.11],e:[.72,.70,.67],k:[.86,.44,.26],core:.46,c:'#b97f5c'},forty:{F0:[.90,.88,.83],tarn:[.14,.12,.10],e:[.88,.86,.81],k:[.78,.68,.56],core:.42,c:'#c3d0df'},gold:{F0:[.93,.72,.36],tarn:[.17,.10,.03],e:[.88,.66,.32],k:[.86,.48,.28],core:.3,c:'#cfa653'}};
const none=(t,p)=>({m:'none',t,p});
const NOT='None were struck for circulation with this date. If yours really says this, show it to the shop: it could be a commemorative, a foreign coin or a copy.';
const SP=' Some collector proofs from San Francisco are silver, so look for a mirror finish and an S.';
const K={
 penny:{mm:19.05,reed:0,word:'ONE CENT',from:1866,r:[[1866,1942,'bronze','Bronze','About 95% copper. No silver, but plenty of dates and mint marks worth checking.'],[1943,1943,'steel','Zinc-coated steel','The wartime penny, and it sticks to a magnet. A few 1943 cents were struck in copper by mistake and are famous rarities. Most copper-colored ones are plated steel, so try the magnet first.'],[1944,1946,'brass','Brass','Struck largely from metal recovered from shell cases. A handful of 1944 cents were made on leftover steel blanks, so a grey one is worth showing us.'],[1947,1981,'bronze','95% copper','No silver, but each one is mostly real copper. Wheat ears on the back mean 1958 or earlier.'],[1982,1982,'bronze','Copper or zinc','The mint switched during 1982. Copper ones weigh about 3.1 grams, zinc ones about 2.5.'],[1983,2025,'zinc','Copper-plated zinc','Only the thin outer skin is copper.']]},
 nickel:{mm:21.2,reed:0,word:'FIVE CENTS',from:1866,x:[1922,1932,1933],r:[[1866,1941,'nickel','Copper and nickel','75% copper and 25% nickel, so no silver. Shield, Liberty and Buffalo nickels are collected for their dates.'],[1942,1942,'war','It depends','Nickels changed to 35% silver during 1942. Turn it over: a large P or S above the dome means silver.'],[1943,1945,'war','35% silver','A wartime nickel, with about 0.06 troy ounces of silver. The large P, D or S above the dome is the giveaway.'],[1946,2025,'nickel','Copper and nickel','75% copper and 25% nickel, so no silver.']]},
 dime:{mm:17.9,reed:118,word:'ONE DIME',from:1866,x:[1922,1932,1933],r:[[1866,1964,'silver','90% silver','About 0.07 troy ounces of silver in each one.'],[1965,1991,'clad','No silver','Copper in the middle, copper-nickel on the outside. The copper stripe on the edge gives it away.'],[1992,2025,'clad','No silver','Copper in the middle, with a stripe you can see on the edge.'+SP]]},
 quarter:{mm:24.3,reed:119,word:'QUARTER DOLLAR',from:1866,x:[1922,1931,1933],y:{1975:'No quarters are dated 1975. The ones struck that year carry the double date 1776 to 1976.'},r:[[1866,1964,'silver','90% silver','About 0.18 troy ounces of silver in each one. The edge is silver all the way across.'],[1965,1991,'clad','No silver','Copper in the middle, copper-nickel on the outside. The copper stripe on the edge gives it away.'],[1992,2025,'clad','No silver','Copper in the middle, with a stripe you can see on the edge.'+SP]]},
 half:{mm:30.6,reed:150,word:'HALF DOLLAR',from:1866,x:[1922,1924,1925,1926,1930,1931,1932],y:{1975:'No half dollars are dated 1975. The ones struck that year carry the double date 1776 to 1976.'},r:[[1866,1964,'silver','90% silver','About 0.36 troy ounces of silver in each one. That includes the 1964 Kennedy half.'],[1965,1970,'forty','40% silver','Often missed. These Kennedy halves have a silver skin over a lower-silver middle, about 0.15 troy ounces in all.'],[1971,1991,'clad','No silver','Copper in the middle, with a stripe you can see on the edge.'],[1992,2025,'clad','No silver','Copper in the middle, with a stripe you can see on the edge.'+SP]]},
 dollar:{mm:38.1,reed:180,word:'ONE DOLLAR',from:1866,y:{1964:'The mint struck silver dollars dated 1964 but melted them before any were released. If yours says 1964, we would love to see it.',1975:'No dollars are dated 1975. The ones struck that year carry the double date 1776 to 1976.'},g:[[1905,1920],[1929,1933],[1936,1970],[1982,1998]],r:[[1866,1935,'silver','90% silver','About 0.77 troy ounces of silver. Morgan dollars run from 1878 to 1904 plus 1921, and Peace dollars from 1921 to 1935.'],[1936,1978,'clad','Usually no silver','Eisenhower dollars made for spending are copper-nickel. Some collector versions with an S are 40% silver.'],[1979,1999,'clad','No silver','A Susan B. Anthony dollar, copper-nickel over a copper middle.'],[2000,2025,'gold','No gold, no silver','The golden color is manganese brass. A large silver coin with a recent date may be an American Silver Eagle, which is one full troy ounce of silver.']]}};
const cap=s=>s[0].toUpperCase()+s.slice(1);
function look(kind,y){const k=K[kind];if(k.y&&k.y[y])return none(`No ${y} ${kind==='half'?'half dollar':kind}`,k.y[y]);
  if((k.x||[]).includes(y)||(k.g||[]).some(g=>y>=g[0]&&y<=g[1]))return none(`No ${y} ${kind==='half'?'half dollar':kind}`,NOT+(kind==='dollar'&&y>=1986?' A big silver one may be an American Silver Eagle, which is one troy ounce of silver.':''));
  const r=k.r.find(r=>y>=r[0]&&y<=r[1]);return{m:r[2],t:r[3],p:r[4]}}
/* strike a relief on the fly: draw it, soften it, turn slopes into a normal map */
const SZ=512,dc=document.createElement('canvas');dc.width=dc.height=SZ;const dx=dc.getContext('2d',{willReadFrequently:true});
function blur(a,r){const n=SZ,b=new Float32Array(n*n),w=2*r+1;for(let y=0;y<n;y++){let s=0,o=y*n;for(let x=-r;x<=r;x++)s+=a[o+clamp(x,0,n-1)];for(let x=0;x<n;x++){b[o+x]=s/w;s+=a[o+Math.min(n-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
  const c=new Float32Array(n*n);for(let x=0;x<n;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[clamp(y,0,n-1)*n+x];for(let y=0;y<n;y++){c[y*n+x]=s/w;s+=b[Math.min(n-1,y+r+1)*n+x]-b[Math.max(0,y-r)*n+x]}}return c}
function strike(year,word){const c=SZ/2,R=SZ*.488;dx.fillStyle='#000';dx.fillRect(0,0,SZ,SZ);dx.fillStyle=dx.strokeStyle='#fff';dx.textAlign='center';dx.textBaseline='middle';
  dx.lineWidth=SZ*.02;dx.beginPath();dx.arc(c,c,R-SZ*.012,0,7);dx.stroke();
  dx.font=`800 ${SZ*.265}px Besley, Georgia, serif`;dx.fillText(year,c,c+SZ*.012);
  dx.font=`700 ${SZ*.066}px Besley, Georgia, serif`;const rr=R-SZ*.082;const arc=(t,mid,dir)=>{const sp=SZ*.014,w=[...t].map(ch=>dx.measureText(ch).width+sp),tot=w.reduce((a,b)=>a+b,0);let a=mid-dir*tot/2/rr;[...t].forEach((ch,i)=>{const h=a+dir*w[i]/2/rr;dx.save();dx.translate(c+rr*Math.cos(h),c+rr*Math.sin(h));dx.rotate(h+dir*Math.PI/2);dx.fillText(ch,0,0);dx.restore();a+=dir*w[i]/rr})};
  arc(word,-Math.PI/2,1);arc('UNITED STATES',Math.PI/2,-1);
  for(const s of[0,Math.PI])for(let i=-2;i<=2;i++){const h=s+i*.085;dx.beginPath();dx.arc(c+rr*Math.cos(h),c+rr*Math.sin(h),SZ*(i?.006:.0105),0,7);dx.fill()}
  const px=dx.getImageData(0,0,SZ,SZ).data,h=new Float32Array(SZ*SZ);for(let i=0;i<h.length;i++)h[i]=px[i*4]/255;
  const s=blur(blur(h,1),2),w=blur(s,7),out=new Uint8Array(SZ*SZ*3),n=SZ*SZ;
  for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const i=y*SZ+x,gx=(s[y*SZ+Math.min(SZ-1,x+1)]-s[y*SZ+Math.max(0,x-1)])*3.1,gy=(s[Math.min(SZ-1,y+1)*SZ+x]-s[Math.max(0,y-1)*SZ+x])*3.1,l=Math.hypot(gx,gy,1);
    out[i]=127.5-gx/l*127.5;out[n+i]=127.5+gy/l*127.5;out[2*n+i]=clamp(.70+(s[i]-w[i])*.75,0,1)*255}
  return out}
let chip=null,kind='quarter',year=1964,edgeOn=false,struckKey='';
const hole=$('#hole'),range=$('#range'),yin=$('#year'),verdict=$('#verdict');
class Chip{constructor(){this.c=new Coin($('#struck'),{look:{tone:0,view:1.12},lost(){hole.parentElement.parentElement.classList.add('flatmode');chip=null}});this.a=0;this.spin=0;this.v=false;this.key='';seen(hole,v=>{this.v=v;if(v)this.wake()})}
  set(){const r=look(kind,year);if(r.m!=='none'){const m=M[r.m];Object.assign(this.c.look,{F0:m.F0,tarn:m.tarn,edgeCol:m.e,coreCol:m.k||m.e,core:m.core||0,reeds:K[kind].reed,thick:.085});
      const k=kind+year;if(k!==this.key){this.key=k;const t=strike(String(year),K[kind].word);this.c.texture(0,t,SZ,SZ*3);this.c.texture(1,t,SZ,SZ*3)}
      const g=kind+r.m;if(g!==this.g){if(this.g&&!calm.matches)this.spin=1;this.g=g}}this.wake()}
  wake(){if(!this.r)this.r=requestAnimationFrame(n=>this.f(n))}
  f(n){this.r=0;const dt=Math.min(.04,(n-(this.l||n))/1000||.016);this.l=n;const to=edgeOn?1:0,d=to-this.a;this.a+=calm.matches?d:d*Math.min(1,dt*7);let live=Math.abs(d)>.002;
    if(this.spin>0){this.spin=Math.max(0,this.spin-dt*1.35);live=true}const s=1-Math.pow(1-(1-this.spin),1),e=this.spin>0?this.spin*this.spin*(3-2*this.spin):0;
    this.t=(this.t||0)+(calm.matches?0:dt);if(this.v&&!calm.matches)live=true;
    this.c.q=qm(qy(Math.sin(this.t*.6)*.16*(1-this.a)-.08+this.a*.12),qx(-e*Math.PI*2+.1-this.a*1.24+Math.cos(this.t*.5)*.05));this.c.lamp=[-.15,.35+this.a*.2];this.c.draw();if(live&&this.v&&!document.hidden)this.wake()}}
function paintEras(){const k=K[kind],a=k.from,b=2026,st=[];for(let y=a;y<b;y++){const r=look(kind,y),c=r.m==='none'?'#10233f':M[r.m].c,p=(y-a)/(b-a)*100,z=(y+1-a)/(b-a)*100;if(st.length&&st.at(-1)[0]===c)st.at(-1)[2]=z;else st.push([c,p,z])}
  $('#eras').style.background=`linear-gradient(90deg,${st.map(s=>`${s[0]} ${s[1].toFixed(2)}% ${s[2].toFixed(2)}%`).join(',')})`;range.min=a;$('#lo').textContent=a}
function update(from){const r=look(kind,year);if(from!=='type')yin.value=year;range.value=year;range.setAttribute('aria-valuetext',`${year}, ${r.t}`);verdict.innerHTML=`<h3>${r.t}</h3><p>${r.p}</p>`;hole.classList.toggle('none',r.m==='none');$('#edge').disabled=r.m==='none';$('#edge').style.visibility=r.m==='none'?'hidden':'';
  hole.style.transform=`scale(${.76+.24*(K[kind].mm-17.9)/20.2})`;const f=$('.flat');f.textContent=year;if(r.m!=='none')f.style.backgroundColor=M[r.m].c==='#b97f5c'?'#b4b2ae':M[r.m].c;$('#down').disabled=year<=K[kind].from;$('#up').disabled=year>=2025;
  $('#add').textContent=r.m==='none'?'Add it anyway':'Add it to my list';if(chip)chip.set()}
$$('[name=kind]').forEach(i=>i.onchange=()=>{kind=i.value;paintEras();update()});
range.oninput=()=>{year=+range.value;update()};
yin.oninput=()=>{yin.value=yin.value.replace(/\D/g,'');const y=+yin.value;if(y>=K[kind].from&&y<=2025){year=y;update('type')}};yin.onfocus=()=>yin.select();
yin.onblur=()=>{const y=+yin.value;if(y&&y!==year)year=clamp(y,K[kind].from,2025);update()};yin.onkeydown=e=>{if(e.key==='Enter')yin.blur();if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();year=clamp(year+(e.key==='ArrowUp'?1:-1),K[kind].from,2025);update()}};
for(const[id,d]of[['#down',-1],['#up',1]]){const b=$(id);let t,u;const go=()=>{year=clamp(year+d,K[kind].from,2025);update()};const stop=()=>{clearTimeout(t);clearInterval(u)};b.onclick=go;b.onpointerdown=()=>{t=setTimeout(()=>{u=setInterval(go,70)},420)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.oncontextmenu=e=>e.preventDefault()}
$('#edge').onclick=e=>{edgeOn=!edgeOn;e.currentTarget.setAttribute('aria-pressed',edgeOn);e.currentTarget.textContent=edgeOn?'Look at the face':'Look at the edge';if(chip)chip.wake()};
$('[name=kind][value=quarter]').checked=true;paintEras();update();
{let done=false;const go=async()=>{if(done)return;done=true;try{await Promise.race([document.fonts.load('800 40px Besley'),new Promise(r=>setTimeout(r,1500))]);chip=new Chip;chip.set()}catch{$('#checker').classList.add('flatmode')}};new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();go()}},{rootMargin:'500px'}).observe(hole)}

/* ---------- the book ---------- */
{const book=$('#book'),S=$$('.spread',book),wrap=$('.leaves',book),prev=$('#prev'),next=$('#next'),wide=matchMedia('(min-width:760px)');let i=0,busy=false;
 const label=()=>{prev.disabled=i===0;next.disabled=i===S.length-1;$('#where').textContent=`Page ${i+1} of ${S.length}`;S.forEach((s,j)=>{s.classList.toggle('on',j===i);s.style.cssText=''})};
 function go(d){const j=i+d;if(busy||j<0||j>=S.length)return;const a=S[i],b=S[j],T={duration:760,easing:'cubic-bezier(.45,.05,.25,1)',fill:'both'};
  if(calm.matches||!a.animate){i=j;return label()}busy=true;b.classList.add('on');a.style.zIndex=2;b.style.zIndex=1;const fin=()=>{busy=false;i=j;label()};
  if(wide.matches){a.style.clipPath=d>0?'inset(0 50% 0 0)':'inset(0 0 0 50%)';const l=document.createElement('div');l.className='leaf'+(d<0?' back':'');l.setAttribute('aria-hidden','true');l.inert=true;l.append($(d>0?'.r':'.l',a).cloneNode(true),$(d>0?'.l':'.r',b).cloneNode(true));wrap.append(l);$$('.pg',l).forEach(x=>x.animate([{filter:'brightness(1)'},{filter:'brightness(.78)'},{filter:'brightness(1)'}],{duration:760}));
   l.animate([{transform:'rotateY(0deg)'},{transform:`rotateY(${d>0?-180:180}deg)`}],T).finished.then(()=>{l.remove();fin()},fin)}
  else{const o=d>0?a:b;if(d<0){b.style.zIndex=3}const k=[{transform:'rotateY(0)',opacity:1},{transform:'rotateY(-62deg)',opacity:1,offset:.7},{transform:'rotateY(-96deg)',opacity:0}];const an=o.animate(d>0?k:k.slice().reverse().map((f,n)=>({transform:f.transform,opacity:f.opacity,offset:[0,.3,1][n]})),{...T,duration:560});an.finished.then(()=>{an.cancel();fin()},fin)}}
 prev.onclick=()=>go(-1);next.onclick=()=>go(1);
 let sx=0,sy=0;wrap.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});wrap.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx;if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(t.clientY-sy))go(dx<0?1:-1)},{passive:true});
 wrap.addEventListener('click',e=>{if(e.target.closest('a')||String(getSelection())||!wide.matches)return;const r=wrap.getBoundingClientRect();go(e.clientX>r.left+r.width/2?1:-1)});
 book.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});label()}

/* ---------- list for the call ---------- */
{const items=[],slip=$('#slip'),copy=$('#copy'),msg=$('#copied');const text=()=>'What I have:\n'+items.map(x=>'• '+x).join('\n');
 const paint=()=>{slip.textContent=items.length?text():'Nothing on the list yet.';copy.disabled=!items.length;msg.textContent=''};
 $('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);const t=b.textContent;on?items.push(t):items.splice(items.indexOf(t),1);paint()};
 $('#add').onclick=e=>{const r=look(kind,year),t=`${year} ${kind==='half'?'half dollar':kind}${r.m==='none'?'':` (${r.t.toLowerCase()})`}`;if(!items.includes(t))items.push(t);paint();const b=e.currentTarget;b.textContent=`On your list (${items.length})`;clearTimeout(b.t);b.t=setTimeout(()=>{b.textContent='Add it to my list'},1800)};
 copy.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(text());ok=true}catch{const a=document.createElement('textarea');a.value=text();a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}msg.textContent=ok?'Copied. Paste it into a text or read it out on the call.':"Couldn't copy. Press and hold the list to select it."}}

/* ---------- phone dock: out of the way on the first screen and at the visit section ---------- */
{const d=$('#dock');let a=true,b=false;const s=()=>d.classList.toggle('up',!a&&!b);new IntersectionObserver(e=>{a=e[0].isIntersecting;s()}).observe($('.say .acts'));new IntersectionObserver(e=>{b=e[0].isIntersecting;s()}).observe($('.where .acts'))}
