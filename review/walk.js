import * as T from 'three'
export function controls({cam,canvas,orbit,targets,info,hint,nav,xs,zs,days,people,visit,cancel,reduced,obstacles}){
 const keys=new Set(),ray=new T.Raycaster(),velocity=new T.Vector2(),center=new T.Vector2(),button=document.querySelector('#walk'),pad=document.querySelector('#pad'),dot=document.querySelector('#dot')
 let walking=false,yaw=0,pitch=0,last=0,start,near,step=0,refresh=0,drag=false
 const titles=['Open the notebook','Read the query','Inspect the dashboard','Try the demo','Check the stage','Browse the portfolio','Read the clock']
 const prompts=['Choose a dataset and find the column with the most missing values.','Which three teams have the highest average score? Group by team and sort your result.','Compare the tallest and shortest bars. What could explain the gap?','Bring a sample input. The mentor will show how a change in wording affects the result.','The microphone is ready for audience questions after the talk.','Bring one project and a short résumé for a feedback session.','A 24-hour build sprint is proposed. The start time is still open.']
 function exit(){
  walking=false;keys.clear();velocity.set(0,0);orbit.enabled=true;cam.fov=47;cam.updateProjectionMatrix()
  document.body.classList.remove('walking');button.textContent='Walk';hint.textContent='Drag to orbit · Scroll to zoom · Select a venue or day'
  dot.hidden=pad.hidden=true;info.hidden=true;start=null
 }
 function enter(){
  cancel();walking=true;orbit.enabled=false;info.hidden=true;button.textContent='Exit walk'
  nav.querySelectorAll('button').forEach(b=>b.classList.remove('active'))
  document.body.classList.add('walking');dot.hidden=pad.hidden=false
  cam.fov=68;cam.updateProjectionMatrix()
  const i=xs.findIndex((x,j)=>Math.abs(cam.position.x-x)<3&&Math.abs(cam.position.z-zs[j])<10)
  cam.position.set(i<0?1:xs[i]+.36,1.65,i<0?12:zs[i]+5.2);yaw=i<0?.04:-.07;pitch=i<0?.04:-.07
  hint.hidden=false;refresh=0;last=0
 }
 button.onclick=()=>walking?visit(-1):enter()
 const boxes=[...obstacles]
 for(let i=0;i<7;i++){
  const x=xs[i],z=zs[i]
  boxes.push([x,z-3.6,[9,9,5.6,13,5.6,9,9][i],8.8],[x-1.75,z+2.15,1.15,.46],[x+.36,z+2.52,.68,.97],[x+1.4,z+2.52,.72,.53])
 }
 for(const x of [-36,-24,-12,12,24,36])boxes.push([x,2,2.35,2.1],[x,-10,2.35,2.1],[x,5,.3,.3])
 function clear(x,z){
  return Math.abs(x)<42.5&&z<14.94&&z>-21&&boxes.every(([a,b,w,d])=>Math.abs(x-a)>w/2+.25||Math.abs(z-b)>d/2+.25)
 }
 function pick(x,y){
  ray.setFromCamera(center.set(x,y),cam);ray.far=walking?7:Infinity
  const hit=ray.intersectObjects(targets,false)[0]
  if(!hit)return
  const {kind,i}=hit.object.userData
  if(kind==='grounds')return
  return {i,kind,wave:hit.object.userData.wave}
 }
 function label({kind,i}){
  return kind==='walker'?'Greet the student':kind==='host'?'Talk to '+people[i]:kind==='prop'?titles[i]:kind==='bench'?'Read the campus guide':kind==='car'?'Check the shuttle route':kind==='palm'?'Check the trail marker':'Explore '+days[i].poster
 }
 function interact(hit){
  if(!hit)return
  const {i,kind}=hit;hit.wave?.()
  if(!walking&&['host','day','prop'].includes(kind)){visit(i,false,kind);return}
  const d=days[i],special={walker:['Student volunteer','“Hi! See the tall TDA sign across the road? Start there, or follow the numbered displays from the west end.”'],bench:['Waterfront walk','Follow the shore west for Python, SQL and Power BI. Head east for the keynote, careers and hackathon.'],car:['Campus shuttle','Proposed stops · West labs → AB5 → Hackathon pavilion. Service times are unconfirmed.'],palm:['Coastal trail','The promenade runs along the water. Look for the vertical TDA sign to return to AB5.']}[kind]
  info.hidden=false
  info.innerHTML='<button aria-label="Close">×</button><b>'+(special?'CAMPUS GUIDE':'DAY 0'+(i+1)+' · SAMPLE')+'</b><h2>'+(special?special[0]:kind==='host'?people[i]+' · '+d.guide:kind==='prop'?d.prop:d.poster)+'</h2>'+(special?special[1]:kind==='prop'?prompts[i]:kind==='host'?'“I’m '+people[i]+'. Here’s what we have planned for day 0'+(i+1)+'. '+d.sample+'.”':d.sample+'<p>Host · '+people[i]+'</p>')
  info.querySelector('button').onclick=()=>info.hidden=true
 }
 canvas.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];drag=false;if(walking)canvas.setPointerCapture(e.pointerId)})
 canvas.addEventListener('pointermove',e=>{
  if(!start)return
  if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)drag=true
  if(walking&&drag){yaw-=e.movementX*.004;pitch=T.MathUtils.clamp(pitch-e.movementY*.004,-1.35,1.35)}
 })
 canvas.addEventListener('pointercancel',()=>start=null)
 canvas.addEventListener('pointerup',e=>{
  if(start&&!drag)interact(pick(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2))
  start=null
 })
 addEventListener('keydown',e=>{
  const k=e.key.toLowerCase()
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(k==='escape'){if(!info.hidden)info.hidden=true;else visit(-1);return}
  if(/^[1-7]$/.test(k))return visit(+k-1)
  if(k==='e'&&walking&&!e.repeat)return interact(pick(0,0))
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){
   e.preventDefault();if(!walking)enter();keys.add(k)
  }
 })
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>{keys.clear();start=null})
 for(const b of pad.children){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
 function tick(now){
  if(!walking)return false
  const dt=Math.min(.065,(now-(last||now))/1000);last=now
  yaw+=(keys.has('arrowleft')-keys.has('arrowright'))*dt*1.85
  const v=new T.Vector2(keys.has('d')-keys.has('a'),(keys.has('s')||keys.has('arrowdown'))-(keys.has('w')||keys.has('arrowup')))
  v.normalize().multiplyScalar(keys.has('shift')?5.5:3.1).rotateAround(center.set(0,0),-yaw)
  velocity.lerp(v,1-Math.exp(-dt*14))
  const p=cam.position,dx=velocity.x*dt,dz=velocity.y*dt
  if(clear(p.x+dx,p.z))p.x+=dx
  if(clear(p.x,p.z+dz))p.z+=dz
  if(v.lengthSq())info.hidden=true
  step+=velocity.length()*dt*3.35
  p.y=T.MathUtils.damp(p.y,p.z>5.5&&p.z<12.5?1.58:1.65,16,dt)
  cam.rotation.set(pitch,yaw,reduced?0:.0025*Math.sin(step)*velocity.length(),'YXZ')
  cam.updateMatrixWorld()
  if(now>refresh){refresh=now+110;near=pick(0,0);hint.textContent=near?'E · '+label(near):'WASD to move · Drag to look · Shift to run · E to interact';dot.classList.toggle('hot',!!near)}
  return true
 }
 return {tick,exit}
}
