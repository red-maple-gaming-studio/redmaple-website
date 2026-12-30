// The 8-bit army and campfire: the Docs and wiki header and two Sprite Lab scenes. Needs styles/march.css.
// Every unit is drawn in code as a 4-frame sheet; the CSS moves them.
const C={sk:'#f2c79b',sk2:'#c98f62',eye:'#1b1420',hel:'#a7b0c2',hel2:'#6c7590',red:'#c8312b',red2:'#8e1f1c',gold:'#e8bf4f',brn:'#7a4a25',brn2:'#4f2f17',pant:'#3b3550',boot:'#241c22',wood:'#9b6a3a',steel:'#d8dde8',blue:'#3567c8',blue2:'#24448a',grn:'#4f8a3a',wht:'#f1ece0',hor:'#8a5a33',hor2:'#5e3b20',mane:'#2b1d14'};
function sheet(fw,draw){const c=document.createElement('canvas');c.width=fw*4;c.height=30;const g=c.getContext('2d');
 for(let f=0;f<4;f++){const p=(x,y,w,h,col)=>{g.fillStyle=C[col]||col;g.fillRect(f*fw+x,y,w,h)};draw(p,f)}return c.toDataURL()}
// legs: frames 0 and 2 stride, 1 and 3 together
const LEG=[[4,9],[6,7],[9,4],[7,6]];
function man(p,f,o){
 const b=(f%2)?1:0, y=b; // bob up on together frames
 const [a,c]=LEG[f];
 // back leg (darker) then front
 p(a,24,2,4,o.pant2||'#2a253b');p(a-(f==0?1:0),28,3,2,'boot');
 p(c,24,2,4,o.pant||'pant');p(c,28,3,2,'boot');
 // torso
 p(5,16-y,6,8,o.tun);p(5,22-y,6,1,o.belt||'brn2');p(5,16-y,1,7,o.tun2);
 // head
 p(6,11-y,5,5,'sk');p(10,13-y,1,1,'eye');p(6,15-y,5,1,'sk2');
 // hat
 o.hat&&o.hat(p,y);
 // arm swing
 const sw=[2,0,-2,0][f];
 p(8+Math.sign(sw),17-y,2,4,o.tun2);p(8+sw,21-y,2,2,'sk');
 o.gear&&o.gear(p,y,f,sw);
}
const helm=(p,y)=>{p(5,9-y,7,3,'hel');p(5,11-y,2,1,'hel2');p(11,11-y,1,1,'hel2')};
const hood=col=>(p,y)=>{p(5,9-y,6,3,col);p(5,12-y,2,4,col)};
const flag=(p,y,f,x,top,col,col2)=>{p(x,top-y,1,26-top,'wood');const w=f%2;p(x+1,top-y,6,4,col);p(x+1,top+1-y,6,1,col2);p(x+7,top+w-y,1,3,col);p(x+1,top+4-y,4-w,1,col)};
const U=[
 {n:'Hero (Rider)',fw:26,d:(p,f)=>{const y=f%2;
  // horse legs
  const L=[[4,8,16,20],[5,7,17,19],[6,6,18,18],[5,7,17,19]][f];
  L.forEach((x,i)=>{p(x,22,2,6,i%2?'hor2':'hor');p(x,28,2,2,'boot')});
  p(3,16-y,18,7,'hor');p(3,21-y,18,2,'hor2');p(1,16-y,3,7,'mane');p(0,18-y,2,4,'mane');
  p(18,9-y,4,8,'hor');p(20,8-y,5,4,'hor');p(24,10-y,1,2,'hor2');p(22,9-y,1,1,'eye');p(18,8-y,3,4,'mane');p(20,7-y,1,2,'hor2');
  p(7,16-y,7,3,'red');p(7,18-y,7,1,'gold');
  // rider
  p(9,8-y,5,8,'red');p(9,8-y,1,7,'red2');p(10,3-y,4,5,'sk');p(13,5-y,1,1,'eye');p(9,1-y,6,3,'gold');p(9,3-y,2,2,'hel2');p(10,15-y,3,4,'pant');p(11,19-y,2,2,'boot');
  // big flag
  p(15,0,1,16,'wood');const w=f%2;p(16,0-y+w,8,5,'gold');p(16,2-y+w,8,1,'red');p(19,1-y+w,2,3,'red');p(24,1-y,1,4-w*2,'gold');p(15,9-y,2,2,'sk');}},
 {n:'Swordsman',fw:16,d:(p,f)=>man(p,f,{tun:'red',tun2:'red2',hat:helm,gear:(p,y,f,sw)=>{p(11,14-y,4,7,'wht');p(12,16-y,2,3,'red');p(4,17-y,1,1,'steel');p(2,13-y,1,6,'steel');p(1,19-y,3,1,'gold')}})},
 {n:'Pikeman',fw:16,d:(p,f)=>man(p,f,{tun:'wht',tun2:'#cfc6b0',hat:helm,gear:(p,y)=>{p(11,0-y,1,27,'wood');p(10,0-y,3,2,'steel');p(11,-1,1,1,'steel');p(12,2-y,3,2,'red')}})},
 {n:'Archer',fw:16,d:(p,f)=>man(p,f,{tun:'grn',tun2:'#38652a',hat:hood('red'),gear:(p,y)=>{p(12,13-y,1,1,'wood');p(13,14-y,1,7,'wood');p(12,21-y,1,1,'wood');p(12,14-y,1,7,'wht');p(3,15-y,2,6,'brn');p(3,13-y,1,2,'wht');p(4,13-y,1,2,'red')}})},
 {n:'Axe militia',fw:16,d:(p,f)=>man(p,f,{tun:'brn',tun2:'brn2',hat:(p,y)=>{p(5,9-y,6,2,'red2');p(4,11-y,3,1,'red2')},gear:(p,y,f,sw)=>{p(12,9-y,1,13,'wood');p(13,9-y,3,4,'steel');p(13,12-y,1,1,'hel2')}})},
 {n:'Mage',fw:16,d:(p,f)=>man(p,f,{tun:'blue',tun2:'blue2',pant:'blue2',pant2:'#1b3266',hat:(p,y)=>{p(5,10-y,7,2,'blue2');p(6,8-y,5,2,'blue2');p(7,6-y,3,2,'blue2');p(8,4-y,2,2,'blue2');p(6,10-y,5,1,'gold')},gear:(p,y,f)=>{p(12,7-y,1,21,'wood');p(11,5-y,3,3,f%2?'gold':'#fff3a0');p(12,6-y,1,1,'wht')}})},
 {n:'Medic',fw:16,d:(p,f)=>man(p,f,{tun:'wht',tun2:'#cfc6b0',hat:hood('wht'),gear:(p,y)=>{p(7,17-y,2,4,'red');p(6,18-y,4,2,'red');p(11,18-y,4,4,'brn');p(12,17-y,2,1,'brn2');p(12,19-y,2,1,'red')}})},
];
U.forEach(u=>u.src=sheet(u.fw,u.d));
const el=u=>`<div class="u" style="--fw:${u.fw};background-image:url(${u.src})"></div>`;
// marching order: hero leads (rightmost), so reverse
export function mountArmy(box){box.innerHTML=U.slice().reverse().map(el).join('')}
// campfire group (drawn facing right; .fl flips)
const sitter=(o)=>(p,f)=>{const n=[0,0,1,0][f];
 p(1,28,13,2,'brn');p(2,27,11,1,'brn2'); // log seat
 p(5,17,6,9,o.tun);p(5,17,1,8,o.tun2);p(5,24,6,1,'brn2');
 p(7,24,7,3,'pant');p(12,25,2,3,'pant');p(12,27,3,1,'boot');
 if(o.back){p(6,12+n,5,5,o.hair||'brn');}else{p(6,12+n,5,5,'sk');p(10,14+n,1,1,'eye');p(6,16+n,5,1,'sk2');}
 o.hat&&o.hat(p,-n);
 p(10,21,2,3,o.tun2);p(11,23,2,1,'sk');};
