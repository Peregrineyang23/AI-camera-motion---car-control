// Slow, continuously joined paths with different waypoints on every visit.
function pharosDrift(random=Math.random){
  const {sin,cos,min,max}=Math;
  const pick=()=>random()*2-1;
  const knot=()=>[pick(),pick(),pick(),pick(),pick()];
  let phase=0;
  // Start at the central composition with a gentle, randomized departure.
  const a=knot(),path=[a.map(v=>-v),[0,0,0,0,0],a,knot()];
  const move=[0,0,0,0,0];
  function advance(dt){
    phase+=dt/5.8;
    while(phase>=1){
      phase--;path.shift();
      const next=knot();
      // Bias each new destination away from the last two views.
      for(let i=0;i<5;i++)next[i]=Math.tanh(1.8*next[i]-.74*(path[1][i]+path[2][i]));
      path.push(next);
    }
    // Cubic B-splines maintain continuous velocity and acceleration at joins.
    const u=phase,q=u*u,r=q*u;
    for(let i=0;i<5;i++)move[i]=((1-u)**3*path[0][i]+(4-6*q+3*r)*path[1][i]+
      (1+3*u+3*q-3*r)*path[2][i]+r*path[3][i])/6;
  }
  // Ease into the closest framing limit without a snap at the boundary.
  function limit(a,b,w){
    const k=max(0,1-Math.abs(a-b)/w);
    return min(a,b)-k*k*w*.25;
  }
  const within=(x,lo,hi)=>{
    const w=min(12,(hi-lo)*.35);
    return w<=0?(hi+lo)*.5:limit(-limit(-x,-lo,w),hi,w);
  };
  function frame(id,hull,stage,focal,pivot){
    const {left,right,top,bottom,W,H,small,L}=stage;
    const [orbit,crane,dolly,pan,lift]=move;
    const yaw=[0,.074,-.39,-.228,-.65,.048][id]+orbit*[.78,.44,.32,.37,.26,.285][id];
    const pitch=[.176,.036,.308,.067,.67,.028][id]+crane*[.067,.101,.144,.067,.109,.046][id];
    const c=cos(yaw),s=sin(yaw),up=sin(pitch),flat=cos(pitch);
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    // Project the extrema of the occupied cells, excluding loose spray and sparks.
    for(let i=0;i<hull.length;i+=3){
      const x=hull[i],y=hull[i+1]-pivot,z=hull[i+2],depth=x*s+z*c;
      const k=focal/(focal+y*up-depth*flat);
      const u=(x*c-z*s)*k,v=(y*flat+depth*up)*k;
      x0=min(x0,u);x1=max(x1,u);y0=min(y0,v);y1=max(y1,v);
    }
    const width=right-left,height=bottom-top;
    const fit=min(width/(x1-x0),height/(y1-y0));
    const preferred=id===0?L/360:id===1?min(H*.00139,W*(small?.00158:.000827)):
      id===2?H*.00122:id===4?H*.00132:H*.00138;
    const unit=limit(preferred*(1+dolly*.119),fit*(.962+.037*dolly),fit*.11);
    const midX=(small?(id?.501:.735):.725)*W;
    const midY=small?(top+bottom)*.5:H*.402;
    const cx=within(midX+pan*width*.087-(x0+x1)*unit*.5,left-x0*unit,right-x1*unit);
    const cy=within(midY+lift*height*.067-(y0+y1)*unit*.5,top-y0*unit,bottom-y1*unit);
    return {yaw,pitch,unit,cx,cy};
  }
  function reset(){
    // Re-enter the same centred lighthouse composition on the return leg.
    phase=0;move.fill(0);
    path.splice(0,4,a.map(v=>-v),[0,0,0,0,0],a,knot());
  }
  return {advance,frame,reset};
}
