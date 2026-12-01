// Orthographic illustrations for the six software groups.
export function paintDiagram(canvas, kind, ink, surface) {
  const ctx = canvas.getContext('2d');
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const scale = Math.min(w / 163, h / 116);
  ctx.setTransform(scale*dpr,0,0,scale*dpr,canvas.width*.5,canvas.height*.52);
  ctx.lineJoin='round';ctx.lineCap='round';
  const project = ([x,y,z])=>[(x-y)*.86,(x+y)*.37-z];
  function line(points, {fill, alpha=1, width=1, close=false}={}) {
    ctx.beginPath();
    points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.globalAlpha=1;ctx.fill()}
    ctx.globalAlpha=alpha;ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();ctx.globalAlpha=1;
  }
  function ring(r,z,count=42,angle=0){return Array.from({length:count},(_,i)=>[Math.cos(i*2*Math.PI/count+angle)*r,Math.sin(i*2*Math.PI/count+angle)*r,z])}
  function rect(x,y,z,a=0,b=0){return [[a-x,b-y,z],[a+x,b-y,z],[a+x,b+y,z],[a-x,b+y,z]]}
  function solid(lower,upper,light=.85){
    const front=lower.map((p,i)=>({i,depth:p[0]+p[1]+lower[(i+1)%lower.length][0]+lower[(i+1)%lower.length][1]})).sort((a,b)=>a.depth-b.depth);
    for(const {i} of front){const j=(i+1)%lower.length;line([lower[i],lower[j],upper[j],upper[i]],{fill:surface,alpha:light*.8,close:true,width:.8})}
    line(upper,{fill:surface,alpha:light,close:true,width:1.15});
  }
  function box(x,y,base,top,a=0,b=0){solid(rect(x,y,base,a,b),rect(x,y,top,a,b))}
  function cyl(r,z,rr,zz,n=24){solid(ring(r,z,n),ring(rr,zz,n))}
  // Registration lines are part of the drawings and remain subtler than the geometry.
  ctx.setLineDash([2.5,4]);line([[-46,0,-26],[49,0,-26]],{alpha:.28,width:.7});line([[0,-47,-26],[0,45,-26]],{alpha:.28,width:.7});ctx.setLineDash([]);
  if(kind==='filament'){
    cyl(3,-37,15,-23);cyl(15,-23,15,-18,6);cyl(22,-18,22,1,6);cyl(12,1,12,23,28);
    for(let z=3;z<=23;z+=3.8){line(ring(13,z,30),{close:true,alpha:.82,width:1.1})}
    cyl(12,23,12,26,28);line(ring(6,26,30),{close:true});line([[0,0,-41],[0,0,-51]],{alpha:.65});
  }else if(kind==='cooling'){
    box(26,26,-15,-7);
    cyl(22,-7,22,-4,36);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      const blade=[[5,0],[13,.1],[20,.25],[19,.52],[11,.52],[5,.2]];
      line(blade.map(([r,t])=>[r*Math.cos(a+t),r*Math.sin(a+t),-2]),{close:true});
    }
    cyl(5,-2,5,2);
  }else if(kind==='quality'){
    for(let i=0;i<7;i++){let r=28-i*1.6;box(r,r,-26+i*7,-22+i*7)}
    line(rect(13,13,20),{close:true,alpha:.55});
  }else if(kind==='strength'){
    const s=24, z=-24, t=24;
    for(const f of [rect(s,s,z),rect(s,s,t)])line(f,{close:true,width:1.25});
    for(const x of [-s,s])for(const y of [-s,s])line([[x,y,z],[x,y,t]]);
    for(let i=-16;i<=16;i+=8){
      line([[i,-s,t],[i,s,t],[i,s,z]],{alpha:.65});line([[-s,i,t],[s,i,t],[s,i,z]],{alpha:.65});
      line([[-s,s,i],[s,s,i],[s,-s,i]],{alpha:.65});
    }
  }else if(kind==='speed'){
    for(let i=0;i<5;i++){line([[-46-i*2,-8+i*4,-5+i*5],[-18,-8+i*4,-5+i*5]],{width:1.4,alpha:.5+i*.08})}
    box(17,14,-3,24,6,-4);box(12,10,-8,-3,6,-4);solid(ring(3,-23,6).map(([x,y,z])=>[x+6,y-4,z]),ring(10,-8,6).map(([x,y,z])=>[x+6,y-4,z]));
    for(let i=0;i<4;i++)line([[-17,14+i*5,-23],[20,14+i*5,-23]],{alpha:.8-i*.12})
  }else if(kind==='support'){
    box(24,21,-27,-24); box(6,16,-24,15,-15,0);
    for(let i=0;i<5;i++){let x=1+i*5;line([[x,-12,13],[x,-12,-23],[x,12,-23],[x,12,13]],{alpha:.75})}
    for(let z=-17;z<=9;z+=7)line([[1,12,z],[21,12,z],[21,-12,z]],{alpha:.55});
    box(24,16,15,22)
  }else{
    for(let i=0;i<6;i++)line(rect(31-i*2,27-i*2,-18),{close:true,alpha:.4+i*.08});
    box(19,15,-18,10);
    for(let z=-14;z<10;z+=4)line([[-19,15,z],[19,15,z],[19,-15,z]],{alpha:.58,width:.7});
    line(rect(14,10,10),{close:true,alpha:.65})
  }
}
