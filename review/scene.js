import {district,pedestrian} from './district.js'
import {controls} from './walk.js'
const obstacles=[]
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
const V=T.Vector3,scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.05,400),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,1.5))
const orbit=new OrbitControls(cam,r.domElement),nav=document.querySelector('nav'),info=document.querySelector('aside'),hint=document.querySelector('#hint')
orbit.enableDamping=true;orbit.maxPolarAngle=Math.PI*.497;orbit.minDistance=1.1;orbit.maxDistance=260
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)}
resize();onresize=resize
scene.fog=new T.FogExp2(0xd2aa95,.009)
scene.add(new T.HemisphereLight(0xfff1ed,0xb7a7a0,.79))
const sun=new T.DirectionalLight(0xffd2a4,1.74)
sun.position.set(-28,22,13);scene.add(sun)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-43,right:43,top:23,bottom:-23,far:96});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018
const loader=new GLTFLoader(),days=await (await fetch('program.json')).json(),targets=[],hosts=[],xs=[-30,-18,-9,0,9,18,30],zs=[-3,-1,-5,0,-5,-1,-3],people=['Dev','Mira','Kabir','Tara','Neil','Isha','Ravi']
function selectable(o,i,kind){o.userData={i,kind};targets.push(o);scene.add(o);return o}
for(const file of ['campus','hosts','quay','details','street','marina']){
 const gltf=await loader.loadAsync(file+'.glb'),groups={}
 gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o.isMesh){
 const [id,m]=o.name.split('_'),key=id+'_'+m
 if(id.startsWith('host'))return
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld)
 ;(groups[key]??={mat:o.material,list:[]}).list.push(g)
 }})
 for(const [key,{mat,list}] of Object.entries(groups)){
 const [id,m]=key.split('_'),i=Number(id.slice(-1))-1
 if(['mint','pink','white','lamp'].includes(m)){mat.emissive.copy(mat.color);mat.emissiveIntensity=1.8}
 if(m==='glass'){mat.color.set(0x252139);mat.metalness=.18}
 const o=new T.Mesh(mergeGeometries(list),mat);o.castShadow=o.receiveShadow=true
 
 selectable(o,i,id.startsWith('boat')?'grounds':id.replace(/[0-9]/g,''))
 }
}
function print(text,x,y,z,w,h,i,color='#fff3dc'){
 const c=document.createElement('canvas');c.width=1024;c.height=256
 const a=c.getContext('2d');a.fillStyle=color;a.font='900 190px Arial';a.textAlign='center';a.textBaseline='middle'
 a.scale(995/a.measureText(text).width,1.43);a.fillText(text,a.measureText(text).width/2+5,94)
 const tex=new T.CanvasTexture(c);tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
 o.position.set(x,y,z);selectable(o,i,'day')
}
print('DATAVISTA',0,4.39,3.08,10.5,1.32,3)
;[...'TDA'].forEach((c,j)=>print(c,0,12.38-j*1.93,1.64,1.32,1.92,3))
days.forEach(({poster},i)=>{
 const x=xs[i],z=zs[i],col=['#67ffea','#ff588a','#ffb766'][i%3]
 print(i===3?'AB5   /   AI LAB':poster,x,2.51,z+1.1,3.3,.48,i)
 print('0'+(i+1),x-1.75,1.47,z+2.395,.87,.88,i,col)
 print(poster,x-1.75,.885,z+2.395,.86,.197,i)
})
await district({scene,r,targets,xs,zs,loader,hosts,obstacles})
const sea=new Reflector(new T.PlaneGeometry(720,720),{textureWidth:768,textureHeight:512,color:0x829598})
sea.rotation.x=-Math.PI/2;sea.position.y=-.62;scene.add(sea)
sea.material.uniforms.tick={value:0}
sea.material.fragmentShader='uniform float tick;\n'+sea.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec4 uv=vUv;vec2 p=uv.xy/uv.w;float wave=sin(730.*p.y+tick+3.*sin(p.x*83.+tick))+.6*sin(1473.*p.y+sin(97.*p.x)+tick);uv.y+=uv.w*.008*wave;vec4 base=texture2DProj(tDiffuse,uv);base.rgb=mix(base.rgb,vec3(.48,.51,.56),smoothstep(.99925,1.,gl_FragCoord.z));base.rgb=mix(base.rgb,vec3(.021,.095,.098),.54);`)
// Reuse the water's reflection pass for the damp road.
sea.material.vertexShader='varying vec3 surface;\n'+sea.material.vertexShader.replace('void main() {','void main() { surface=(modelMatrix*vec4(position,1.)).xyz;')
sea.material.fragmentShader='varying vec3 surface;\n'+sea.material.fragmentShader.replace('base.rgb=mix(base.rgb,vec3(.021,.095,.098),.54);',`
 vec2 q=surface.xz;
 float w=sin(q.x*1.8+q.y*7.+tick*1.4+sin(q.x*.9+tick))+sin(q.y*13.3+1.7*sin(q.x*2.2+tick*.7)+tick*1.7);
 float farFade=smoothstep(28.,190.,distance(surface,cameraPosition));
 base.rgb=mix(base.rgb,vec3(.012,.077,.085),.55);
 base.rgb*=1.+(.18*w+.05*wave)*(1.-farFade);
 base.rgb+=.13*smoothstep(1.82,2.,w)*(1.-farFade);
 base.rgb=mix(base.rgb,vec3(.27,.31,.33),farFade);
