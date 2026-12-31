// Symbolic map overlays. All motion is derived from normalized playback time.
const tau = 2*Math.PI;
const gold="#ffdb89", blue="#84e6ff", red="#ff8562";
export function effect(ctx,animation,t,center,project,position){
  const p=project(position(center));
  if(p.z<=0)return;
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.lineCap="round";
  ctx.shadowBlur=9;
  function path(points,color,width,alpha=1,fill=false){
    ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
    ctx.strokeStyle=ctx.fillStyle=ctx.shadowColor=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    if(fill)ctx.fill();else ctx.stroke();
  }
  function ring(radius,color,width,alpha,jagged=0){
    const points=[];
    for(let i=0;i<=96;i++){
      const a=i*tau/96;
      const r=radius*(1+jagged*Math.sin(13*a+20*t)*Math.cos(7*a));
      points.push([Math.cos(a)*r,Math.sin(a)*r]);
    }
    path(points,color,width,alpha);
  }
  const kind=animation.kind;
  if(kind==="battle"||kind==="campaign"){
    const siege=kind==="campaign";
    const advance=Math.min(1,t/.64);
    for(let i=0;i<(siege?4:2);i++){
      ctx.save();
      ctx.rotate(i*tau/(siege?4:2)-.4);
      const x=106-advance*(siege?69:93);
      const color=siege||i===0?red:blue;
      path([[119,0],[x+13,0]],color,6,.92);
      path([[x,0],[x+19,-10],[x+15,0],[x+19,10]],color,1,1,true);
      ctx.restore();
    }
    if(siege)ring(29,blue,4,1);
    const pulse=Math.max(0,t-.55)/.45;
    if(pulse>0){
      ring(7+86*pulse,gold,3,1-pulse);
      for(let i=0;i<16;i++){
        ctx.rotate(tau/16);
        const r=8+pulse*(34+18*Math.sin(i*5));
        path([[r,0],[r+12,0]],gold,2,1-pulse);
      }
    }
  }else if(kind==="diffusion"){
    for(let i=0;i<7;i++){
      ctx.rotate(tau/7);
      const length=68+32*(1+Math.sin(i*9));
      const amount=Math.min(1,Math.max(0,(t-.04*i)*1.5));
      const points=[];
      for(let j=0;j<=30;j++){
        const u=amount*j/30;
        points.push([u*length, -22*Math.sin(Math.PI*u)]);
      }
      path(points,blue,1.6,.83);
      path([points.at(-1),points.at(-1)],gold,7);
    }
    ring(12+92*t,blue,2,1-t);
  }else if(kind==="expansion"){
    if(animation.from){
      const q=project(position(animation.from));
      if(q.z>0){
        const points=[];
        for(let j=0;j<=42;j++){
          const u=Math.min(1,t*1.5)*j/42;
          points.push([(q.x-p.x)*(1-u),(q.y-p.y)*(1-u)-38*Math.sin(u*Math.PI)]);
        }
        path(points,gold,3);
        path([points.at(-1),points.at(-1)],"#fff",9);
      }
    }
    ctx.rotate(Math.PI/4);
    for(const r of [12,18])path([[r,r],[-r,r],[-r,-r],[r,-r],[r,r]],gold,2);
    ring(22+55*t,gold,2,1-t);
  }else{
    const disaster=kind==="disaster";
    for(let i=0;i<3;i++){
      const phase=(t*2+i/3)%1;
      ring(9+phase*(disaster?120:55),disaster?(i===0?gold:red):gold,disaster?3:2,1-phase,disaster?.07:0);
    }
    if(disaster)ring(16+5*Math.sin(48*t),gold,6,.85,.18);
  }
  ctx.restore();
}
