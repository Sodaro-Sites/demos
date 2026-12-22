/* A small WebGL2 coin: one quad, one analytic cylinder, relief from a packed normal map.
   No libraries. If WebGL is missing the page keeps its still pictures. */
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec2 v;out vec4 o;
uniform mat3 M;uniform vec2 lamp;uniform float lampPow,view,thick,reeds,core,tone,px;
uniform vec3 F0,tarn,edgeCol,coreCol;uniform sampler2D hA,hB;
vec3 tex(sampler2D s,vec2 uv){uv=clamp(uv,.002,.998);float y=(1.-uv.y)/3.;
  return vec3(texture(s,vec2(uv.x,y)).r,texture(s,vec2(uv.x,y+1./3.)).r,texture(s,vec2(uv.x,y+2./3.)).r);}
float box(vec2 p,vec2 h,float b){vec2 q=smoothstep(h+b,h-b,abs(p));return q.x*q.y;}
vec2 pr(vec3 r,vec3 n,vec3 t){vec3 b=cross(n,t);return vec2(dot(r,t),dot(r,b))/max(dot(r,n),.05);}
vec3 env(vec3 r,float b){
  vec3 c=mix(vec3(.015,.025,.05),vec3(.34,.37,.42),smoothstep(-.9,1.,r.y*.6+r.z*.35));
  vec3 n=normalize(vec3(-.62,.66,.78));vec3 t=normalize(cross(vec3(0,1,0),n));
  if(dot(r,n)>.05){vec2 p=pr(r,n,t);float bars=1.-.8*(smoothstep(.035+b*.6,.0,abs(p.x-.17))+smoothstep(.035+b*.6,.0,abs(p.x+.17))+smoothstep(.035+b*.6,.0,abs(p.y)))*(1.-smoothstep(.0,.35,b));
    c+=vec3(3.5,3.3,2.95)*box(p,vec2(.52,.46),.03+b)*max(bars,0.);}
  n=normalize(vec3(.95,-.05,.45));t=normalize(cross(vec3(0,1,0),n));
  if(dot(r,n)>.05)c+=vec3(.62,.86,1.25)*box(pr(r,n,t),vec2(.34,1.2),.12+b);
  n=normalize(vec3(.15,-.85,.55));t=vec3(1,0,0);
  if(dot(r,n)>.05)c+=vec3(1.15,.80,.50)*box(pr(r,n,t),vec2(1.1,.22),.12+b);
  vec3 l=normalize(vec3(lamp,1.));float a=max(dot(r,l),0.);
  c+=vec3(1.5,1.42,1.28)*lampPow*exp((a-1.)/(.03+b*.10));
  return c;}
bool hit(vec3 ro,vec3 rd,out vec3 P,out vec3 N,out int face){
  float best=1e9;face=0;float z=sign(ro.z)*thick;
  float t=(z-ro.z)/rd.z;vec3 q=ro+rd*t;if(t>0.&&dot(q.xy,q.xy)<1.){best=t;P=q;N=vec3(0,0,sign(z));face=z>0.?1:2;}
  float a=dot(rd.xy,rd.xy),b=dot(ro.xy,rd.xy),c=dot(ro.xy,ro.xy)-1.,h=b*b-a*c;
  if(h>0.&&a>1e-6){t=(-b-sqrt(h))/a;q=ro+rd*t;if(t>0.&&t<best&&abs(q.z)<thick){best=t;P=q;N=vec3(q.xy,0);face=3;}}
  return best<1e8;}
