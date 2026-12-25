// Two jointed drawing figures as SVG text: only where the two are and how they are posed, never a preview of a
// result. No faces, hair or clothes. Everything is computed from the pose table, so no user text enters the markup.
import { DUO_CROPS, DUO_FIGURES } from '../../data/duoMoments.js';
import { actions } from '../../lib/engine/duoActions.js';
import { isMirrored } from './duoMoment.js';

const POSE={ // head, neck, hip, left knee, left foot, right knee, right foot; x from the middle of the body, the ground at y 96
 stand:[0,21,0,31,0,57,-3,76,-4,95,3,76,4,95],tilt:[5,22,3,32,0,57,-3,76,-4,95,3,76,4,95],rest:[6.5,24,2.5,32,0,57,-3,76,-4,95,3,76,4,95],tip:[0,17,0,27,0,53,-2,72,-3,90,2,72,3,90],
 walk:[1,21,1,31,0,57,-4,76,-12,92,6,75,9,95],run:[6,23,4,32,0,57,-7,72,-17,78,10,70,8,92],jump:[0,15,0,25,0,49,-7,62,-11,76,6,62,12,74],
 sit:[1,36,0,46,-2,71,12,72,12,95,14,72,15,95],sitf:[0,36,0,46,0,71,-4,79,-4,95,4,79,4,95],sitx:[0,36,0,46,0,71,-4,79,-4,95,4,79,4,95],sitrest:[7,39,2,47,0,71,-4,79,-4,95,4,79,4,95],stool:[0,28,0,38,0,64,-5,78,-3,92,5,78,7,95],
 floor:[1,54,0,63,-3,89,9,76,16,94,12,78,20,94],floorf:[0,54,0,63,0,88,-8,78,-5,94,8,78,5,94],cross:[0,55,0,64,0,89,-12,90,3,94,12,90,-3,94],legs:[0,55,0,64,-2,90,14,89,30,93,14,91,31,95],
 crouch:[4,52,2,61,-4,83,9,76,5,95,11,78,9,95],kneel:[0,41,0,51,0,76,3,94,-13,95,4,94,-11,95],
 lie:[-31,86,-21,88,5,90,21,85,38,92,22,89,40,94],lieside:[-31,83,-21,86,5,89,20,84,33,92,22,89,39,94],prone:[-29,77,-21,83,6,91,22,92,37,85,23,93,39,91],prop:[-27,68,-19,77,5,90,21,85,37,93,22,89,40,94],recl:[-15,53,-9,62,4,83,19,79,31,91,20,82,34,93]};
const FLAT=/^(lie|lieside|prone|prop)$/;
const parse=t=>{const [,pose,face,arms='']=/^([a-z]+?)([<>ox])(?::(.*))?$/.exec(t);return {pose,face,arms:arms?arms.split(','):[]}};
// "stando" is standing, seen from the front; a few pose names end in o or x themselves.
function token(t){if(POSE[t.split(':')[0]])return {pose:t.split(':')[0],face:t.startsWith('sitx')?'x':'o',arms:(t.split(':')[1]||'').split(',').filter(Boolean)};return parse(t)}
function joints(p,x,dy,k=1){const d=p.face==='<'?-1:1,q=POSE[p.pose],pt=i=>[x+q[i*2]*d*k,96-(96-q[i*2+1])*k+dy];return {head:pt(0),neck:pt(1),hip:pt(2),kl:pt(3),fl:pt(4),kr:pt(5),fr:pt(6),d,k}}
const mid=(a,b,dy=0)=>[(a[0]+b[0])/2,(a[1]+b[1])/2+dy];
function hand(mode,me,you,side){const [nx,ny]=me.neck,[hx,hy]=me.hip,k=me.k,to=Math.sign(you.neck[0]-nx)||me.d,o=(x,y)=>[nx+x*k,ny+y*k];
 return {down:[hx+side*8*k,hy+3*k],pocket:[hx+to*-5*k,hy+1*k],hip:[hx-to*5*k,hy-6*k],cross:o(side*-5,13),up:o(-to*9,-20),wave:o(to*10,-9),overhead:mid(me.head,you.head,-15),chin:[me.head[0]+to*3,me.head[1]+6],mouth:[you.head[0]-to*7,you.head[1]+2],
  phone:o(to*8,8),book:o(to*9,12),map:o(to*10,10),bag:o(-to*9,19),wrist:o(to*7,6),gest:o(to*10,9),reach:o(to*14,10),camera:o(to*7,-7),point:o(to*17,-3),gift:o(to*13,12),cake:o(to*12,10),umbrella:o(to*7,5),
  over:[you.neck[0]+to*5,you.neck[1]+3],waist:[you.hip[0]+to*2,you.hip[1]-9],hairp:[you.head[0]-to*6,you.head[1]-3],cheek:[you.head[0]-to*4,you.head[1]+4],collar:[you.neck[0]-to*2,you.neck[1]+3],push:[you.neck[0]-to*4,you.neck[1]+8],link:[mid(me.neck,you.neck)[0]+to*2,ny+15*k],
  hands:mid(me.hip,you.hip,-1),pinky:mid(me.hip,you.hip,4),low:mid(me.kl,you.kl,2),five:mid(me.head,you.head,1),palm:mid(me.neck,you.neck,9),heart:[mid(me.neck,you.neck)[0]-to*3,ny+4],toast:mid(me.neck,you.neck,6),rail:[you.neck[0]-to*8,you.neck[1]+12],hair:[me.head[0]-to*6,me.head[1]-3],
  selfie:o(-to*17,-10),selfiehi:o(-to*13,-25),selfielo:o(-to*17,10),peace:o(to*9,-7),drop:o(0,20)}[mode]||[hx+side*8*k,hy+3*k]}
