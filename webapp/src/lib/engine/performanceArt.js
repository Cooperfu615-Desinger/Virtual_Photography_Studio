// Procedural, unbranded monochrome drawings. Coordinates and contours are
// original to this project. Each ID maps to a fixed view independent of color.
const defs='<defs><radialGradient id="g" cx=".35" cy=".26" r=".78"><stop stop-color="#fff"/><stop offset=".62" stop-color="#e5e8ec"/><stop offset="1" stop-color="#a7afb9"/></radialGradient><linearGradient id="m"><stop stop-color="#b2bac4"/><stop offset=".45" stop-color="#f7f8fb"/><stop offset="1" stop-color="#949da9"/></linearGradient></defs>';
const tag=(name,attrs,content='')=>'<'+name+' '+attrs+'>'+content+'</'+name+'>';
const group=(transform,content)=>tag('g','transform="'+transform+'"',content);
const path=(d,fill='none',w=1.3,stroke='#79818e')=>tag('path','d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"');
const oval=(x,y,w,h,fill='url(#g)',stroke='#9ba5b1')=>tag('ellipse','cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'" stroke="'+stroke+'"');
const box=(x,y,w,h,r=3,fill='url(#m)')=>tag('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="#89919a"');
const gray='url(#g)',silver='url(#m)',ink='#5a6470';
const ring=(x,y,r)=>oval(x,y,r,r,silver)+oval(x,y,r*.78,r*.78,ink)+oval(x-r*.21,y-r*.21,r*.31,r*.31,'#f8fbff');
function object(o){
  const c=o.code,t=o.type;
  if(t==='A'){
    const stem=['L03','L04','A12','A13'].includes(c);
    if(c==='A06')return path('M81 46Q118 44 100 74Q90 84 80 80',gray,4)+box(25,33,59,62,10)+oval(54,35,29,5,ink);
    if(c==='A10')return box(39,18,42,84,7)+box(41,17,38,4)+box(41,98,38,4);
    if(c==='L05')return box(49,12,22,12)+path('M49 24Q49 32 41 39Q37 45 40 98Q60 107 80 98Q83 45 79 39Q71 32 71 24Z',silver)+box(39,53,42,28);
    if(stem&&c!=='L03'){
      const w=c==='L04'?15:28;
      return oval(60,99,22,4)+box(58,58,4,41)+path('M'+(60-w)+' 18 Q29 92 60 68 Q91 92 '+(60+w)+' 18Z',gray)+oval(60,20,w,3,'#fff')+path('M40 40H80')+(c==='A13'?oval(81,22,11,11):'');
    }
    return (['L02','A08','A09'].includes(c)?path('M64 60L75 10',gray,5):'')+
      path('M31 31H89L82 101Q60 106 38 101Z',silver)+oval(60,31,29,5,'#eff2f5')+
      (c==='A05'?box(28,24,64,10)+box(34,53,52,28):c==='A08'?Array.from({length:10},(_,i)=>oval(44+8*(i%5),86+9*(i%2),4,4,ink)).join(''):c==='A09'?oval(60,58,16,16):path('M35 50H85'));
  }
  if(t==='B'){
    if(c==='B03'||c==='B04')return path('M37 56L60 110L83 56Z',silver)+path('M46 73L61 60M51 86L76 62M62 98L72 77M44 62L68 86M39 71L57 91')+(c==='B03'?oval(60,42,28,27):path('M35 59Q22 52 41 43Q31 33 54 27Q66 24 60 11Q81 20 76 32Q90 32 82 44Q101 50 86 59Z',gray)+path('M41 43L82 44M50 31L75 32'));
    if(c==='B05')return box(55,68,10,41)+box(34,14,52,68,19)+box(45,25,8,42)+box(65,25,8,42);
    if(c==='B06')return oval(60,60,40,39)+oval(60,60,14,13,'white')+path('M23 50Q29 73 41 55M75 87L80 82M57 31L65 34M90 45L82 49');
    if(c==='B07')return path('M60 100Q-5 33 60 33Q125 33 60 100Z',gray)+path('M60 35L39 22L57 26L60 15L65 25L82 20Z',ink)+path('M46 54v3M61 60v3M74 52v3M55 72v3',gray,3);
    if(c==='B08')return path('M36 72 Q45 37 72 17 L82 68',gray,3)+oval(39,78,21,22)+oval(80,77,21,22);
    if(c==='B09')return oval(60,70,39,21)+box(20,55,80,11)+oval(60,48,39,21);
    if(c==='B10')return path('M11 85Q7 23 60 29Q113 23 109 85Q60 49 11 85Z',gray)+path('M32 36L42 68M50 30L54 66M70 30L66 66M88 36L78 68');
    return box(57,55,6,57)+oval(60,40,c==='L07'?32:20,c==='L07'?32:20)+(c==='L07'?path('M60 40q12 -10 15 2Q74 63 50 54T47 22Q82 6 88 44','none',5):'');
  }
  if(t==='C'){
    if(c==='C05')return path('M37 30V57Q37 73 60 73Q83 73 83 57V30M60 73V112','none',3)+oval(36,28,11,16)+oval(84,28,11,16);
    if(c==='C06')return box(23,34,74,56,18)+path('M24 54H96')+oval(60,68,2,2,ink);
    if(c==='C09')return box(8,32,104,57,12)+box(29,38,62,45,2,ink)+path('M19 48V64M12 56H26','none',4)+oval(100,52,4,4)+oval(100,65,4,4);
    return box(33,9,54,102,10)+box(38,15,23,26,6)+ring(45,22,5)+ring(54,33,5)+(c==='C04'?box(31,56,58,6)+box(47,73,26,17):ring(45,33,5));
  }
  if(t==='D'){
    if(c==='D07')return box(24,15,72,90,1,'white')+box(31,23,58,58,0,'#d1d5dc');
    return box(24,27,18,9)+box(11,34,98,60,7)+box(13,49,94,39,3,c==='D03'?'#e8ecf0':'#aab0b7')+box(78,37,20,9)+
      (c==='D05'?box(43,23,34,15):'')+ring(60,65,c==='D04'?16:25)+(c==='D03'?box(28,91,64,6):'');
  }
  if(t==='E'){
    if(c==='E08')return box(54,15,12,76)+path('M54 91L60 109L66 91Z',gray)+path('M66 19H71V50');
    if(c==='E10')return path('M60 99L6 46Q60 -4 114 46Z',gray)+Array.from({length:9},(_,i)=>path('M60 99L'+(60+74*Math.sin((i-4)*.2))+' '+(99-74*Math.cos((i-4)*.2)))).join('');
    if(c==='L12')return path('M60 32Q32 21 9 27V89Q32 83 60 94Q88 83 111 89V27Q88 21 60 32Z',gray)+path('M60 32V94');
    return box(25,16,70,88)+path('M33 16V103')+(c==='E03'?box(41,34,43,55):c==='E04'?path('M39 30H85M39 40H85M39 50H60M39 60H60M39 70H60M39 80H60')+box(65,50,21,32):c==='E07'?path('M82 16V104','none',4):box(42,30,39,24));
  }
  if(t==='F'){
    const flower=(x,y,r)=>group('translate('+x+' '+y+') scale('+r+')',Array.from({length:c==='F03'?15:8},(_,i)=>group('rotate('+i*(c==='F03'?24:45)+')',oval(0,-16,c==='F01'?13:7,16))).join('')+oval(0,0,c==='F03'?16:10,c==='F03'?16:10,ink));
    return path('M60 40V106','none',4)+path('M60 87Q31 88 29 68Q50 65 60 87M60 75Q69 56 91 62Q87 76 60 75',silver)+
      (c==='F06'?flower(60,29,.65)+flower(37,44,.7)+flower(83,44,.7)+path('M15 49L53 111H67L105 49L60 65Z',gray):c==='F02'?path('M60 64Q30 60 35 18L48 29L60 15L72 29L85 18Q90 60 60 64Z',gray):flower(60,40,c==='F05'?.65:1));
  }
  if(t==='G'){
    if(c==='G03')return oval(60,76,51,14)+path('M27 72Q32 14 60 31Q88 14 93 72Z',gray)+box(28,60,64,12);
    if(c==='G04'||c==='G05')return path('M60 14V98Q72 115 78 97','none',3)+path('M6 62Q60 -23 114 62Q91 53 76 62Q60 53 44 62Q29 53 6 62Z',c==='G04'?'white':silver)+path('M44 62Q47 34 60 20Q73 34 76 62');
    if(c==='G07')return box(12,32,96,56,8)+path('M13 36L60 68L107 36')+box(53,59,14,10);
    return path('M11 46H109M45 54Q60 45 75 54','none',4)+[15,66].map(x=>box(x,45,39,31,13,c==='G02'?ink:gray)).join('');
  }
  if(c==='H05')return box(54,65,12,43)+oval(60,42,31,34)+oval(60,42,26,29);
  if(c==='H06')return box(45,14,30,18)+box(50,32,20,12)+box(25,44,70,57,9)+box(37,55,46,36);
  if(t==='I')return box(52,15,12,90)+box(52,78,12,27);
  return box(42,54,36,52)+box(46,44,28,13)+(c==='L01'?path('M49 43V11L71 25V43Z',gray):box(49,11,22,34));
}
// Lid opening, brow rise, brow slope, lip corner lift, asymmetry.
// Values use the same eye line for the three comparable strength views.
const expressions={
 A01:[4,0,0,0],A02:[5.5,2,1,1],A03:[3.4,1,1,0,1],A04:[3,-1,0,-1],A05:[4,0,2,3],A06:[2.8,-1,1,1],
 A07:[4.1,-1,1,0],A08:[2.2,-2,0,0],A09:[2.3,2,3,0],A10:[4,-2,-2,0],A11:[5,3,0,1,3],
 B01:[3.8,1,1,5],B02:[3,0,1,4,2],B03:[3,3,0,8],B04:[4.6,2,1,6],B05:[1.2,0,1,8],B06:[3.4,0,0,3],B07:[2,3,2,9],B08:[4,0,1,5,4],B09:[0,3,0,8],
 C01:[2.8,-2,0,0],C02:[4,1,0,4,1],C03:[2.5,-3,-1,-1],C04:[2.6,0,0,5,4],C05:[3,0,.5,2,1],C06:[2,-2,2,-2],
 D01:[4,-1,-4,-3],D02:[4.1,1,-3,4],D03:[5,2,1,0],D04:[4.5,1,3,-1],D05:[2,2,1,2],D06:[2.5,0,0,7],D07:[4,1,2,4],
 E01:[3.1,0,5,-5],E02:[3,-2,-6,-3],E04:[4.5,2,4,-4],E05:[3.2,0,6,-2],E06:[3.7,1,5,-4],E07:[3.1,0,5,4,3],
 F01:[5,3,1,0],F02:[4,0,4,-2],F03:[6,5,1,4],F05:[4,0,-2,0,3],G01:[0,-1,1,1]
};
function portrait(o,eyesOnly=false){
  const c=o.code,scale=o.strength==='subtle'?.55:o.strength==='pronounced'?1.48:1;
  const legacy=({L01:[0,0,7],L02:[0,9,0],L03:[0,-9,0],L04:[0,-12,30],L05:[0,17,0]})[c]||[];
  const yaw=o.yaw||legacy[0]||0,pitch=o.pitch||legacy[1]||0,roll=o.roll||legacy[2]||0;
  const focus=o.eye||({V02:[.5,0],V03:[0,-.7],V04:[0,.7],V05:[1,0],V06:[0,-1],V07:[0,1],V08:[-.6,-.25],V09:[-1,0],W02:[0,1],W03:[0,-1],W04:[-.7,0],W05:[1,0],X05:[0,1],L03:[0,1],L04:[-1,0],L05:[1,0],L06:[0,-1]})[c]||(/^[XY]/.test(c)?[0,.7]:c.startsWith('Z')?[.8,0]:[0,0]);
  const faceShift=-yaw*.36;
  const parts=[];
  const [lid,rise,slope,arc,asym=0]=expressions[c]||expressions.A01;
  const open=/^F0[13]|A11/.test(c);
  const eyeY=54;
  for(const d of [-1,1]){
    const x=60+15*d;
    const shut=o.eyeDetail?o.eyeDetail.includes('closed')||o.eyeDetail.includes('winking')&&d===(o.eyeDetail.startsWith('left')?1:-1):lid===0||c==='B04'&&d===-1;
    const w=shut?0:Math.max(1,4+(lid-4)*scale);
    const brow=slope;
    const lift=(rise+asym*d)*scale;
    parts.push(path('M'+(x-d*9)+' '+(43-brow*scale-lift)+'q'+(d*10)+' -5 '+(d*19)+' '+(brow*scale+1), 'none',2.3,ink));
    if(!shut){
      parts.push(oval(x,eyeY,9,w,'white'));
      parts.push(oval(x-focus[0]*4,eyeY+focus[1]*1.7,3.8,Math.min(w,4),ink));
      parts.push(oval(x-focus[0]*4+1,eyeY-1+focus[1]*1.7,.9,.9,'white','white'));
    }
    parts.push(path('M'+(x-9)+' '+eyeY+'q9 '+(shut?5:-w*1.85)+' 18 0','none',1.4,ink));
  }
  const eyes=parts.join('');
  if(eyesOnly){
    const [x,y]=focus;
    const arrow=x||y?group('translate(60 84) rotate('+(Math.atan2(y,-x)*180/Math.PI)+')',path('M-6 0H6L3 -3M6 0L3 3','none',1.6,ink)):oval(60,84,2,2,ink);
    return group('translate(-24 -10) scale(1.4)',eyes)+arrow;
  }
  const cheeks=c==='D03'||c==='D01'?7*scale:0;
  const shape='M25 52Q22 9 60 10Q98 9 95 52Q'+(94+cheeks)+' 88 65 101Q60 103 55 101Q'+(26-cheeks)+' 88 25 52';
  const corner=asym*2*scale;
  let mouth=path('M48 '+(80-arc*scale)+'Q60 '+(81+arc*.4*scale)+' 72 '+(80-arc*scale+corner),'none',2.5,'#8d8389');
  if(['B07','B04','B05','B09'].includes(c))mouth=path('M47 76Q60 79 73 76Q60 '+(86+9*scale)+' 47 76Z','white');
  if(['D04','D05','D01'].includes(c))mouth=oval(60,80,c==='D05'?5:9,3.7*scale,'#ad9fa7')+path('M55 80H65');
  if(['D07','D02'].includes(c))mouth+=oval(60,82,5,(c==='D02'?8:3)*scale,'#b2a5aa');
  if(open||['A07','A09','F02'].includes(c))mouth=oval(60,80,open?6:9,(open?5:2)*scale,ink);
  if(c==='F03'||c==='B03')mouth=path('M47 76Q60 80 73 76Q60 '+(87+8*scale)+' 47 76Z',ink)+path('M49 78Q60 81 71 78','none',2,'white');
  if(c==='E06')mouth=path('M49 83Q60 77 71 83','none',3,ink);
  const accents=(c==='E04'?oval(77,60,1.7,3,'#bacad7'):'')+(c==='D06'?path('M52 64L55 62M65 62L68 64'):'');
  const mask=tag('clipPath','id="mask"',path(shape,'white'));
  const cheeksShade=oval(40,66,11,6,'#d9dbdf','none')+oval(80,66,11,6,'#d9dbdf','none');
  const features=cheeksShade+eyes+path('M60 56Q58 65 56 68L60 70L64 68','none',1.1,'#aab0b7')+mouth+accents;
  const face=oval(25,58,5,10)+oval(95,58,5,10)+path(shape,gray,1,'#c5ccd4')+mask+
    path('M25 47Q21 9 60 8Q99 9 95 47Q87 22 60 24Q33 22 25 47Z','#bbc1c8',.8,'#b3bac4')+
    tag('g','clip-path="url(#mask)"',group('translate('+(60+faceShift)+' '+(55-pitch*.4)+') scale('+(1-Math.abs(yaw)/185)+' 1) translate(-60 -55)',features));
  return path('M44 88L42 100Q9 105 7 120H113Q107 105 78 100L76 88Z',silver)+group('rotate('+(-roll)+' 60 93)',face);
}
const tips={
 A:[[28,108],[36,83],[36,83],[86,63],[69,94],[90,87],[38,97],[38,97]],
 B:[[56,51],[53,51],[60,54],[45,43],[42,43],[46,38],[60,46],[47,35],[49,54],[48,54]],
 C:[[33,48],[44,56],[36,44],[47,26],[34,31],[40,36],[45,25]],
 D:[[28,44],[28,44],[26,44],[29,48],[27,45],[28,57],[43,45],[59,50],[28,45],[34,60]],
 E:[[55,29],[70,27],[51,40],[35,38],[47,49],[79,65],[71,9],[35,69]],
 F:[[49,59],[47,61],[86,82],[60,68],[38,99],[53,72],[44,87],[44,55]],
 G:[[40,42],[40,44],[60,66],[50,62],[51,57],[42,35],[59,87],[42,89],[36,100],[54,78]],
 H:[[54,82],[47,34],[42,90],[47,47],[50,55],[49,53]]
};
const oldTips='A05 F01 C04 A07 C05 C07 A05 E07 F01 F07 G07 F02 E06 A04 A04 A07 D02 D07 D01 E05 B09 B01 C06 C07 G06 B01 B04 F07 F07 F05 H05 B10 C04 A01 E07 H01 E02 C02 A02 D01 D02 A01 A01 B09 B10 D01 A01 A01 G07 B03 G01 A03'.split(' ');
function gesture(o,held=''){
  const c=o.original&&o.code!=='H05'?oldTips[+o.code.slice(1)-1]:o.code;
  const [x,y]=tips[c[0]][+c.slice(1)-1];
  const both=/雙|交叉|另一側|舉高|疊手|交疊|另一手/.test(o.zh)||o.count==='both'||['H02','H05','A04','E04'].includes(c);
  const face=group('translate(31 8) scale(.48)',portrait({code:'A01'}));
  const torso=path('M40 56Q60 48 80 56Q96 63 90 84L83 120H37L30 84Q24 63 40 56Z',gray);
  let details='';
  if(c.startsWith('C'))details=path('M42 32Q37 56 27 67M78 32Q85 56 93 67','none',8,'#afb6c0');
  if(/^G0[12]/.test(c))details=oval(42,43,3,5);
  if(/^G0[345]/.test(c))details=path('M47 54Q60 79 73 54')+oval(60,66,2,3);
  if(c==='G06')details=oval(53,34,6,4,'none')+oval(67,34,6,4,'none')+path('M59 34H61');
  if(/^G0[789]|G10|A0[78]/.test(c))details=path('M36 86Q60 91 84 86','none',3);
  if(c.startsWith('F'))details=path('M37 58L50 53L60 65L70 53L83 58L79 90H41Z',silver)+path('M60 65V89M45 57L50 67L60 65L70 67L75 57');
  if(c==='F04')details+=path('M59 65V89M62 65V89')+box(57,68,6,8);
  if(c==='F06')details+=path('M52 57V79M68 57V79','none',2);
  if(c==='F08')details=path('M44 53V71H76V53M44 71L40 96H80L76 71','none',3);
  if(c==='G07')details+=box(53,83,14,9);
  if(c==='G08'||c==='G09')details+=path(c==='G08'?'M38 86Q61 109 83 86':'M38 84Q32 107 54 95','none',2);
  if(c==='G10')details+=path('M44 55L82 85M76 55L38 85','none',1.5);
  const hands=[];
  for(const side of both?[1,-1]:[1]){
    const sx=side>0?34:86;
    let ex=side>0?x:120-x;
    const elbow=side>0?21:99;
    if(c==='H06'&&side<0)ex=103;
    const ey=y<30?36:y>83?81:86;
    const d='M'+sx+' 65L'+elbow+' '+ey+'L'+ex+' '+y;
    const poseAngle=c==='D05'||c==='D04'||c.startsWith('B')||c==='G01'?0:(Math.atan2(ex-elbow,ey-y)*57.3);
    let fingers=/^D0[12]/.test(c)?'M-3 0L-8 -18M1 0L6 -18':c==='D04'?'M0 0L-2 -12':/^B0[12347]|G01/.test(c)?'M0 0V-14':'M-4 0V-9M-1 0V-11M2 0V-10M5 0V-7';
    if(c==='D06') fingers='M-4 -3H5M-4 -6H4';
    if(c==='D03') fingers='M0 0Q-9 -3 -7 -10Q1 -17 1 0M2 0L5 -14M4 0L9 -11';
    if(c==='D09') fingers='M-2 0Q-8 -13 -1 -13Q4 -13 0 -8';
    if(c==='D10') fingers='M-4 0Q-9 -10 -6 -8M0 0Q-2 -12 2 -8M4 0Q5 -11 8 -7';
    if(c==='D05'||c==='E03') fingers='M-5 1L-11 -7M-3 0L-6 -13M0 0V-15M3 0L6 -13M5 1L10 -9';
    if(c==='E04') fingers='M-4 0V-14M2 0H14';
    if(o.id?.includes('heart'))fingers='M-3 0L4 -10M4 0L-3 -8';
    const hand=oval(0,0,6,8)+path(fingers,'none',3.6,'#abb4bf')+path(fingers,'none',2.3,'#e5e8ea');
    hands.push(path(d,'none',12,'#b4bdc8')+path(d,'none',10,'#e1e5eb')+group('translate('+ex+' '+y+') rotate(' +poseAngle+')',hand));
  }
  const arm=path('M86 65L92 88L88 114','none',12,'#b4bdc8')+path('M86 65L92 88L88 114','none',10,'#e1e5eb');
  const body=torso+(!both?arm:'')+face+details+hands.join('')+held;
  if(/^G0[12]/.test(c))return group('translate(-47 -50) scale(2.3)',body);
  if(c.startsWith('B')||c==='G06')return group('translate(-30 -10) scale(1.5)',body);
  if(/^G0[789]|G10|F0[457]/.test(c))return group('translate(-47 -92) scale(1.8)',body);
  if(c.startsWith('H'))return group('translate(3 1) rotate(-76 60 60) scale(.95)',body);
  if(o.scope==='squatting')return group('translate(18 2) scale(.70)',body)+path('M25 112L19 82Q20 74 29 75L57 105H64L91 75Q100 74 101 82L95 112',silver);
  return body;
}
export function artwork(part,o,grip=false){
  let art='';
  if(!o?.code)return '';
  if(part==='prop'){
    const use=o.use||'';
    const near=/mouth|straw|sipping|lips|bite|nose/.test(use);
    const both=use.includes('both hands');
    const atHip=use.includes('hip')||use==='at her side';
    const x=near?54:both?60:atHip?31:40;
    const y=near?62:atHip?92:72;
    const prop=group('translate('+(x-19)+' '+(y-19)+') scale(.32)',object(o));
    const gripLines=path('M'+(x-10)+' '+y+'h7m-7 3h7m-7 3h6','none',2.5,'#d1d6dd');
    art=grip?gesture({code:near?'B03':atHip?'A07':both?'F06':'F01',zh:both?'雙手':'手持'},prop+gripLines):object(o);
  }
  else if(part==='gesture')art=gesture(o);
  else art=portrait(o,part==='gaze');
  const view=part==='gaze'?'0 35 120 60':'0 0 120 120';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" stroke-linecap="round" stroke-linejoin="round">'+defs+art+'</svg>');
}

// Cropped feature studies are independent from the face shapes on user cards.
export function featureArt(field,value){
  if(!value)return '';
  const face={code:'A01'};
  let view='15 26 90 45',detail='';
  if(field==='eyes'){
    face.code=({ 'slightly widened eyes':'A11','wide eyes':'F03','slightly narrowed eyes':'C05','narrow open eye slits':'B05','drooping eyelids':'C06','half-open eyes':'A09','tightly closed eyes':'E02' })[value]||'A01';
    face.eyeDetail=value;
  }else if(field==='lips'||field==='teeth'||field==='corner'){
    view='29 65 62 31';
    face.code=({'pouting lips':'D04','puckered kiss':'D05','tongue tip showing':'D07','tongue out':'D02','small round mouth':'F01','open mouth':'F03','parted lips':'A07','barely parted lips':'A09','toothy smile':'B05','open toothy laugh':'B07','upper teeth showing':'B04','upturned lip corners':'B01','left lip corner raised':'B08','right lip corner raised':'B08','downturned lip corners':'E01','lightly pressed lips':'E06','tightly pressed lips':'E05'})[value]||'A01';
    if(value==='biting lower lip')detail=oval(60,81,5,2,'white');
    if(value==='hint of upper teeth')detail=path('M53 80H67','none',1.7,'white');
  }else if(field==='brow'){
    face.code=({'slightly raised brows':'A02','raised brows':'F03','left brow arched':'F05','right brow arched':'F05','slight frown':'A10','knitted brows':'E02','inner brows raised':'E01','brows slightly lowered':'C01'})[value]||'A01';
  }else if(field==='tears'){
    if(value!=='dry eyes')detail=oval(74,59,2,1.4,'#a1b3cb');
    if(['tear tracks','tears rolling down','one teardrop'].includes(value))detail+=oval(76,65,2,4,'#a1b3cb');
    if(value==='tears rolling down')detail+=oval(43,66,2,6,'#a1b3cb');
  }else return '';
  let drawing=portrait(face)+detail;
  if(value.startsWith('right ')&&field!=='eyes')drawing=group('translate(120 0) scale(-1 1)',drawing);
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'">'+defs+drawing+'</svg>');
}
