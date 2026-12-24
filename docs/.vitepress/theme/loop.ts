import {addKeyBot} from './KeyBot'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

// Rounded cross sections from the skirt to the dish. Use one mesh for each
// width, with planar UVs so the printed legend follows the sculpted surface.
function keyProfile(width:number){
 const coords:number[]=[],uv:number[]=[],indices:number[]=[]
 const space=width>4
 const steps=6, count=4*(steps+1)
 const rings=[
   [-.27,.055,.09],[-.246,.032,.087],[-.21,.031,.088],
   [.175,.087,.105],[.221,.096,.109],[.255,.11,.112],
   [.271,.132,.109],[.275,.15,.103]
 ]
 function ring(height:number,inset:number,radius:number,scale=1){
   const start=coords.length/3
   for(let corner=0;corner<4;corner++){
     const cx=(width/2-inset-radius)*(corner===0||corner===3?1:-1)
     const cz=(.5-inset-radius)*(corner<2?1:-1)
     for(let j=0;j<=steps;j++){
       const a=(corner+j/steps)*Math.PI/2
       const x=scale*(cx+radius*Math.cos(a)),z=scale*(cz+radius*Math.sin(a))
       const bowl=Math.max(0,1-(x/(width/2-.14))**2)*Math.max(0,1-(z/.36)**2)
       const y=height+T.MathUtils.smoothstep(height,.15,.26)*(space ? .025 : -.044)*bowl
       coords.push(x,y,z)
       uv.push(.5+x/(width-.23),.5-z/.77)
     }
   }
   if(start)for(let j=0;j<count;j++){
     const a=start+j,b=start+(j+1)%count
     indices.push(a-count,a,b,b,b-count,a-count)
   }
 }
 for(const [y,inset,r] of rings)ring(y,inset,r)
 for(const k of [.84,.64,.44,.24,.08])ring(.275,.15,.103,k)
 const end=coords.length/3-count
 for(let i=1;i<count-1;i++)indices.push(end,end+i+1,end+i,0,i,i+1)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 return geometry
}