void main(){
  vec3 eye=vec3(0,0,6.);float cov=0.;vec3 P,N;int f=0;vec3 rd0=normalize(vec3(v*view,0)-eye);
  vec3 ro=eye*M;vec3 BP,BN;int bf=0;
  for(int i=0;i<4;i++){vec2 j=vec2(float(i&1)-.5,float(i>>1)-.5)*px*.9;vec3 rd=normalize(vec3((v+j)*view,0)-eye)*M;
    if(hit(ro,rd,P,N,f)){cov+=.25;BP=P;BN=N;bf=f;}}
  if(cov==0.){o=vec4(0);return;}
  P=BP;N=BN;vec3 n=N,base=F0;float cav=1.,r=length(P.xy),rough=.10;
  if(bf==3){float a=atan(P.y,P.x);float w=clamp(1.-px*reeds*.35,0.,1.);
    float s=sin(a*reeds);n=normalize(vec3(P.xy+vec2(-P.y,P.x)*cos(a*reeds)*.75*w*step(1.,reeds),P.z/thick*.35));
    cav=mix(.8,.62+.38*(s*.5+.5),w*step(1.,reeds));float k=smoothstep(core+.08,core-.04,abs(P.z/thick));
    base=mix(edgeCol,coreCol,k*step(.001,core));rough=.20;}
  else{vec2 uv=bf==1?P.xy:vec2(P.x,-P.y);vec3 T=bf==1?tex(hA,uv*.488+.5):tex(hB,uv*.488+.5);
    vec2 g=(T.xy-.5)*2.;float nz=sqrt(max(1.-dot(g,g),.05));vec2 dish=uv*.085*r;g+=dish;
    n=normalize(bf==1?vec3(g,nz):vec3(g.x,-g.y,-nz));cav=T.z;
    if(tone>0.){float q=smoothstep(.42,1.,r+.08*sin(atan(uv.y,uv.x)*2.+1.));
      vec3 c=mix(vec3(1.,.86,.62),vec3(.93,.62,.60),smoothstep(.25,.6,q));c=mix(c,vec3(.50,.62,.92),smoothstep(.6,1.,q));base*=mix(vec3(1),c,q*tone);}
    float m=clamp(cav*1.12,0.,1.);base=mix(tarn,base,m);}
  vec3 wn=M*n;vec3 R=reflect(rd0,wn);
  float fr=pow(1.-clamp(-dot(rd0,wn),0.,1.),5.);
  vec3 L=env(R,rough)*.62+env(normalize(R+wn*.35),.55)*.52;
  float ao=mix(.45,1.,smoothstep(.15,.75,cav));
  vec3 c=L*mix(base,vec3(1),fr*.6)*ao;
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
  o=vec4(c,1.)*cov;}`;
export const qx=a=>[Math.sin(a/2),0,0,Math.cos(a/2)],qy=a=>[0,Math.sin(a/2),0,Math.cos(a/2)],qz=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
export const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export function slerp(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(x=>-x);d=-d}
  if(d>.9995){const q=a.map((x,i)=>x+(b[i]-x)*t),l=Math.hypot(...q);return q.map(x=>x/l)}
  const o=Math.acos(d),s=Math.sin(o);return a.map((x,i)=>(x*Math.sin((1-t)*o)+b[i]*Math.sin(t*o))/s)}
const mat=q=>{const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)])};
/* z of the coin's own face in view space: + means heads is towards you */
export const facing=q=>1-2*(q[0]*q[0]+q[1]*q[1]);
const clampd=r=>Math.min(Math.max(r,1.5),2);
export class Coin{
  constructor(cv,opt={}){
    const gl=this.gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:!!opt.keep});if(!gl)throw Error('no webgl2');
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    const p=this.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link');
    gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    this.u={};for(const n of['M','lamp','lampPow','view','thick','reeds','core','tone','px','F0','tarn','edgeCol','coreCol','hA','hB'])this.u[n]=gl.getUniformLocation(p,n);
    gl.uniform1i(this.u.hA,0);gl.uniform1i(this.u.hB,1);this.tx=[gl.createTexture(),gl.createTexture()];
    this.cv=cv;this.q=[0,0,0,1];this.lamp=[-.2,.3];this.lampPow=.5;
    this.look={F0:[.95,.93,.89],tarn:[.13,.11,.10],edgeCol:[.90,.88,.84],coreCol:[.9,.88,.84],core:0,reeds:150,thick:.075,tone:.42,view:1.16,...opt.look};
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.dead=true;opt.lost&&opt.lost()});
  }
  texture(i,src,w,h){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tx[i]);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);}
  draw(){if(this.dead)return;const gl=this.gl,cv=this.cv,d=clampd(window.devicePixelRatio||1),w=Math.max(2,Math.round(cv.clientWidth*d));if(cv.width!==w){cv.width=w;cv.height=w}
    gl.viewport(0,0,w,w);const u=this.u,k=this.look;gl.uniformMatrix3fv(u.M,false,mat(this.q));gl.uniform2fv(u.lamp,this.lamp);gl.uniform1f(u.lampPow,this.lampPow);
    for(const n of['view','thick','reeds','core','tone'])gl.uniform1f(u[n],k[n]);for(const n of['F0','tarn','edgeCol','coreCol'])gl.uniform3fv(u[n],k[n]);
    gl.uniform1f(u.px,2/w);gl.drawArrays(gl.TRIANGLES,0,3);}
}
const load=s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>i.decode?i.decode().then(()=>y(i),()=>y(i)):y(i);i.onerror=n;i.src=s});
export{load};
