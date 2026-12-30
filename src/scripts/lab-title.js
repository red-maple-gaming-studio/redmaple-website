// The SPRITE LAB title on the home slide (components/LabTitle.astro). A red quill writes it in ink, the ink breaks into pixels and
// becomes an 8-bit title, the party of four walks over the letters, a small dragon flies off, and the gold title comes back.
// It starts again each time the slide comes, and the slide stays until it is done. Drawn on two canvases over the gold title, which
// is the real text and stays alone until the font is there. With reduced motion: the 8-bit title with the party standing on it.
import { P, DRG } from './scenes/dragon.js';

const box=document.querySelector('[data-lab-title]');
if(box){
const slide=box.closest('[data-slide]'),text=box.querySelector('[data-lab-text]'),base=box.querySelector('[data-lab-base]');
const FONT='900 100px "Grenze Gotisch"',TXT='SPRITE LAB',PADL=20,PADR=230,TOP=170,BOT=24;
const HOLD=2; // seconds the gold title stays before it starts again (the slider usually moves on first)
const dpr=Math.min(2,window.devicePixelRatio||1);
const [tc,sc]=['ltitle__ink','ltitle__sprites'].map(k=>{const c=document.createElement('canvas');c.className=k;c.setAttribute('aria-hidden','true');return c});
const tg=tc.getContext('2d'),sg=sc.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let t0=0,runs=0,S,spx,B,TW,TH,CW,CH,inkCv,pixCv,cells,outl,inkTop,inkBot,gnd,TL,qyS=0,spark=[],uy=[];

const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hash=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
function goldAt(y){const k=(y-TOP)/TH;return k<.18?'#fff0ae':k<.45?'#f4cf5c':k<.75?'#e2a83c':'#bd7a22'}
function mix(a,b,k){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=h(a),Bc=h(b);return 'rgb('+A.map((v,i)=>Math.round(v+(Bc[i]-v)*k)).join(',')+')'}

function restart(){uy=P.map(()=>null);spark=[];t0=performance.now()}
function build(){
 // As large as the gold title in the page, and its letters exactly on that title's letters.
 S=parseFloat(getComputedStyle(text).fontSize);
 const fcss=FONT.replace('100px',S+'px'),m=document.createElement('canvas').getContext('2d');
 m.font=fcss;const mt=m.measureText(TXT);
 spx=S<80?1.5:2;B=S<80?2:4; // sprite pixel and letter pixel
 const asc=Math.ceil(mt.actualBoundingBoxAscent),des=Math.ceil(mt.actualBoundingBoxDescent),L0=mt.actualBoundingBoxLeft;
 TW=Math.ceil(L0+mt.actualBoundingBoxRight);TH=asc+des;
 CW=TW+PADL+PADR;CH=TH+TOP+BOT;
 tc.width=CW*dpr;tc.height=CH*dpr;tc.style.width=CW+'px';tc.style.height=CH+'px';
 const sW=Math.ceil(CW/spx),sH=Math.ceil(CH/spx);
 sc.width=sW;sc.height=sH;sc.style.width=(sW*spx)+'px';sc.style.height=(sH*spx)+'px';
 tc.style.top=sc.style.top=(base.offsetTop+base.offsetHeight-asc-TOP)+'px';tc.style.left=sc.style.left=(-PADL-L0)+'px';
 /* ink layer */
 inkCv=document.createElement('canvas');inkCv.width=CW*dpr;inkCv.height=CH*dpr;
 const ig=inkCv.getContext('2d');ig.scale(dpr,dpr);ig.font=fcss;ig.fillStyle='#efe2c4';ig.fillText(TXT,PADL+L0,TOP+asc);
 /* low-res mask for pixel cells and letter tops */
 const lo=document.createElement('canvas');lo.width=CW;lo.height=CH;const lg=lo.getContext('2d');lg.font=fcss;lg.fillStyle='#fff';lg.fillText(TXT,PADL+L0,TOP+asc);
 const d=lg.getImageData(0,0,CW,CH).data;const al=(x,y)=>(x<0||y<0||x>=CW||y>=CH)?0:d[(y*CW+x)*4+3];
 inkTop=[];inkBot=[];
 for(let x=0;x<CW;x++){let a=-1,b=-1;for(let y=0;y<CH;y++)if(al(x,y)>110){if(a<0)a=y;b=y}inkTop[x]=a<0?null:a;inkBot[x]=b<0?null:b}
 cells=[];const set=new Set();
 for(let y=0;y<CH;y+=B)for(let x=0;x<CW;x+=B){let s=0;for(let yy=0;yy<B;yy++)for(let xx=0;xx<B;xx++)s+=al(x+xx,y+yy);
  if(s/(B*B*255)>.42){cells.push({x,y,h:hash(x,y),h2:hash(y,x)});set.add(x+','+y)}}
 const has=(x,y)=>set.has(x+','+y);
 outl=[];const os=new Set();
 cells.forEach(c=>{c.top=!has(c.x,c.y-B);c.bot=!has(c.x,c.y+B);
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=c.x+i*B,y=c.y+j*B,k=x+','+y;if(!has(x,y)&&!os.has(k)){os.add(k);outl.push({x,y})}}});
 /* finished 8-bit title, cached */
 pixCv=document.createElement('canvas');pixCv.width=CW*dpr;pixCv.height=CH*dpr;
 const pg=pixCv.getContext('2d');pg.scale(dpr,dpr);
 pg.fillStyle='#3a0d08';outl.forEach(o=>pg.fillRect(o.x,o.y,B,B));
 cells.forEach(c=>{pg.fillStyle=c.top?'#fff7d2':c.bot?'#93531a':goldAt(c.y);pg.fillRect(c.x,c.y,B,B)});
 /* ground line along letter tops, in css px */
 const top=[];for(let x=0;x<CW;x++){let v=null;for(let y=0;y<CH;y+=B)if(has(x-x%B,y)){v=y;break}top[x]=(v!=null&&v<TOP+TH*.5)?v:null}
 gnd=top.slice();const x1=PADL,x2=PADL+TW;
 for(let x=x1;x<x2;x++)if(gnd[x]==null){let L=x-1;while(L>=x1&&top[L]==null)L--;let R=x+1;while(R<x2&&top[R]==null)R++;
  if(L>=x1&&R<x2){const k=(x-L)/(R-L);gnd[x]=top[L]+(top[R]-top[L])*k-((R-L)>6?Math.min(18,(R-L)*.6)*Math.sin(Math.PI*k):0)}}
 /* timeline (seconds at 1x) */
 const sp=110,x0=PADL+2,lead0=x0+57*spx,leadEnd=PADL+TW-18*spx,dragX=PADL+TW-44*spx;
 const tS1=5.2,tE=tS1+Math.max(.5,(leadEnd-lead0)/sp);
 const tD=tS1+Math.max(.2,(dragX-26*spx-16*spx-lead0)/sp);
 TL={sp,x0,leadEnd,dragX,tW0:.3,tW1:3.3,tP0:3.4,tP1:4.6,tS:4.7,tS1,tE,tD,T:tE+3.6};
 qyS=TOP+TH/2;restart();
}
function footY(x,w){let m=Infinity;for(let i=Math.round(x+w*.2);i<=x+w*.8;i++){const v=gnd[i];if(v!=null&&v<m)m=v}return m===Infinity?TOP+TH:m}