export function mount(canvas:HTMLCanvasElement,url:string,onReady?:()=>void,onStrike?:(code:string)=>void){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const compact=matchMedia('(max-width: 760px)').matches
 renderer.setPixelRatio(Math.min(2.5,Math.max(2,devicePixelRatio)))
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-9,9,6,-6,.1,80)
 camera.position.z=30
 const pm=new T.PMREMGenerator(renderer), room=new RoomEnvironment()
 const env=pm.fromScene(room,.04,.1,100,{size:compact?128:256})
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
   // The plan-view corner radius is independent of each layer's bevel.
   const bevel=Math.min(r,h*.42)
   const x=w/2-bevel,z=d/2-bevel,c=.36-bevel
   const shape=new T.Shape()
   shape.moveTo(x-c,z)
   shape.lineTo(-x+c,z);shape.quadraticCurveTo(-x,z,-x,z-c)
   shape.lineTo(-x,-z+c);shape.quadraticCurveTo(-x,-z,-x+c,-z)
   shape.lineTo(x-c,-z);shape.quadraticCurveTo(x,-z,x,-z+c)
   shape.lineTo(x,z-c);shape.quadraticCurveTo(x,z,x-c,z)
   const geometry=new T.ExtrudeGeometry(shape,{
     depth:h-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3
   })
   geometry.center().rotateX(-Math.PI/2)
   const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,metalness:metal,roughness:.42}))
   board.add(mesh)
   mesh.position.y=y
   return mesh
 }
 // Anodized lower tray, recessed gasket and a polished perimeter chamfer.
 box(15.62,.42,5.64,.17,0x293347,-.56,.72)
 box(15.59,.105,5.62,.047,0x101828,-.325,.24)
 box(15.86,.43,5.87,.135,0x788595,-.092,.76)
 box(15.78,.104,5.79,.049,0xd3dbe2,.128,.84).material.roughness=.23
 box(15.64,.09,5.65,.044,0x929ead,.165,.71)
 box(15.29,.05,5.31,.024,0x141a26,.201,.23)
 const plate=box(15.27,.15,5.25,.075,0x131822,.153)
 const phase={value:0}
 const rings=Array.from({length:8},()=>new T.Vector3(0,0,-10))
 let nextRing=0
 function backlight(mesh:T.Mesh,base=false){
   const mat=mesh.material as T.MeshStandardMaterial
   mat.customProgramCacheKey=()=>base?'plate':mat.map?'legend':'blank'
   mat.onBeforeCompile=shader=>{
     shader.uniforms.phase=phase
     shader.uniforms.rings={value:rings}
     shader.uniforms.center={value:mesh.position}
     shader.vertexShader='varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal=position;')
     if(!base){
       if(mat.map)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         vec4 ink=texture2D(map,vMapUv);
         float top=smoothstep(.195,.23,vLocal.y);
         // Reinforce the thin strokes after mip filtering at small sizes.
         float weight=smoothstep(.1,.81,ink.a)*top;
         diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,weight);
       `)
       shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
         float wall=smoothstep(-.245,.27,vLocal.y);
         float occlusion=.30+.70*wall;
         float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
         vec3 reflected=(outgoingLight-totalEmissiveRadiance)*occlusion;
         // Keep highlight detail in the ivory caps without dimming the LEDs.
         reflected/=1.+.34*max(0.,max(reflected.r,max(reflected.g,reflected.b))-.32);
         outgoingLight=reflected*(.98+.04*grain)+totalEmissiveRadiance;
         #include <opaque_fragment>
       `)
     }
     shader.fragmentShader='varying vec3 vLocal; uniform vec3 center; uniform float phase; uniform vec3 rings[8];\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 pt=vLocal+center;
       float wave=0.5+0.5*cos(pt.x*.41+pt.z*.63-phase);
       float glow=.012+.18*pow(wave,5.)+.51*pow(wave,24.);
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
       totalEmissiveRadiance+=vec3(.08,.78,1.5)*ripple*${base?'2.4':'(.31+1.12*(1.-smoothstep(-.18,.22,vLocal.y)))'};
       totalEmissiveRadiance+=tint*glow*${base?'1.1':'(.004+.54*(1.-smoothstep(-.24,.14,vLocal.y)))'};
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
 const profiles=new Map<number,T.BufferGeometry>()
 rows.forEach((row,j)=>{
  let x=-7.5
  for(const token of row.split(' ')){
   const [name,size]=token.split(':'),w=Number(size||1)
   const accent=name==='Esc'||name==='Enter',mod=w>1&&name!=='Space'
   if(!profiles.has(w))profiles.set(w,keyProfile(w))
   const material=new T.MeshStandardMaterial({
     color:accent?0x3d69ba:mod?0x97a3b4:0xd8d7d1,
     roughness:.74,metalness:0,envMapIntensity:.66
   })
   const cap=new T.Mesh(profiles.get(w)!,material)
   board.add(cap)
   cap.position.set(x+w/2,.53+Math.abs(j-2)*.024,j-2)
   cap.rotation.x=(j-2)*.042
   if(name==='F'||name==='J'){
     const bar=new T.Mesh(new RoundedBoxGeometry(.245,.032,.05,2,.015),new T.MeshStandardMaterial({color:0xb8bac1,roughness:.56}))
     bar.position.set(0,.259,.233)
     cap.add(bar)
   }
   if(name!=='Space'){
    const label=document.createElement('canvas')
    label.width=Math.round(160*w);label.height=160
    const ctx=label.getContext('2d')!
    ctx.fillStyle=accent?'white':'#101929'
    ctx.font='bold '+(name.length===1?67:44)+'px Arial'
    ctx.textAlign='center'
    if(mac && j===4){
      const symbol={control:'⌃',option:'⌥',command:'⌘'}[name]
      ctx.font='600 56px system-ui, sans-serif'
      ctx.fillText(symbol,x<0?label.width-68:68,76)
      ctx.font='600 39px system-ui, sans-serif'
      ctx.fillText(name,label.width/2,128,label.width-50)
    }else{
      ctx.textBaseline='middle'
      ctx.fillText(name,label.width/2,84,label.width-44)
    }
    const map=new T.CanvasTexture(label)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    material.map=map
   }
   backlight(cap)
   const index=keys.length
   keys.push(cap)
   cap.userData={code:codes[index],base:cap.position.y,w,until:0,rate:2**((index-36)/12)}
   lookup.set(codes[index],cap)
   x+=w
  }
 })
 // Load the isolated C4 sample once. Each physical position gets its own pitch.
 const bot=addKeyBot(board)
 board.position.y=-1.55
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
 let visible=false, sized=false, last=0
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;draw()})
 observer.observe(canvas)
 motion.addEventListener('change',draw)
 function render(now:number){
   frame=0
   if(!visible||!sized)return
   const animate=!motion.matches
   if(animate && now-last<(bot.moving()?14:30)){draw();return}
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
   bot.update(now,animate)
   renderer.render(scene,camera)
   if(onReady && canvas.width>0 && canvas.height>0){
     onReady()
     onReady=undefined
   }
   if(moving||animate)frame=requestAnimationFrame(render)
 }
 function draw(){if(!frame)frame=requestAnimationFrame(render)}
 function tap(key?:T.Mesh){
   if(!key)return
   const now=performance.now()
   key.userData.until=now+160
   if(!motion.matches){
     onStrike?.(key.userData.code)
     bot.hit(now)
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
 canvas.addEventListener('pointerleave',()=>bot.look(0,0),options)
 canvas.addEventListener('pointermove',e=>{
   const bounds=canvas.getBoundingClientRect()
   bot.look(2*(e.clientX-bounds.left)/bounds.width-1,2*(e.clientY-bounds.top)/bounds.height-.65)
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
  sized=true
  const a=Math.max(8.85,7.65*w/h)
  camera.right=a;camera.left=-a;camera.top=a*h/w;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  draw()
 })
 resize.observe(canvas)
 return {dispose(){
  bot.dispose()
  debug?.remove()
  observer.disconnect();motion.removeEventListener('change',draw)
  ctrl.abort();resize.disconnect();cancelAnimationFrame(frame)
  context?.close()
  scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
  env.dispose();renderer.dispose()
 }}
}