const n1=v=>v.toFixed(1),P=(x,y)=>n1(x)+' '+n1(y);
// A limb with round ends of two sizes.
function cap(p,a,q,b){const D=Math.hypot(q[0]-p[0],q[1]-p[1]);if(D<=Math.abs(a-b)+.01){const [c,x]=a>b?[p,a]:[q,b];return `M${P(c[0]-x,c[1])}a${x} ${x} 0 1 1 ${2*x} 0a${x} ${x} 0 1 1 ${-2*x} 0z`}
 const t=Math.atan2(q[1]-p[1],q[0]-p[0]),B=Math.acos((a-b)/D),at=(c,x,w)=>P(c[0]+Math.cos(w)*x,c[1]+Math.sin(w)*x);
 return `M${at(p,a,t-B)}L${at(q,b,t-B)}A${n1(b)} ${n1(b)} 0 ${B>Math.PI/2?1:0} 1 ${at(q,b,t+B)}L${at(p,a,t+B)}A${n1(a)} ${n1(a)} 0 ${B<Math.PI/2?1:0} 1 ${at(p,a,t-B)}z`}
// A closed smooth curve through the points, for the body.
function smooth(q){if(q.reduce((a,p,i)=>{const b=q[(i+1)%q.length];return a+p[0]*b[1]-b[0]*p[1]},0)<0)q=[...q].reverse(); // one direction, so that overlaps never become holes
 const n=q.length,at=i=>q[(i+n)%n];let d='M'+P(...q[0]);for(let i=0;i<n;i++){const [a,b,c,e]=[at(i-1),at(i),at(i+1),at(i+2)];d+=`C${P(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6)} ${P(c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6)} ${P(...c)}`}return d+'z'}