function quill(x,y,a){
 const s=Math.max(.55,S/90);
 tg.save();tg.globalAlpha=a;tg.translate(x,y);tg.rotate(.55);tg.scale(s,s);
 tg.shadowColor='rgba(0,0,0,.45)';tg.shadowBlur=8;tg.shadowOffsetY=4;
 const fg=tg.createLinearGradient(-12,-100,12,-34);fg.addColorStop(0,'#e0313a');fg.addColorStop(1,'#7e0f16');
 tg.fillStyle=fg;tg.beginPath();tg.moveTo(0,-32);tg.quadraticCurveTo(-17,-58,-9,-96);tg.quadraticCurveTo(-3,-110,4,-107);tg.quadraticCurveTo(17,-72,0,-32);tg.fill();
 tg.shadowColor='transparent';
 tg.strokeStyle='rgba(60,0,8,.55)';tg.lineWidth=1;for(let i=0;i<9;i++){const yy=-40-i*7;tg.beginPath();tg.moveTo(0,yy);tg.lineTo(-9+(i%2),yy-6);tg.moveTo(0,yy);tg.lineTo(8,yy-5);tg.stroke()}
 tg.strokeStyle='#d6a640';tg.lineWidth=1.6;tg.beginPath();tg.moveTo(0,-26);tg.lineTo(1,-104);tg.stroke();
 tg.fillStyle='#e8bf4f';tg.fillRect(-7,-29,14,6);tg.fillStyle='#c8202c';tg.beginPath();tg.arc(0,-26,2.6,0,7);tg.fill();
 const ng=tg.createLinearGradient(-5,0,5,0);ng.addColorStop(0,'#b9852a');ng.addColorStop(.5,'#ffe08a');ng.addColorStop(1,'#a8741f');
 tg.fillStyle=ng;tg.beginPath();tg.moveTo(0,0);tg.lineTo(-4.5,-10);tg.lineTo(-4,-23);tg.lineTo(4,-23);tg.lineTo(4.5,-10);tg.closePath();tg.fill();
 tg.strokeStyle='#4a2a08';tg.lineWidth=.8;tg.beginPath();tg.moveTo(0,-1.5);tg.lineTo(0,-13);tg.stroke();
 tg.restore();
}

