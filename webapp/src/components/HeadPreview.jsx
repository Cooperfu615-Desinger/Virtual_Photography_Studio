import {useEffect,useRef,useState} from 'react';
import {axes,axesZh,angles,direction,frameSign} from '../lib/engine/performanceHead.js';

// Original parametric head mesh. Rotate points around the neck, sort by
// camera depth and light the surface in camera space. No GPU dependency.
function draw(canvas,a,eye,closed) {
  const g=canvas.getContext('2d');
  const [y,p,r]=[a.yaw,a.pitch,a.roll].map(v=>v*Math.PI/180);
  const {sin,cos}=Math;
  function project(x,b,z){
    const h=x*cos(y)-z*sin(y),d=z*cos(y)+x*sin(y);
    const v=b*cos(p)-d*sin(p);
    return [150+h*cos(r)+v*sin(r),131+v*cos(r)-h*sin(r),d*cos(p)+b*sin(p)];
  }
  function oval(x,b,w,h,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,b,w,h,0,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#fff';g.fillRect(0,0,300,300);
  const shade=g.createLinearGradient(0,185,0,300);
  shade.addColorStop(0,'#a7afb8');shade.addColorStop(1,'#e3e6ea');
  g.fillStyle=shade;g.beginPath();g.moveTo(115,155);g.lineTo(185,155);g.bezierCurveTo(170,280,292,213,300,300);g.lineTo(0,300);g.bezierCurveTo(8,213,130,280,115,155);g.fill();
  const faces=[];
  function mesh(at,base,steps=38){
    const surface=Array.from({length:steps+1},(_,i)=>Array.from({length:steps*2+1},(_,j)=>at(Math.PI*(i/steps-.5),Math.PI*(j/steps-1))));
    for(let i=0;i<steps;i++)for(let j=0;j<steps*2;j++){
      const quad=[surface[i][j],surface[i][j+1],surface[i+1][j+1],surface[i+1][j]];
      const [[x,b,z],[u,v,w],,[l,m,n]]=quad;
      const nx=(v-b)*(n-z)-(w-z)*(m-b),ny=(w-z)*(l-x)-(u-x)*(n-z),nz=(u-x)*(m-b)-(v-b)*(l-x);
      if(nz<=0)continue;
      const value=Math.round(base+55*(nz*.72-nx*.35-ny*.58)/Math.hypot(nx,ny,nz));
      faces.push([quad.reduce((t,q)=>t+q[2],0)/4,quad,'rgb('+value+','+(value+3)+','+(value+7)+')']);
    }
  }
  function surface(v,t){
    const x=74*cos(v)*sin(t)*(1-.19*Math.max(0,sin(v))),b=99*sin(v);
    const bell=(cx,cy,w,h)=>Math.exp(-(((Math.abs(x)-cx)/w)**2+((b-cy)/h)**2));
    const relief=18*bell(0,19,10,12)+10*bell(0,4,8,24)-6*bell(29,0,18,10)+5*bell(0,51,25,15)+5*bell(30,-15,23,10);
    return project(x,b,84*cos(v)*cos(t)+(cos(t)>0?relief:0));
  }
  mesh(surface,185);
  for(const side of [-1,1])mesh((v,t)=>project(side*71+10*cos(v)*sin(t),9+21*sin(v),12*cos(v)*cos(t)),177,12);
  for(const [,quad,color] of faces.sort((a,b)=>a[0]-b[0])){
    g.beginPath();for(const [x,b] of quad)g.lineTo(x,b);g.closePath();g.fillStyle=g.strokeStyle=color;g.lineWidth=1;g.fill();g.stroke();
  }
  function line(coords,color,width){
    g.beginPath();
    for(const [v,t] of coords){
      const [x,b]=surface(v,t);g.lineTo(x,b);
    }
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke();
  }
  for(const side of [-1,1]){
    if(side*y<-.98)continue;
    line([[-.15,.17*side],[-.20,.41*side],[-.17,.65*side]],'#858992',3.6);
    const [x,b]=surface(0,.4*side);
    const w=15*Math.max(.2,cos(y-.4*side));
    g.save();g.translate(x,b);g.rotate(-r);
    if(!closed){
      oval(0,0,w,6,'#f9f9fc');oval(-eye[0]*w*.44,eye[1]*3,Math.min(w,5),5,'#595e69');oval(-eye[0]*w*.44+1,eye[1]*3-1,1,1,'white');
    }
    g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(0,closed?6:-10,w,0);g.strokeStyle='#616875';g.lineWidth=1.8;g.stroke();g.restore();
  }
  line([[.49,-.26],[.5,0],[.49,.26]],'#989fa7',2.3);
}
export default function HeadPreview({model,locks,context,apply,part}){
  const ref=useRef();
  const [fallback,fail]=useState(false);
  const s=model.state.head,o=model.item.head;
  const a=angles(o,s);
  const sign=frameSign(locks,context.action);
  const screen=s.screen&&sign;
  const eye=model.rules.gaze.eye;
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{if(ref.current)try{draw(ref.current,a,eye||[0,0],model.rules.expression.closed)}catch{fail(true)}});
    return ()=>cancelAnimationFrame(frame);
  },[a,eye,model.rules.expression.closed]);
  const edit=delta=>apply({head:{...(!o?.code||o.original?{id:'head-v2-1'}:{}),...delta}});
  return <section className="bp-head">
    {fallback?<p>立體預覽無法使用，仍可調整角度。</p>:<canvas ref={ref} width="300" height="300" aria-label="灰白頭肩預覽"/>}
    {part==='head'&& <fieldset disabled={!!s.locked}>
      <button type="button" disabled={!sign} onClick={()=>edit({screen:!screen})}>{screen?'畫面方向':'人物方向'}{!sign?' · 機位未確定或側向':''}</button>
      {Object.entries(axes).map(([k,steps])=>{
        const d=k==='pitch'||!screen?1:sign,v=a[k]*d;
        return <label key={k}>{axesZh[k]} · {direction(v,k)} {Math.abs(v)}°
          <input type="range" min="0" max={steps.length-1} step="1" value={steps.indexOf(v)} onChange={e=>edit({[k]:steps[e.target.value]*d})}/>
        </label>;
      })}
      <button type="button" onClick={()=>edit({id:'head-v2-1'})}>重設為自然端正</button>
    </fieldset>}
  </section>;
}
