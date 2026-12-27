/* The spine: 21 rounded blocks on a real curve. It sways a little toward the pointer; a tap on a part fills in the form. */
(function(){
  var S='http://www.w3.org/2000/svg',svg=document.getElementById('svg'),picked=document.getElementById('picked');
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var zones=[['Neck',0,6],['Mid back',6,14],['Lower back',14,19],['Hip',19,21]],V=[],G={};
  function el(n,a,p){var e=document.createElementNS(S,n);for(var k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;}
  function y(i){return 26+i*20+i*i*.42;}
  zones.forEach(function(z){
    var g=el('g',{class:'zone',tabindex:0,role:'button','aria-pressed':'false','aria-label':z[0]},svg),a=y(z[1])-9,b=y(z[2]-1)+27;
    el('rect',{class:'hit',x:20,y:a,width:380,height:b-a,rx:20},g);
    for(var i=z[1];i<z[2];i++){
      var w=i<7?44+i*3:i<19?64+(i-7)*4.4:i===19?132:84,h=i<7?13:i<19?15+(i-7)*.45:i===19?30:22;
      V.push({e:el('rect',{class:'v',width:w,height:h,rx:h/2},g),i:i,w:w,y:i===20?y(20)+16:y(i)});
    }
    var m=(a+b)/2;el('line',{x1:268,x2:290,y1:m,y2:m},g);var t=el('text',{x:298,y:m+6},g);t.textContent=z[0];
    g.addEventListener('click',function(){pick(z[0],true);});
    g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(z[0],true);}});
    G[z[0]]=g;
  });
  function pick(n,from){
    for(var k in G){G[k].classList.toggle('on',k===n);G[k].setAttribute('aria-pressed',k===n);}
    picked.innerHTML='';
    if(G[n]){picked.appendChild(document.createTextNode(n+'. '));var a=document.createElement('a');a.href='#ask';a.textContent='Ask for a time';picked.appendChild(a);}
    else picked.textContent='Tap a part of the spine';
    if(from){var r=document.querySelector('input[name=spot][value="'+n+'"]');if(r)r.checked=true;}
  }
  document.getElementById('chips').addEventListener('change',function(e){pick(e.target.value,false);});
  var sway=0,to=0,raf=0;
  function draw(){V.forEach(function(v){var t=v.i/20,c=Math.sin(t*Math.PI*1.75+.5)*17,x=150+c+sway*Math.sin(t*Math.PI)*26,r=Math.cos(t*Math.PI*1.75+.5)*5+sway*Math.cos(t*Math.PI)*5;
    v.e.setAttribute('transform','translate('+x.toFixed(1)+' '+v.y.toFixed(1)+') rotate('+(-r).toFixed(1)+')');v.e.setAttribute('x',(-v.w/2).toFixed(1));});}
  function step(){sway+=(to-sway)*.12;draw();raf=Math.abs(to-sway)>.004?requestAnimationFrame(step):0;}
  draw();
  if(!calm&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',function(e){to=(e.clientX/innerWidth-.5)*1.6;if(!raf)raf=requestAnimationFrame(step);},{passive:true});

  var form=document.getElementById('form'),err=document.getElementById('err');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var n=form.elements.name,p=form.elements.phone,okN=n.value.trim().length>1,okP=p.value.replace(/\D/g,'').length>=10;
    n.setAttribute('aria-invalid',!okN);p.setAttribute('aria-invalid',!okP);
    err.textContent=!okN?'Add your name so the office knows who to call.':!okP?'Add a phone number with its area code.':'';
    if(!okN||!okP){(okN?p:n).focus();return;}
    var d=document.createElement('div');d.className='done';d.tabIndex=-1;
    d.innerHTML='<h3>That\u2019s how a request looks.</h3><p>This page is a preview, so nothing was sent and nothing was saved. On the finished website this goes straight to the office.</p><p>To reach the office now, call <a href="tel:+15165795602"><b>(516) 579-5602</b></a>.</p>';
    form.replaceChildren(d);d.focus();
  });
  document.getElementById('copy').addEventListener('click',function(){
    var b=this,t='64 Division Ave, Suite 102, Levittown, NY 11756';
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Copied';},function(){b.textContent=t;});
    setTimeout(function(){b.textContent='Copy the address';},2600);
  });
})();