// The egg-shaped head. In profile it leans toward the face, which shows where the figure looks.
const EGG='M0-6.6C3.2-6.6 4.9-4.2 4.7-1.2 4.5 2.2 2.5 6.2 0 6.2-2.5 6.2-4.5 2.2-4.7-1.2-4.9-4.2-3.2-6.6 0-6.6z';
const part=(d,c='')=>`<path class="w ${c}" d="${d}"/>`,ball=(p,r,c='')=>`<circle class="j ${c}" cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r.toFixed(2)}"/>`;
const along=(a,b,x)=>{const D=Math.max(.1,Math.hypot(b[0]-a[0],b[1]-a[1])),t=Math.min(x,D*.4)/D;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
// One segment, leaving room for the joint at each end.
const bone=(a,ra,b,rb,c)=>part(cap(along(a,b,ra*.95),ra,along(b,a,rb*1.05),rb),c);
function person(me,p,you){const k=me.k,arms=p.arms,face=p.face,pose=p.pose,down=/^(prone|prop)$/.test(pose),side=face==='>'||face==='<'?!/^lieside$/.test(pose):false,flat=FLAT.test(pose),back=face==='x';
 const L=Math.hypot(me.hip[0]-me.neck[0],me.hip[1]-me.neck[1]),u=[(me.hip[0]-me.neck[0])/L,(me.hip[1]-me.neck[1])/L];
 let n=[u[1],-u[0]];const want=flat?[0,down?1:-1]:[me.d,0];if(n[0]*want[0]+n[1]*want[1]<0)n=[-n[0],-n[1]];
 const at=(t,w)=>[me.neck[0]+u[0]*t+n[0]*w*k,me.neck[1]+u[1]*t+n[1]*w*k],block=(f,b=f)=>part(smooth([...f.map(([t,w])=>at(t*L,w)),...[...b].reverse().map(([t,w])=>at(t*L,-w))]));
 const chest=side?block([[.05,1.8],[.17,3.3],[.34,4],[.5,2.8]],[[.05,1.8],[.17,3],[.34,3.1],[.5,2.5]]):block([[.05,3],[.13,5.3],[.28,5.4],[.5,3.6]]);
 const pelvis=side?block([[.72,2.6],[.88,3.3],[1.08,2.6]],[[.72,2.7],[.88,4],[1.08,2.9]]):block([[.72,3.7],[.9,5.2],[1.08,4]]);
 const torso=ball(at(.61*L,0),2.7*k)+pelvis+chest+part(cap(at(1.2*k,0),1.7*k,along(me.neck,me.head,4.5*k),1.4*k));
 const leg=(knee,foot,s,c)=>{const w=side?.5:2.9,h=[me.hip[0]+n[0]*w*s*k,me.hip[1]+n[1]*w*s*k],toe=flat?[foot[0]+3.2*Math.sign(foot[0]-me.hip[0])*k,foot[1]-(down?-1:2)*k]:side||/walk|run|sit$/.test(pose)&&face!=='o'?[foot[0]+5*me.d*k,foot[1]+1.3*k]:[foot[0]+1.2*s*k,foot[1]+(back?1:2.8)*k];
  return bone(h,3.2*k,knee,2.1*k,c)+part(cap(along(foot,toe,.6*k),1.5*k,toe,1.1*k),c)+bone(knee,2.3*k,foot,1.3*k,c)+ball(knee,1.9*k,c)+ball(foot,1.2*k,c)};
 const shoulder=side?.4:6,arm=(mode,s,c)=>{const a=[me.neck[0]+(flat?u[0]*4*k:s*shoulder*k),me.neck[1]+(flat?u[1]*4:4)*k],h=hand(mode,me,you,s),D=Math.max(.1,Math.hypot(h[0]-a[0],h[1]-a[1])),l=11.5*k,b=Math.sqrt(Math.max(0,l*l-D*D/4))*.85,v=[-(h[1]-a[1])/D,(h[0]-a[0])/D],g=v[0]*s*.7+v[1]>=0?1:-1,e=[(a[0]+h[0])/2+v[0]*b*g,(a[1]+h[1])/2+v[1]*b*g],E=Math.max(.1,Math.hypot(h[0]-e[0],h[1]-e[1])),tip=[h[0]+(h[0]-e[0])/E*2.2*k,h[1]+(h[1]-e[1])/E*2.2*k];
  return {h,svg:part(cap(h,1.25*k,tip,.9*k),c)+bone(a,1.8*k,e,1.4*k,c)+bone(e,1.5*k,h,1*k,c)+ball(a,1.9*k,c)+ball(e,1.45*k,c)+ball(h,1*k,c)}};
 const to=Math.sign(you.neck[0]-me.neck[0])||me.d,outer=/^(hair|up|selfie|selfiehi|selfielo)$/.test(arms[0]||'')?-1:1,first=flat?null:arm(arms[1]||(arms[0]==='cross'?'cross':'down'),-to*outer,side?'far':''),second=arm(flat&&!arms[0]?'drop':arms[0]||'down',to*outer,'');
 const v=[me.head[0]-me.neck[0],me.head[1]-me.neck[1]],turn=Math.atan2(v[0],-v[1])*180/Math.PI,lean=side?(down?-1:1)*me.d*-16:0;
 const head=`<path class="w" transform="translate(${P(...me.head)}) rotate(${n1((flat?turn:turn*.8)+lean)}) scale(${(k*.98).toFixed(2)})" d="${EGG}"/>`;
 return {hands:[first?.h||null,second.h],svg:(side&&first?first.svg:'')+leg(me.kl,me.fl,side?1:-1,side?'far':'')+leg(me.kr,me.fr,side?-1:1,'')+torso+head+(!side&&first?first.svg:'')+second.svg}}
const box=(x,y,w,h,c='prop')=>`<rect class="${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" rx="1.2"/>`;
function handProps(mode,h){if(!h)return '';const [x,y]=h;
 if(['phone','selfie','selfiehi','selfielo'].includes(mode))return box(x-2,y-4.5,4,7,'dark');if(mode==='camera')return box(x-4,y-3,8,5.5,'dark');if(mode==='book'||mode==='map')return box(x-6,y-4,12,7,'light');if(mode==='gift')return box(x-3.5,y-4,7,6.5,'gift');if(mode==='bag')return box(x-4,y,8,8);
 if(mode==='toast')return box(x-1.5,y-5,3,5.5,'light');if(mode==='cake')return box(x-5,y-3,10,4,'gift')+box(x-.6,y-7,1.2,4,'light');if(mode==='umbrella')return `<path class="line" d="M${x} ${y}V${y-34}"/><path class="gift" d="M${x-20} ${y-30}a20 15 0 0140 0z"/>`;if(mode==='heart')return `<path class="gift" d="M${x} ${y+2}c-6-5-3-9 0-6 3-3 6 1 0 6z"/>`;return ''}
const FURN={
 bench:(a,b)=>box(Math.min(a[0],b[0])-14,78,Math.abs(a[0]-b[0])+28,4)+box(Math.min(a[0],b[0])-10,82,3,14)+box(Math.max(a[0],b[0])+7,82,3,14),
 chairL:a=>box(a[0]-8,78,16,4)+box(a[0]-7,82,2.5,14)+box(a[0]+4.5,82,2.5,14),chairR:(a,b)=>box(b[0]-8,78,16,4)+box(b[0]-7,82,2.5,14)+box(b[0]+4.5,82,2.5,14),
 chairs:(a,b)=>FURN.chairL(a)+FURN.chairR(a,b),sofa:(a,b)=>{const l=Math.min(a[0],b[0])-16,w=Math.abs(a[0]-b[0])+32;return box(l,52,w,28,'soft')+box(l,77,w,15)+box(l-5,64,7,28)+box(l+w-2,64,7,28)},
 table:(a,b)=>FURN.chairs(a,b)+box((a[0]+b[0])/2-15,64,30,3.5,'top')+box((a[0]+b[0])/2-1.5,67,3,29,'top'),counter:()=>box(20,66,80,4,'top')+box(22,70,76,26,'soft'),ledge:(a,b)=>box(Math.min(a[0],b[0])-22,78,Math.abs(a[0]-b[0])+44,18,'soft'),
 stairs:()=>[0,1,2].map(i=>box(24-i*9,78+i*6,72+i*18,6.5,'soft')).join(''),stool:a=>box(a[0]-6,70,12,3)+box(a[0]-1.2,73,2.4,23),wall:()=>box(10,2,100,90,'soft'),window:()=>box(18,6,84,66,'glass'),mirror:()=>box(20,4,80,88,'glass'),blanket:()=>`<ellipse class="soft" cx="60" cy="93" rx="52" ry="6"/>`,sheet:()=>`<path class="light" d="M42 45L78 45L76 74L44 74z"/>`};
const OVER={scarf:(a,b)=>box(b.neck[0]-5,b.neck[1]-3,10,4,'gift')+box(b.neck[0]-4,b.neck[1],3.5,13,'gift'),zzz:a=>`<g class="zz"><text x="${a.head[0]-13}" y="${a.head[1]-9}" font-size="8">z</text><text x="${a.head[0]-19}" y="${a.head[1]-14}" font-size="11">z</text></g>`};
Object.assign(FURN,{green:()=>`<path class="grass" d="M2 97q3-9 5 0q3-12 6 0q3-8 5 0q4-11 6 0h74q3-10 6 0q3-7 5 0q3-11 6 0z"/>`,pillow:(p,q,a,b)=>`<ellipse class="light" cx="${(a.head[0]+b.head[0])/2-3}" cy="${b.head[1]+6}" rx="14" ry="6"/><ellipse class="light" cx="${(a.head[0]+b.head[0])/2-3}" cy="${a.head[1]+6}" rx="13" ry="5"/>`});
// Both figures and their joints. `lead` starts the action; `swap` mirrors the picture.
function scene2(fig,{lead='A',swap=false,front=''}={}){const [L,R]=[token(fig.left),token(fig.right)],prop=fig.props,stack=prop.includes('stack'),lap=prop.includes('lap');
 let ax=60-fig.gap/2,bx=60+fig.gap/2,ay=0,by=0,ak=1,bk=1;if(stack){ax=61;bx=63;ay=-15}if(prop.includes('heads')){ax=60-32;bx=60+32}if(lap){ax=52;bx=84}if(fig.need==='lie'&&fig.right==='lie>'&&!stack&&!prop.includes('heads'))bx=80;
 if(prop.includes('stairs')&&fig.left==='sitf')ay=-8;if(prop.includes('far')){bk=.84;by=-6}if(prop.includes('farL')){ak=.94;ay=-4}
 const roles=[lead,lead==='A'?'B':'A'];if(front&&!prop.some(x=>/far/.test(x))){if(roles[0]===front){bk=.86;by=-5}else{ak=.86;ay=-5}}
 const a=joints(L,ax,ay,ak),b=joints(R,bx,by,bk),pa=person(a,L,b),pb=person(b,R,a);
 const furn=prop.map(x=>FURN[x]?.(a.hip,b.hip,a,b)||'').join(''),front2=prop.map(x=>OVER[x]?.(a,b)||'').join(''),extra=(p,h)=>(p.arms[0]?handProps(p.arms[0],h[1]):'')+(p.arms[1]?handProps(p.arms[1],h[0]):''),order=ak<bk||ay<by&&stack||prop.includes('farL')?[pa,pb]:[pb,pa],over=['table','counter'].includes(prop[0]);
 const inner=(over?'':furn)+order.map(x=>`<g class="one">${x.svg}</g>`).join('')+(over?furn:'')+extra(L,pa.hands)+extra(R,pb.hands)+front2;
 const flip=j=>swap?{...j,...Object.fromEntries(['head','neck','hip','kl','kr','fl','fr'].map(k=>[k,[120-j[k][0],j[k][1]]]))}:j;
 return {svg:swap?`<g transform="translate(120 0) scale(-1 1)">${inner}</g>`:inner,who:{[roles[0]]:flip(a),[roles[1]]:flip(b)}}}

const RAISED=/overhead|selfiehi|:up/,poses=fig=>fig.left+fig.right;
// One action on its own, for the gallery.
export function figureThumb(id,lead='A'){const fig=DUO_FIGURES[id];if(!fig)return null;
 return {svg:scene2(fig,{lead}).svg,view:/umbrella/.test(fig.left)?'-20 -26 160 126':fig.props.includes('heads')?'-18 -21 156 123':RAISED.test(poses(fig))?'-14 -16 148 116':'-6 -4 132 104'}}
// Keep the higher head and the lowest part of this crop in view.
function crop(who,level,fig,ratio){const all=Object.values(who),tall=/umbrella/.test(fig.left)?26:fig.props.includes('zzz')||RAISED.test(poses(fig))?12:0,top=Math.min(...all.map(j=>j.head[1]))-13-tall,
 part={1:j=>j.neck[1]+9,2:j=>j.hip[1]-1,3:j=>Math.max(j.kl[1],j.kr[1])-3,4:()=>99}[level],bottom=Math.max(top+36,...all.map(part)),h=bottom-top,xs=all.flatMap(j=>level>2?[j.head[0],j.hip[0],j.fl[0],j.fr[0]]:[j.head[0]]),
 cx=(Math.min(...xs)+Math.max(...xs))/2,w=Math.max(h*ratio,Math.max(...xs)-Math.min(...xs)+26);return [cx-w/2,bottom-w/ratio,w,w/ratio]}
// The two as this moment frames them, with a place above each head for its number.
export function figureStage(s,ratio=1.5){const known=DUO_FIGURES[s.action],fig=known||DUO_FIGURES.stand,level=DUO_CROPS[s.framing]||4,action=actions.find(a=>a.id===s.action);
 const front=action?.fixed?'':{front:'A',behind:'B'}[s.position]||'',drawn=scene2(fig,{lead:s.lead,swap:isMirrored(s),front}),v=crop(drawn.who,level,fig,ratio);
 const view=s.layout==='wide'?[v[0]-v[2]*.8,v[1]-v[3]*1.5,v[2]*2.6,v[3]*2.6]:v,k=view[2]/150;
 return {svg:drawn.svg,view:view.map(x=>x.toFixed(1)).join(' '),zoom:{1:1.6,2:1.3,3:1.12,4:1}[level],
  tags:['A','B'].map(role=>{const [x,y]=drawn.who[role].head;return {role,x,y:Math.max(view[1]+5*k,y-9*Math.min(1.2,k)-5*k),size:k}})}}
