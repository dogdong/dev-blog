import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

export function mount(canvas:HTMLCanvasElement,url:string){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-9,9,6,-6,.1,80)
 camera.position.z=30
 const pm=new T.PMREMGenerator(renderer), room=new RoomEnvironment()
 const env=pm.fromScene(room,.04)
 scene.environment=env.texture
 scene.environmentIntensity=.56
 room.dispose()
 pm.dispose()
 const light=new T.DirectionalLight(0xfff7ec,1.65)
 light.position.set(-5,9,5)
 const board=new T.Group()
 scene.add(board,light)
 board.rotation.set(.87,-.24,.16,'ZXY')
 function box(w,h,d,r,color,y,metal=0){
   const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),new T.MeshStandardMaterial({color,metalness:metal,roughness:.42}))
   board.add(mesh)
   mesh.position.y=y
   return mesh
 }
 box(15.65,.52,5.68,.23,0x384150,-.55,.66)
 box(15.76,.11,5.79,.05,0x9ba4af,-.31,.85)
 box(15.8,.48,5.82,.19,0x596679,-.06,.65)
 const plate=box(15.27,.15,5.25,.075,0x222631,.15)
 const phase={value:0}
 const rings=Array.from({length:8},()=>new T.Vector3(0,0,-10))
 let nextRing=0
 function backlight(mesh:T.Mesh,base=false){
   const mat=mesh.material as T.MeshStandardMaterial
   mat.customProgramCacheKey=()=>base?'plate':'cap'
   mat.onBeforeCompile=shader=>{
     shader.uniforms.phase=phase
     shader.uniforms.rings={value:rings}
     shader.uniforms.center={value:mesh.position}
     shader.vertexShader='varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal=position;')
     shader.fragmentShader='varying vec3 vLocal; uniform vec3 center; uniform float phase; uniform vec3 rings[8];\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 pt=vLocal+center;
       float wave=0.5+0.5*cos(pt.x*.41+pt.z*.63-phase);
       float glow=.045+.34*pow(wave,4.)+.76*pow(wave,24.);
       vec3 tint=mix(vec3(.09,.28,1.),vec3(.15,.87,1.),wave);
       float ripple=0.;
       for(int i=0;i<8;i++){
         float age=(phase-rings[i].z)/.85;
         if(age<0. || age>1.65)continue;
         float offset=length(pt.xz-rings[i].xy)-age*9.5;
         float crest=1.-smoothstep(.035,.54,abs(offset));
         float echo=1.-smoothstep(.0,.65,abs(offset+1.18));
         ripple+=(crest+.32*echo)*(1.-smoothstep(.18,1.65,age));
       }
       ripple=min(ripple,1.65);
       totalEmissiveRadiance+=vec3(.08,.78,1.5)*ripple*${base?'2.4':'(.46+.95*(1.-smoothstep(-.18,.25,vLocal.y)))'};
       totalEmissiveRadiance+=tint*glow*${base?'1.65':'(.035+.62*(1.-smoothstep(-.19,.24,vLocal.y)))'};
     `)
   }
 }
 backlight(plate,true)
 const shadow=document.createElement('canvas')
 shadow.width=768;shadow.height=400
 const sc=shadow.getContext('2d')!
 sc.filter='blur(29px)'
 sc.fillStyle='rgba(12,18,30,.36)'
 sc.fillRect(90,68,588,264)
 const floor=new T.Mesh(new T.PlaneGeometry(20,8),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}))
 floor.rotation.x=-Math.PI/2
 floor.position.set(.22,-.87,.25)
 board.add(floor)
 const mac=/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
 const rows=[
 'Esc 1 2 3 4 5 6 7 8 9 0 - = Backspace:2',
 'Tab:1.5 Q W E R T Y U I O P [ ] \\:1.5',
 "Caps:1.75 A S D F G H J K L ; ' Enter:2.25",
 'Shift:2.25 Z X C V B N M , . / Shift:2.75',
 mac?'control:1.375 option:1.375 command:1.75 Space:6 command:1.75 option:1.375 control:1.375'
 : 'Ctrl:1.25 Win:1.25 Alt:1.25 Space:6.25 Alt:1.25 Win:1.25 Menu:1.25 Ctrl:1.25'
 ]
 const codes=[
   'Escape Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace',
   'Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash',
   'CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter',
   'ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight',
   mac?'ControlLeft AltLeft MetaLeft Space MetaRight AltRight ControlRight'
   :'ControlLeft MetaLeft AltLeft Space AltRight MetaRight ContextMenu ControlRight'
 ].join(' ').split(' ')
 const keys:T.Mesh[]=[], lookup=new Map<string,T.Mesh>()
 rows.forEach((row,j)=>{
  let x=-7.5
  for(const token of row.split(' ')){
   const [name,size]=token.split(':'),w=Number(size||1)
   const accent=name==='Esc'||name==='Enter',mod=w>1&&name!=='Space'
   const cap=box(w-.065,.54,.935,.1,accent?0x547fc1:mod?0x8895a6:0xf3efe3,.53)
   cap.position.set(x+w/2,.53+Math.abs(j-2)*.024,j-2)
   cap.rotation.x=(j-2)*.042
   const p=cap.geometry.attributes.position
   for(let k=0;k<p.count;k++){
     const t=(p.getY(k)+.27)/.54
     p.setX(k,p.getX(k)*(1-.15*t/w))
     p.setZ(k,p.getZ(k)*(1-.15*t))
   }
   cap.geometry.computeVertexNormals()
   const label=document.createElement('canvas')
   label.width=Math.round(160*w);label.height=160
   const ctx=label.getContext('2d')!
   ctx.fillStyle=accent?'white':'#202937'
   ctx.font='600 '+(name.length===1?62:42)+'px Arial'
   ctx.textAlign='center'
   if(mac && j===4 && name!=='Space'){
     const symbol={control:'⌃',option:'⌥',command:'⌘'}[name]
     ctx.font='500 52px system-ui, sans-serif'
     ctx.fillText(symbol,x<0?label.width-68:68,76)
     ctx.font='500 33px system-ui, sans-serif'
     ctx.fillText(name,label.width/2,119,label.width-65)
   }else if(name!=='Space')ctx.fillText(name,label.width/2,99,label.width-46)
   const map=new T.CanvasTexture(label)
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=4
   const decal=new T.Mesh(new T.PlaneGeometry(w-.2,.8),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
   decal.rotation.x=-Math.PI/2
   decal.position.y=.272
   cap.add(decal)
   backlight(cap)
   const index=keys.length
   keys.push(cap)
   cap.userData={base:cap.position.y,w,until:0,rate:2**((index-36)/12)}
   lookup.set(codes[index],cap)
   x+=w
  }
 })
 // Load the isolated C4 sample once. Each physical position gets its own pitch.
 const bytes=fetch(url).then(r=>r.arrayBuffer()).catch(()=>null)
 let context:AudioContext|undefined
 let sample:Promise<AudioBuffer|null>|undefined
 async function strike(rate:number){
   const ctx=context??=new AudioContext({latencyHint:'interactive'})
   if(ctx.state==='suspended')await ctx.resume()
   sample??=bytes.then(data=>data?ctx.decodeAudioData(data):null)
   const buffer=await sample
   if(!buffer||ctx.state!=='running'||ctrl.signal.aborted)return
   const voice=ctx.createBufferSource(), gain=ctx.createGain()
   voice.buffer=buffer
   voice.playbackRate.value=rate
   gain.gain.value=.48
   voice.connect(gain).connect(ctx.destination)
   voice.start()
 }
 let frame=0
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=false, last=0
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;draw()})
 observer.observe(canvas)
 motion.addEventListener('change',draw)
 function render(now:number){
   frame=0
   if(!visible)return
   const animate=!motion.matches
   if(animate && now-last<30){draw();return}
   last=now
   if(!animate)rings.forEach(r=>r.z=-10)
   phase.value=animate?now*.00085:0
   let moving=false
   for(const key of keys){
    const left=key.userData.until-performance.now()
    const depth=Math.max(0,Math.min(1,left/105))
    key.position.y=key.userData.base-.19*depth
    key.material.emissive.setRGB(.06*depth,.16*depth,.36*depth)
    moving ||= depth>0
   }
   renderer.render(scene,camera)
   if(moving||animate)frame=requestAnimationFrame(render)
 }
 function draw(){if(!frame)frame=requestAnimationFrame(render)}
 function tap(key?:T.Mesh){
   if(!key)return
   const now=performance.now()
   key.userData.until=now+160
   if(!motion.matches){
     rings[nextRing].set(key.position.x,key.position.z,now*.00085)
     nextRing=(nextRing+1)%rings.length
   }
   draw()
   strike(key.userData.rate).catch(()=>{})
 }
 const ray=new T.Raycaster()
 let start
 const ctrl=new AbortController(), options={signal:ctrl.signal}
 let playing=false
 window.addEventListener('pointerdown',e=>{playing=e.target===canvas},{...options,capture:true})
 window.addEventListener('blur',()=>{playing=false},options)
 canvas.addEventListener('pointerdown',e=>{
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  if(e.cancelable)e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  start=[e.clientX,e.clientY]
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
  tap(ray.intersectObjects(keys,false)[0]?.object as T.Mesh)
 },options)
 canvas.addEventListener('pointermove',e=>{
   if(!start||!canvas.hasPointerCapture(e.pointerId))return
   board.rotation.y=T.MathUtils.clamp(board.rotation.y+(e.clientX-start[0])*.006,-.45,.45)
   board.rotation.x=T.MathUtils.clamp(board.rotation.x+(e.clientY-start[1])*.006,.45,1.45)
   start=[e.clientX,e.clientY]
   draw()
 },options)
 function physicalCode(e:KeyboardEvent){
   if(mac && (e.code==='ContextMenu' || e.key==='ContextMenu' ||
      (e.keyCode===93 && (!e.code || e.code==='Unidentified' || e.metaKey))))return 'MetaRight'
   if(/^(Meta|OS|Command|Super|Win)(Left|Right)?$/.test(e.code) ||
      /^(Meta|OS|Command|Super|Win)$/.test(e.key) || (!e.code && [91,92,93,224].includes(e.keyCode))){
     const right=e.location===2 || /Right$/.test(e.code) ||
       (!e.location && !e.code.endsWith('Left') && (e.keyCode===92 || (mac && e.keyCode===93)))
     return right?'MetaRight':'MetaLeft'
   }
   return e.code
 }
 const debug=location.hash==='#check-command'?document.createElement('output'):null
 if(debug){
   debug.style.cssText='display:block;text-align:center;font:14px monospace;padding:8px'
   debug.textContent='点击键盘，再单独按右 ⌘。等待 Command 事件…'
   canvas.after(debug)
 }
 const heldMeta=new Set<string>()
 const capture={...options,capture:true}
 window.addEventListener('blur',()=>heldMeta.clear(),options)
 function handleKey(e:KeyboardEvent){
   const code=physicalCode(e)
   const meta=code==='MetaRight'||code==='MetaLeft'
   if(debug && (meta||e.code==='Unidentified'||e.key==='Unidentified')){
     debug.textContent=[e.type,e.code||'无 code','位置 '+e.location,'键码 '+e.keyCode,'→',code||'未识别'].join(' ')
   }
   if(e.type==='keyup' && (!meta||heldMeta.delete(code)))return
   if(document.querySelector('dialog[open],.VPLocalSearchBox')||(e.target as Element)?.closest?.('input,textarea,[contenteditable]'))return
   if(code==='Escape')playing=false
   if(code==='Tab'){
     if(!playing||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey){
       playing=false
       return
     }
     e.preventDefault()
   }
   if(code==='Space' && playing && !e.metaKey && !e.ctrlKey && !e.altKey)e.preventDefault()
   if(e.type==='keydown'){
     if(meta){
       if(e.repeat && heldMeta.has(code))return
       heldMeta.add(code)
     }else if(e.repeat)return
   }
   if((e.metaKey||e.ctrlKey||e.altKey)&&! /^(Meta|Control|Alt)/.test(code))return
   tap(lookup.get(code))
 }
 window.addEventListener('keydown',handleKey,capture)
 window.addEventListener('keyup',handleKey,capture)
 const resize=new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false)
  const a=Math.max(8.85,5.5*w/h)
  camera.right=a;camera.left=-a;camera.top=a*h/w;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  draw()
 })
 resize.observe(canvas)
 return {dispose(){
  debug?.remove()
  observer.disconnect();motion.removeEventListener('change',draw)
  ctrl.abort();resize.disconnect();cancelAnimationFrame(frame)
  context?.close()
  scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
  env.dispose();renderer.dispose()
 }}
}
