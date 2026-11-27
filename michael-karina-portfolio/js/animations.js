(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;
  const mount = document.getElementById('threeCanvas');
  if (!mount) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',opacity:'.55',pointerEvents:'none'});
  mount.appendChild(canvas);
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  let w=0,h=0,points=[],raf;
  const resize=()=>{const dpr=Math.min(window.devicePixelRatio||1,1.5);w=mount.clientWidth;h=mount.clientHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);points=Array.from({length:Math.min(48,Math.floor(w/24))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+.4,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18}));};
  const draw=()=>{ctx.clearRect(0,0,w,h);points.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(142,190,255,.75)';ctx.fill();for(let j=i+1;j<points.length;j++){const q=points[j],dx=p.x-q.x,dy=p.y-q.y,dist=Math.hypot(dx,dy);if(dist<125){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(113,159,255,${(1-dist/125)*.12})`;ctx.lineWidth=.7;ctx.stroke();}}});raf=requestAnimationFrame(draw);};
  resize();draw();window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else draw();});
})();
