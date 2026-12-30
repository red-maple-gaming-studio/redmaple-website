// The dragon fight, drawn on a canvas: the Tutorials header and a Sprite Lab scene.
// The party walks in, fights the dragon, cheers, walks off, and it starts again.
const C={sk:'#f2c79b',sk2:'#c98f62',eye:'#1b1420',hel:'#a7b0c2',hel2:'#6c7590',red:'#c8312b',red2:'#8e1f1c',red3:'#a8282a',gold:'#e8bf4f',brn:'#7a4a25',brn2:'#4f2f17',pant:'#3b3550',boot:'#241c22',wood:'#9b6a3a',steel:'#d8dde8',blue:'#3567c8',blue2:'#24448a',grn:'#4f8a3a',wht:'#f1ece0'};
function sheet(fw,h,n,draw){const c=document.createElement('canvas');c.width=fw*n;c.height=h;const g=c.getContext('2d');
 for(let f=0;f<n;f++){const p=(x,y,w,hh,col)=>{g.fillStyle=C[col]||col;g.fillRect(f*fw+x,y,w,hh)};draw(p,f)}return c}
const LEG=[[4,9],[6,7],[9,4],[7,6]];
function man(p,f,o){
 const y=(f%2)?1:0;const [a,c]=LEG[f];
 p(a,24,2,4,o.pant2||'#2a253b');p(a-(f==0?1:0),28,3,2,'boot');
 p(c,24,2,4,o.pant||'pant');p(c,28,3,2,'boot');
 o.back&&o.back(p,y);
 p(5,16-y,6,8,o.tun);p(5,22-y,6,1,'brn2');p(5,16-y,1,7,o.tun2);
 p(6,11-y,5,5,'sk');p(10,13-y,1,1,'eye');p(6,15-y,5,1,'sk2');
 o.hat&&o.hat(p,y);
 const sw=[2,0,-2,0][f];
 p(8+Math.sign(sw),17-y,2,4,o.tun2);p(8+sw,21-y,2,2,'sk');
 o.gear&&o.gear(p,y,f);
}
const helm=(p,y)=>{p(5,9-y,7,3,'hel');p(5,11-y,2,1,'hel2');p(11,11-y,1,1,'hel2')};
const hood=col=>(p,y)=>{p(5,9-y,6,3,col);p(5,12-y,2,4,col)};
export const P=[
 {k:'mage',dx:0,o:{tun:'blue',tun2:'blue2',pant:'blue2',pant2:'#1b3266',hat:(p,y)=>{p(5,10-y,7,2,'blue2');p(6,8-y,5,2,'blue2');p(7,6-y,3,2,'blue2');p(8,4-y,2,2,'blue2');p(6,10-y,5,1,'gold')},gear:(p,y,f)=>{p(12,7-y,1,21,'wood');p(11,5-y,3,3,f%2?'gold':'#fff3a0');p(12,6-y,1,1,'wht')}}},
 {k:'archer',dx:19,o:{tun:'grn',tun2:'#38652a',hat:hood('red'),gear:(p,y)=>{p(12,13-y,1,1,'wood');p(13,14-y,1,7,'wood');p(12,21-y,1,1,'wood');p(12,14-y,1,7,'wht');p(3,15-y,2,6,'brn');p(3,13-y,1,2,'wht');p(4,13-y,1,2,'red')}}},
 {k:'fighter',dx:38,o:{tun:'red',tun2:'red2',hat:helm,back:(p,y)=>{p(3,12-y,1,11,'steel');p(2,14-y,3,1,'gold');p(3,12-y,1,2,'brn2')},gear:(p,y)=>{p(12,10-y,1,10,'steel');p(11,20-y,3,1,'gold');p(12,21-y,1,2,'brn2')}}},
 {k:'tank',dx:57,o:{tun:'hel',tun2:'hel2',pant:'hel2',hat:(p,y)=>{p(5,9-y,7,4,'hel');p(8,11-y,3,1,'eye');p(7,8-y,3,1,'red')},gear:(p,y)=>{p(11,12-y,5,13,'blue2');p(12,13-y,3,11,'blue');p(13,15-y,1,6,'gold');p(12,17-y,3,1,'gold')}}},
];
P.forEach(u=>u.s=sheet(16,30,4,(p,f)=>man(p,f,u.o)));
export const DRG=sheet(46,34,2,(p,f)=>{
 if(f==0){p(17,0,3,14,'red2');p(20,0,12,3,'red2');p(20,3,11,9,'red3');p(31,1,3,6,'red2');}
 p(32,17,8,3,'red');p(38,14,3,4,'red');p(41,11,3,4,'red2');p(43,9,2,2,'gold');
 p(14,14,19,9,'red');p(16,20,15,3,'gold');p(14,14,19,1,'red2');
 p(8,10,8,7,'red');p(9,10,6,1,'red2');p(2,8,9,6,'red');p(1,10,2,3,'red');p(2,13,6,2,'red2');p(1,12,1,1,'wht');p(4,9,2,1,'gold');
 p(8,5,2,3,'wht');p(10,6,1,2,'wht');p(18,23,3,5,'red2');p(27,23,3,5,'red2');p(17,28,4,1,'wht');p(26,28,4,1,'wht');
 if(f==1){p(17,15,3,3,'red2');p(19,18,13,9,'red3');p(31,20,3,9,'red2');p(20,27,9,3,'red2');}
});
const lerp=(a,b,k)=>a+(b-a)*Math.max(0,Math.min(1,k));
const HITS=[0.95,1.45,3.5,4.15,4.7];
/** The party of four as walking sprites, for an .army box (styles/march.css). The tank leads. */
export function mountParty(box){box.innerHTML=P.map(u=>`<div class="u" style="--fw:16;background-image:url(${u.s.toDataURL()})"></div>`).join('')}
/** The party and the dragon side by side, standing still. */
export function mountFighters(box){mountParty(box);box.insertAdjacentHTML('beforeend',`<div class="roster__dragon" style="background-image:url(${DRG.toDataURL()})"></div>`)}
/** Runs the fight on a canvas as wide as its parent. With at, it draws one moment as a small still: at gets the timeline (TL) and gives the second. */
export function mountDragon(cv,{at}={}){
const g=cv.getContext('2d');
let px=2,mul=1,W=0,H=46,TL={},t0=performance.now();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function layout(){const bw=cv.parentElement.clientWidth;W=Math.ceil(bw/px);cv.width=W;cv.height=H;cv.style.height=(H*px)+'px';
 const sp=40;const stopX=Math.round(W*0.28),tankX=stopX+57,dStop=Math.min(W-50,Math.max(tankX+70,Math.round(W*0.68)));
 const t1=(stopX+80)/sp,tE=Math.max(0,t1-2.5),t2=t1+5.2,tc=t2+1.5,t3=tc+2.6,t4=t3+(W+10-stopX)/sp;
 TL={sp,stopX,tankX,dStop,t1,tE,t2,tc,t3,t4,T:t4+1};t0=performance.now();}
function draw(now){
 const t=((now-t0)/1000*mul)%TL.T;const {sp,stopX,tankX,dStop,t1,tE,t2,tc,t3}=TL;
 g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
 const walking=t<t1||t>=t3;let px0=t<t1?-80+sp*t:(t<t3?stopX:stopX+sp*(t-t3));
 const wf=walking?Math.floor(t*6.67)%4:1;const tf=t-t1;const base=H-30;
 // dragon
 let dx=W+20,dy=4+Math.sin(t*3)*2,alpha=1,dragonOn=false,flash=false;
 if(t>=tE&&t<t3){dragonOn=true;dx=t<t1?lerp(W+10,dStop,(t-tE)/(t1-tE)):dStop;
  if(t>=t2){const k=(t-t2);dy=4+k*k*14;alpha=Math.max(0,1-k/1.1);}
  flash=HITS.some(h=>tf>=h&&tf<h+0.14)||(t>=t2&&Math.floor((t-t2)*10)%2==0);}
 if(dragonOn&&alpha>0){g.save();g.globalAlpha=alpha;if(flash)g.filter='brightness(2.6)';const df=Math.floor(t*4)%2;g.drawImage(DRG,df*46,0,46,34,Math.round(dx),Math.round(dy),46,34);g.restore();
  if(t<t2&&t>=t1-0.4){const hp=1-HITS.filter(h=>tf>=h).length/HITS.length;g.fillStyle='#1b1420';g.fillRect(Math.round(dx)+8,Math.round(dy)-3,30,3);g.fillStyle='#c8312b';g.fillRect(Math.round(dx)+9,Math.round(dy)-2,Math.round(28*hp),1);}}
 // smoke after death
 if(t>=t2+0.6&&t<t2+2.4){const k=(t-t2-0.6)/1.8;g.fillStyle='rgba(200,200,215,'+(0.7*(1-k)).toFixed(2)+')';for(let i=0;i<7;i++){const a=i*0.9;const r=2+k*5;g.fillRect(Math.round(dStop+22+Math.cos(a)*k*16),Math.round(H-8-k*10+Math.sin(a)*k*6),Math.round(r),Math.round(r));}}
 // party
 let fOff=0;if(tf>=3.0&&tf<4.1&&!walking){const reach=Math.max(0,dStop-8-(stopX+38));fOff=tf<3.4?lerp(0,reach,(tf-3.0)/0.4):(tf<3.7?reach:lerp(reach,0,(tf-3.7)/0.4));}
 const cheer=t>=tc&&t<t3;
 P.forEach((u,i)=>{const x=Math.round(px0+u.dx+(u.k=='fighter'?fOff:0));const ff=(u.k=='fighter'&&fOff>0&&tf<3.4)?Math.floor(t*10)%4:wf;
  const hop=cheer?Math.round(Math.abs(Math.sin((t-tc)*7-i*0.8))*6):0;g.drawImage(u.s,ff*16,0,16,30,x,base-hop,16,30);
  if(cheer){g.fillStyle=C.sk;g.fillRect(x+5,base-hop+9,2,2);g.fillRect(x+10,base-hop+9,2,2);g.fillStyle=u.o.tun2;g.fillRect(x+5,base-hop+11,2,4);g.fillRect(x+10,base-hop+11,2,4);}});
 if(cheer){const lt=t-tc;
  [0.2,0.9,1.6].forEach((b,j)=>{const ox=px0+13+j*22,k=lt-b;if(k>0&&k<0.45){g.fillStyle=j%2?C.gold:'#8fb8ff';g.fillRect(Math.round(ox),Math.round(lerp(base+4,5,k/0.45)),2,2);}
   else if(k>=0.45&&k<1.25){const q=(k-0.45)/0.8;const cols=[C.gold,C.red,'#8fb8ff',C.wht];for(let n=0;n<14;n++){const a=n/14*Math.PI*2;g.fillStyle=cols[n%4];g.globalAlpha=1-q;g.fillRect(Math.round(ox+Math.cos(a)*q*14),Math.round(5+Math.sin(a)*q*10+q*q*6),1+(n%2),1+(n%2));}g.globalAlpha=1;}});
  for(let n=0;n<18;n++){const k=((lt*0.6+n/18)%1);g.fillStyle=[C.gold,C.red,C.wht,'#8fb8ff'][n%4];g.fillRect(Math.round(px0-4+((n*37)%84)+Math.sin(lt*4+n)*3),Math.round(k*(H-4)),2,1);}
  g.fillStyle=C.gold;g.font='bold 9px monospace';g.textAlign='center';g.globalAlpha=Math.min(1,lt*3);g.fillText('VICTORY!',Math.round(px0+38),9);g.globalAlpha=1;}
 if(walking)return;
 const mx=px0,ax=px0+19,tx=px0+57,dcx=dStop+20,dcy=dy+18;
 const shot=(st,sx,sy,col,sz,dur)=>{if(tf>=st&&tf<st+dur){const k=(tf-st)/dur;const x=lerp(sx,dcx,k),y=lerp(sy,dcy,k)-Math.sin(k*Math.PI)*4;g.fillStyle=C[col]||col;g.fillRect(Math.round(x),Math.round(y),sz,sz>2?sz:1);if(sz<3){g.fillStyle=C.wood;g.fillRect(Math.round(x)-3,Math.round(y),3,1);}}};
 shot(0.35,ax+14,base+16,'steel',2,0.6);shot(3.55,ax+14,base+16,'steel',2,0.6);
 shot(0.85,mx+13,base+6,'#8fb8ff',3,0.6);shot(4.1,mx+13,base+6,'#8fb8ff',3,0.6);
 // dragon fire breath at tank
 if(tf>=1.7&&tf<2.8){for(let i=0;i<10;i++){const k=((tf-1.7)*2.2+i/10)%1;const x=lerp(dStop+2,tx+16,k),y=lerp(dy+13,base+17,k)+Math.sin(i*7+tf*20)*2;g.fillStyle=i%3==0?C.wht:(i%2?C.gold:C.red);g.fillRect(Math.round(x),Math.round(y),2+(i%2),2);}
  if(Math.floor(tf*12)%2==0){g.fillStyle='#fff3c0';g.fillRect(tx+16,base+12,1,12);}}
 // slash
 if(tf>=3.4&&tf<3.7){const sx=dStop+6,sy=dy+10;g.fillStyle=C.wht;for(let i=0;i<8;i++)g.fillRect(sx+i,sy+Math.round(Math.abs(i-4)*1.5),1,1);}
}
if(at){
 const show=()=>{const w=cv.parentElement.clientWidth;if(!w)return;px=w/240;layout();draw(t0+at(TL)*1000)};
 new ResizeObserver(show).observe(cv.parentElement);
 return;
}
// Nothing is drawn while the band is scrolled away.
let seen=true;
function loop(now){if(seen)draw(now);requestAnimationFrame(loop)}
function still(){g.clearRect(0,0,W,H);P.forEach(u=>g.drawImage(u.s,16,0,16,30,TL.stopX+u.dx,H-30,16,30))}
layout();
if(reduce)still();
else{
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting}).observe(cv);
 requestAnimationFrame(loop);
}
// Only a new width restarts the scene: phones also send resize when their address bar hides.
let bw=cv.parentElement.clientWidth;
new ResizeObserver(()=>{const w=cv.parentElement.clientWidth;if(!w||w===bw)return;bw=w;layout();if(reduce)still()}).observe(cv.parentElement);
return{
 replay(){t0=performance.now()},
 speed(v){const n=performance.now();t0=n-(n-t0)*mul/v;mul=v},
 pixel(v){px=v;layout();if(reduce)still()},
};
}