function drawTitle(t){
 tg.setTransform(dpr,0,0,dpr,0,0);tg.clearRect(0,0,CW,CH);
 const {tW0,tW1,tP0,tP1}=TL;
 if(t<tP0){
  const p=cl((t-tW0)/(tW1-tW0)),xr=PADL-4+p*(TW+8),c=Math.round(cl(xr,PADL,PADL+TW-1));
  let qy=TOP+TH*.55;if(inkTop[c]!=null)qy=inkTop[c]+(inkBot[c]-inkTop[c])*(.5+.5*Math.sin(t*23));
  qyS+=(qy-qyS)*.45;
  tg.save();tg.beginPath();tg.rect(0,0,xr,CH);tg.rect(xr,0,9,qyS+2);tg.clip();tg.drawImage(inkCv,0,0,CW,CH);tg.restore();
  if(p>0&&p<1){tg.fillStyle='rgba(239,226,196,.7)';tg.beginPath();tg.arc(xr+1,qyS,1.6,0,7);tg.fill()}
  if(t<tW1+.1)quill(xr+1,qyS,cl((t-tW0+.3)/.3));
  else{const u=cl((t-tW1-.1)/.5);quill(PADL+TW+6+u*70,qyS-u*80,1-u)}
  return;
 }
 if(t<tP1){
  const k=cl((t-tP0)/(tP1-tP0));
  tg.globalAlpha=cl(1-k*1.6);tg.drawImage(inkCv,0,0,CW,CH);tg.globalAlpha=1;
  const lk=x=>cl(k*1.8-((x-PADL)/TW)*.8);
  outl.forEach(o=>{const l=lk(o.x);if(l<=.55)return;tg.globalAlpha=cl((l-.55)/.45);tg.fillStyle='#3a0d08';tg.fillRect(o.x,o.y,B,B)});
  cells.forEach(c=>{const l=lk(c.x);if(l<=0)return;const j=1-l,z=B*(.35+.65*l);
   tg.globalAlpha=cl(l*1.5);tg.fillStyle=l<1?mix('#efe2c4',c.top?'#fff7d2':'#e2a83c',l):(c.top?'#fff7d2':c.bot?'#93531a':goldAt(c.y));
   tg.fillRect(c.x+(c.h-.5)*22*j+(B-z)/2,c.y+(c.h2-.5)*22*j-10*j+(B-z)/2,z,z)});
  tg.globalAlpha=1;return;
 }
 tg.shadowColor='rgba(255,176,60,.28)';tg.shadowBlur=14;tg.drawImage(pixCv,0,0,CW,CH);tg.shadowColor='transparent';
}