const C2=[
 {n:'Recruit (sword)',fw:16,d:sitter({tun:'red',tun2:'red2',hat:helm})},
 {n:'Recruit (from behind)',fw:16,d:sitter({tun:'grn',tun2:'#38652a',back:true,hat:hood('brn2')})},
 {n:'Campfire',fw:16,fire:1,d:(p,f)=>{
  p(1,27,14,2,'brn2');p(3,26,10,1,'brn');p(2,28,3,1,'wood');p(11,28,3,1,'wood');
  const R=[[3,19,4,8],[4,17,4,9],[3,18,5,9],[4,16,4,10]][f],G=[[6,15,4,11],[5,14,5,12],[6,13,4,13],[7,15,3,11]][f],W=[[7,20,2,6],[7,19,3,7],[8,18,2,8],[7,20,2,6]][f];
  p(R[0],R[1],R[2],R[3],'red');p(16-R[0]-R[2],R[1]+1,R[2],R[3]-1,'red');p(G[0],G[1],G[2],G[3],'gold');p(W[0],W[1],W[2],W[3],'#fff3c0');
  p([5,9,7,10][f],[11,9,10,12][f],1,1,'gold');}},
 {n:'Old mage (telling a story)',fw:16,flip:1,d:(p,f)=>{
  p(0,28,14,2,'brn');p(1,27,12,1,'brn2');
  p(4,15,8,12,'blue');p(4,15,1,11,'blue2');p(4,23,10,4,'blue2');
  p(6,10,5,5,'sk');p(10,12,1,1,'eye');p(7,14,4,5,'wht');p(8,19,2,1,'wht');
  p(5,9,7,2,'blue2');p(6,7,5,2,'blue2');p(7,5,3,2,'blue2');p(8,3,2,2,'blue2');p(6,9,5,1,'gold');
  p(14,4,1,24,'wood');p(13,2,3,3,f%2?'gold':'#fff3a0');p(14,3,1,1,'wht');p(13,21,2,2,'sk');
  const hy=[18,15,18,13][f];p(10,hy,2,Math.max(2,20-hy),'blue');p(11,hy-1,2,2,'sk');}},
 {n:'Recruit (pike)',fw:16,flip:1,d:sitter({tun:'wht',tun2:'#cfc6b0',hat:helm})},
];
C2.forEach(u=>u.src=sheet(u.fw,u.d));
const el2=u=>{const s=`<div class="u${u.flip?' fl':''}" style="--fw:${u.fw};background-image:url(${u.src})"></div>`;
 if(!u.fire)return s;let sp='';for(let i=0;i<7;i++)sp+=`<span class="sp" style="--dx:${(i%2?1:-1)*(4+i*3)}px;animation-delay:${(i*0.37).toFixed(2)}s"></span>`;
 return `<div class="fire"><div class="glow"></div>${s}${sp}</div>`};
/** The sprites of a scene side by side, standing still (.roster in styles/sprite-lab.css). */
export function mountRoster(box,camp){box.innerHTML=(camp?C2:U).map(u=>el(u).replace('class="u"',`class="u${u.flip?' fl':''}"`)).join('')}
export function mountCamp(box){box.innerHTML=C2.map(el2).join('')}
