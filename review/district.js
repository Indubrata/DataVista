import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
const models=['man-in-varsity-jacket','woman-in-casual-clothes','indian-man-in-kurta','woman-in-streetwear','man-in-flannel-shirt','indian-woman-in-salwar-kameez','man-in-jeans','blue-sedan-car','park-bench','coconut-palm-tree']
export async function district({scene,r,targets,xs,zs,loader,hosts,obstacles}){
 const textures=new T.TextureLoader()
 const maps={}
 const [sky,assets]=await Promise.all([new HDRLoader().loadAsync('assets/sunset.hdr'),Promise.all(models.map(n=>loader.loadAsync('assets/'+n+'.glb'))),Promise.all(['grey_plaster','asphalt_02','brick_wall_003','concrete_pavement_02'].map(async n=>{
  const pair=await Promise.all(['diff','nor_gl'].map(k=>textures.loadAsync('assets/'+n+'-'+k+'.jpg')))
  pair[0].colorSpace=T.SRGBColorSpace
  for(const m of pair){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4}
  maps[n]=pair
 }))])
 sky.mapping=T.EquirectangularReflectionMapping;scene.environment=scene.background=sky
 scene.backgroundRotation.y=scene.environmentRotation.y=2.94;scene.backgroundRotation.x=-.115;scene.backgroundIntensity=.37;scene.environmentIntensity=.21
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.86
 for(const o of targets){
  const m=o.material,n=m.name
  if(n==='trim'||n==='ink'){m.metalness=.08;m.roughness=.48}
  if(n==='glass'){m.color.set(0x24303c);m.roughness=.14;m.metalness=.52;m.envMapIntensity=.55}
  if(n==='trim')m.color.set(0x203339)
  if(n==='clay')m.color.set(0x66534b)
  if(n==='pink'||n==='mint')m.emissiveIntensity=.82
  if(n==='road'||n==='stone'||n==='shell'||n==='coral'||n==='clay'){
   const [map,normalMap]=maps[n==='road'?'asphalt_02':n==='stone'?'concrete_pavement_02':n==='coral'?'brick_wall_003':'grey_plaster']
   m.map=map;m.normalMap=normalMap;m.normalScale.setScalar(n==='road'?.85:.52)
   m.color.set(n==='road'?0x969393:n==='clay'?0x977f7b:n==='shell'?0xffefda:0xfff7ed)
   m.roughness=n==='road'?.46:.82
   const g=o.geometry,p=g.attributes.position,normal=g.attributes.normal,uv=[],scale=n==='coral'?2.4:n==='road'?4.5:3.1
   for(let j=0;j<p.count;j++){
    const up=Math.abs(normal.getY(j))>.6,side=Math.abs(normal.getX(j))>.6
    uv.push((side?p.getZ(j):p.getX(j))/scale,(up?p.getZ(j):p.getY(j))/scale)
   }
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
 }
 function place(index,x,y,z,height,angle,kind,i){
  const o=assets[index].scene.clone(),box=new T.Box3().setFromObject(o),sz=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
  const scale=height/sz.y
  o.position.sub(new T.Vector3(center.x,box.min.y,center.z))
  const root=new T.Group();root.add(o);root.scale.setScalar(scale);root.position.set(x,y,z);root.rotation.y=angle
  root.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.userData={kind,i};targets.push(m)}})
  if(kind==='car'&&x!==9)root.traverse(m=>{
   if(m.isMesh){m.material=m.material.clone();m.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float paint=smoothstep(.01,.09,diffuseColor.b-diffuseColor.r);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.4,.3)))*${x<0?'vec3(2.4,.46,.24)':'vec3(1.45,1.48,1.47)'},paint);`)};m.material.customProgramCacheKey=()=>String(x)}
  })
  scene.add(root)
  if(['car','bench'].includes(kind)){
   const b=new T.Box3().setFromObject(root).getSize(new T.Vector3())
   obstacles.push([x,z,b.x,b.z])
  }
  return root
 }
 for(let i=0;i<7;i++){
  const h=place(i,xs[i]+.36,0,zs[i]+2.52,[1.78,1.66,1.82,1.69,1.8,1.64,1.76][i],(i%3-1)*.16,'host',i)
  hosts.push([h,i,h.scale.y])
 }
 for(const x of [-36,-24,-12,12,24,36])for(const z of [2,-10])place(9,x,.55,z,8.4+Math.sin(x+z)*1.68,x*.77,'palm')
 for(const x of [-29,-16,-6,7,19,31])place(8,x,-.01,14.56,.88,0,'bench')
 for(const x of [-20,9,29])place(7,x,-.065,7.05,1.48,x===9?-Math.PI/2:Math.PI/2,'car')
}

import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
export async function pedestrian(r,loader,scene,targets){
 const decoder=new KTX2Loader().setTranscoderPath('./node_modules/three/examples/jsm/libs/basis/').detectSupport(r)
 const model=await loader.setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(decoder).loadAsync('assets/walker.glb')
 decoder.dispose()
 const actor=model.scene,rig=new T.Group(),box=new T.Box3().setFromObject(actor)
 rig.add(actor);rig.scale.setScalar(1.77/(box.max.y-box.min.y));actor.position.y-=box.min.y
 const mixer=new T.AnimationMixer(actor)
 const action=n=>mixer.clipAction(model.animations.find(clip=>clip.name===n))
 const walk=action('walk'),wave=action('wave')
 walk.play()
 let time=0,stop=0,previous=0
 actor.traverse(o=>{if(o.isMesh){
  o.frustumCulled=false;o.userData={kind:'walker',wave:()=>{stop=2.5;wave.reset().play();walk.crossFadeTo(wave,.25,false)}};targets.push(o)
 }})
 scene.add(rig)
 return now=>{
  const dt=Math.min(.08,(now-previous)/1000);previous=now
  if(stop>0){stop-=dt;if(stop<=0){walk.reset().play();wave.crossFadeTo(walk,.25,false)}}
  else time+=dt
  const u=(time*1.27+32)%136
  rig.position.set(u<68?u-34:102-u,-.012,13.16)
  rig.rotation.y=u<68?Math.PI/2:-Math.PI/2
  mixer.update(dt)
 }
}