function puff(x,y,q){/* sprite px */const r=2+q*7;sg.fillStyle='rgba(255,246,220,'+(1-q)+')';for(let i=0;i<8;i++){const a=i*Math.PI/4;sg.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*.7),2,2)}}
function drawSprites(t,dt){
 sg.clearRect(0,0,sc.width,sc.height);
 const {tS,tS1,tE,tD,sp,x0,dragX}=TL;if(t<tS)return;
 /* sparkles on the 8-bit letters */
 if(t>TL.tP1&&Math.random()<dt*3.2&&cells.length){const c=cells[Math.floor(Math.random()*cells.length)];if(c.top)spark.push({x:(c.x+B/2)/spx,y:(c.y+1)/spx,b:t})}
 spark=spark.filter(s=>t-s.b<.7);spark.forEach(s=>{const q=(t-s.b)/.7,r=q<.5?q*2:2-q*2,L=Math.round(1+r*2);sg.fillStyle=q<.5?'#fffbe6':'#f4cf5c';sg.fillRect(Math.round(s.x)-L,Math.round(s.y),L*2+1,1);sg.fillRect(Math.round(s.x),Math.round(s.y)-L,1,L*2+1)});
 /* dragon perched on the B, breathes a puff, then flies off */
 const tdp=tS+.35;
 if(t>=tdp){
  const gx=dragX/spx,gy=footY(dragX,46*spx)/spx-29;
  if(t<tdp+.45)puff(gx+23,gy+18,(t-tdp)/.45);
  if(t<tD){
   const fl=(t%1.4)<.25?0:1;sg.drawImage(DRG,fl*46,0,46,34,Math.round(gx),Math.round(gy),46,34);
   const fq=(t-(tD-.9))/.6;if(fq>0&&fq<1){for(let i=0;i<16;i++){const d=i*2.4*Math.min(1,fq*2.2),sp2=1+i*.35,yy=gy+11+Math.sin(i*1.9+t*30)*sp2;const z=i<4?2:3;sg.fillStyle=i<4?'#fff3a0':i<9?'#ffb02e':'#e0402a';sg.fillRect(Math.round(gx-2-d),Math.round(yy-z/2),z,z);if(i>5&&i%2)sg.fillRect(Math.round(gx-2-d),Math.round(yy-z/2-sp2),2,2)}}
  }else{
   const u=(t-tD)/1.6;if(u<1){const fx=gx+u*90,fy=gy-u*u*110-u*10,fr=Math.floor(t*10)%2;
    sg.save();sg.translate(Math.round(fx)+46,Math.round(fy));sg.scale(-1,1);sg.drawImage(DRG,fr*46,0,46,34,0,0,46,34);sg.restore()}
  }
 }
 /* the party pops out of the letters, walks over the tops, cheers */
 P.forEach((u,i)=>{
  const ti=tS+i*.09;if(t<ti)return;
  const moving=t>=tS1&&t<tE,dist=Math.max(0,Math.min(t,tE)-tS1)*sp;
  const xc=x0+u.dx*spx+dist,xs=xc/spx;
  let gy=footY(xc,16*spx)/spx-30;
  if(uy[i]==null)uy[i]=gy;uy[i]+=(gy-uy[i])*cl(dt*14);
  let y=uy[i];
  const q=(t-ti)/.45;if(q<1){y-=Math.sin(Math.PI*q)*9;puff(xs+8,uy[i]+24,q)}
  if(t>=tE&&t<tE+1.4)y-=Math.abs(Math.sin((t-tE)*7+i*.7))*7;
  const f=moving?Math.floor(t*9)%4:1;
  sg.drawImage(u.s,f*16,0,16,30,Math.round(xs),Math.round(y),16,30);
  if(i==0&&t>=tE&&t<tE+1.4&&Math.floor(t*12)%2){sg.fillStyle='#fff3a0';sg.fillRect(Math.round(xs)+12,Math.round(y)+2,1,1);sg.fillRect(Math.round(xs)+10,Math.round(y)+4,1,1);sg.fillRect(Math.round(xs)+14,Math.round(y)+4,1,1)}
 });
}


let last=0,on=false,seen=true;
function frame(now){
 if(!on)return;
 requestAnimationFrame(frame);
 if(!seen)return;
 const dt=Math.min(.05,(now-last)/1000);last=now;
 let t=Math.max(0,(now-t0)/1000);
 if(t>TL.T+HOLD){restart();runs++;t=0}
 const gone=cl((t-(TL.T-.8))/.6);
 tc.style.opacity=sc.style.opacity=1-gone;
 text.style.opacity=Math.max(gone,runs?1-t/.3:0);
 drawTitle(t);drawSprites(t,dt);
}
function still(){const t=TL.tE+1.6;text.style.opacity=0;drawTitle(t);drawSprites(t,1)}
function update(){
 const show=slide.matches('.is-on, .is-out');
 if(show===on)return;
 on=show;
 if(on){runs=0;restart();last=performance.now();requestAnimationFrame(frame)}
}
document.fonts.load(FONT,TXT).then(f=>{
 if(!f.length)return;
 box.append(tc,sc);
 build();
 if(reduce)still();
 else{
  slide.dataset.time=(TL.T+1.2).toFixed(1)+'s';
  new MutationObserver(update).observe(slide,{attributeFilter:['class']});
  new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting}).observe(slide);
  update();
 }
 let size=S;
 addEventListener('resize',()=>{const s=parseFloat(getComputedStyle(text).fontSize);if(s===size)return;size=s;build();if(reduce)still();else slide.dataset.time=(TL.T+1.2).toFixed(1)+'s'});
}).catch(()=>{});
}