`)
const wet=new T.ShaderMaterial({vertexShader:sea.material.vertexShader,fragmentShader:sea.material.fragmentShader})
wet.uniforms=sea.material.uniforms;wet.transparent=true;wet.depthWrite=false
wet.fragmentShader=wet.fragmentShader.replace('*.008*wave','*.0025*wave')
wet.fragmentShader=wet.fragmentShader.replace('color ), 1.0','color ), 0.24')
const asphalt=new T.Mesh(new T.PlaneGeometry(86,6.88),wet)
asphalt.rotation.x=-Math.PI/2;asphalt.position.set(0,-.065,9);asphalt.renderOrder=4
const reflect=sea.onBeforeRender
sea.onBeforeRender=function(...args){asphalt.visible=false;reflect.apply(this,args);asphalt.visible=true}
scene.add(asphalt)
const probeMap=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const cameraProbe=new T.CubeCamera(.2,350,probeMap)
cameraProbe.position.set(0,3,3.5)
sea.visible=asphalt.visible=false;cameraProbe.update(r,scene);sea.visible=asphalt.visible=true
for(const o of targets)if(o.material.name==='glass'){
 const m=o.material
 m.envMap=probeMap.texture;m.envMapIntensity=1.25;m.metalness=.39;m.roughness=.16;m.color.set(0x456075);m.needsUpdate=true
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 wall;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wall=position;')
  shader.fragmentShader='varying vec3 wall;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    vec2 cell=vec2(floor(wall.x),floor(wall.y/3.18));
    float lit=step(.65,fract(sin(dot(cell,vec2(31.75,33.73)))*3423.4));
    float slat=smoothstep(.15,.24,fract(wall.y*14.));
    totalEmissiveRadiance+=step(3.2,wall.y)*lit*vec3(.32,.144,.046)*(.37+.63*slat);`)
 }
}
const glow=document.createElement('canvas');glow.width=glow.height=128
const ctx=glow.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#fff');grad.addColorStop(.25,'#ffffff52');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const halo=new T.CanvasTexture(glow)
function shine(x,y,z,w,h,color,opacity){
 const o=new T.Sprite(new T.SpriteMaterial({map:halo,color,depthWrite:false,transparent:true,opacity,blending:T.AdditiveBlending}))
 o.position.set(x,y,z);o.scale.set(w,h,1);scene.add(o)
}
for(let k=-18;k<=18;k++)for(const y of [3.68,5.09])shine(k*.293,y,3.13,.6,.55,0xff8a36,.47)
for(const x of [-36,-24,-12,12,24,36])shine(x,3.65,5.18,2.2,2.2,0xffb64e,.63)
for(let i=0;i<7;i++){
 const x=xs[i],z=zs[i]
 const shade=new T.Mesh(new T.PlaneGeometry(1.12,.72),new T.MeshBasicMaterial({map:halo,color:0x190f27,transparent:true,opacity:.8,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;shade.position.set(x+.36,.009,z+2.53);scene.add(shade)
}
print('24:00',31.4,1.14,-.42,.42,.145,6)

const lights=[]
for(const x of [-4,4]){
 const l=new T.PointLight(x<0?0xff2871:0x22faff,17,7);l.position.set(x,2.97,2.44);scene.add(l);lights.push(l)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let flight,active=-1
function visit(i,immediate=false,kind='day'){
 walk.exit();active=i
 const wide=cam.aspect>1.2,x=xs[i],z=zs[i],overview=i===-2
 const end=i<0?(overview?new V(6,26,Math.max(52,94/cam.aspect)):new V(6,2.1,Math.max(23,28/cam.aspect))):new V(x+1.24,1.63,z+(Math.max(6.9,6.6/cam.aspect)))
 const aim=i<0?(overview?new V(0,1,0):new V(-.85,6.1,0)):new V(x-.18,1.33,z+1.9)
 flight={start:performance.now(),a:cam.position.clone(),b:orbit.target.clone(),end,aim,d:immediate||reduced?0:Math.min(1800,720+cam.position.distanceTo(end)*20)}
 ;[...nav.children].forEach((b,j)=>b.classList.toggle('active',j===i+3))
 info.hidden=i<0;hint.hidden=i>=0
 if(i>=0){
  const d=days[i]
  info.innerHTML='<button aria-label="Close">×</button><b>DAY 0'+(i+1)+' &nbsp; / &nbsp; SAMPLE</b><h2>'+d.poster+'</h2>'+d.sample+'<p>'+people[i]+' · '+d.guide+'</p><small>'+ (kind==='prop'?d.prop+' · Event prop':kind==='host'?'Meet your host':'Select the host or prop to inspect it')+'</small>'
  info.querySelector('button').onclick=()=>visit(-1)
  if(kind==='host'){aim.set(x+.36,1.39,z+2.52);end.set(x+.64,1.56,z+4.14)}
  if(kind==='prop'){aim.set(x+1.4,1,z+2.52);end.set(x+2.12,1.56,z+4.15)}
 }
}
;['Map','AB5','01','02','03','04','05','06','07'].forEach((name,j)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>visit(j-2);nav.append(b)
})
hint.textContent='Drag to orbit · Scroll to zoom · Select a venue or day'
orbit.addEventListener('start',()=>flight=null)
const walk=controls({cam,canvas:r.domElement,orbit,targets,info,hint,nav,xs,zs,days,people,visit,cancel:()=>flight=null,reduced,obstacles})
let updatePedestrian
if(!reduced)pedestrian(r,loader,scene,targets).then(update=>updatePedestrian=update).catch(console.warn)
visit(-1,true)
r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
r.setAnimationLoop(now=>{
 if(flight){
 const {a,b,end,aim,start,d}=flight,t=d?T.MathUtils.clamp((now-start)/d,0,1):1,f=t*t*(3-2*t)
 cam.position.lerpVectors(a,end,f);orbit.target.lerpVectors(b,aim,f)
 cam.position.z+=Math.abs(a.x-end.x)*.24*Math.sin(Math.PI*f)
 if(t>=1)flight=null
 }
 if(!reduced){
  updatePedestrian?.(now)
  sea.material.uniforms.tick.value=now*.0012
  for(const [o,i,h] of hosts)o.scale.y=h*(1+.0016*Math.sin(now*.002+i))
 }
 if(!walk.tick(now))orbit.update();r.render(scene,cam)
})
