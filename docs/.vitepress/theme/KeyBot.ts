import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const {sin,cos,PI}=Math
const {clamp,lerp,smoothstep,damp}=T.MathUtils

function makeDisplay(){
  const canvas=document.createElement('canvas')
  canvas.width=480;canvas.height=240
  const ctx=canvas.getContext('2d')!
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  let last=''
  function paint(mood:string,x:number,y:number){
    const dx=Math.round(x*2),dy=Math.round(y)
    const key=mood+':'+dx+':'+dy
    if(last===key)return
    last=key
    ctx.clearRect(0,0,480,240)
    ctx.fillStyle='#89faff'
    ctx.shadowColor='#00cdff';ctx.shadowBlur=15
    function dot(i:number,j:number){
      ctx.fillRect(240+i*12,120+j*12,11,11)
    }
    for(const s of [-1,1]){
      const cx=s*10+dx
      for(let i=-2;i<=2;i++){
        if(mood==='sleep'||mood==='blink')dot(cx+i,0)
        else if(mood==='dance'){
          const yy=Math.abs(i)-3
          dot(cx+i,yy);dot(cx+i,yy+1)
        }else if(mood==='wow'){
          const h=Math.round(Math.sqrt(6-i*i))
          dot(cx+i,-1+h);dot(cx+i,-1-h)
          if(Math.abs(i)===2)dot(cx+i,-1)
        }else if(Math.abs(i)<=1){
          for(let j=-4;j<=1;j++)dot(cx+i,j+dy)
        }
      }
    }
    if(mood==='wow'){
      for(const i of [-1,1]){dot(i,4);dot(0,4+i)}
    }else if(mood!=='sleep'){
      for(let i=-2;i<=2;i++){
        dot(i,Math.abs(i)===2?3:4)
        if(mood==='dance')dot(i,2)
      }
    }
    map.needsUpdate=true
  }
  return {map,paint}
}

export function addKeyBot(board:T.Group){
  const ivory=new T.MeshStandardMaterial({color:0xede9e2,roughness:.44})
  const chrome=new T.MeshStandardMaterial({color:0xb7b9bc,metalness:.83,roughness:.29})
  const rubber=new T.MeshStandardMaterial({color:0x262936,roughness:.62})
  const blue=new T.MeshStandardMaterial({color:0x325cba,metalness:.16,roughness:.36})
  const glass=new T.MeshBasicMaterial({color:0x0d131d})
  // A soft sheen without specular glare over the pixel eyes.
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float sheen=smoothstep(.6,.94,vScreen.y+.12*vScreen.x);
      outgoingLight+=vec3(.014,.018,.022)*sheen;
      #include <opaque_fragment>
    `)
    shader.fragmentShader='varying vec2 vScreen;\n'+shader.fragmentShader
    shader.vertexShader='varying vec2 vScreen;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vScreen=position.xy;')
  }
  const led=new T.MeshBasicMaterial({color:0x80faff})
  function place<O extends T.Object3D>(parent:T.Object3D,obj:O,x=0,y=0,z=0){
    parent.add(obj);obj.position.set(x,y,z);return obj
  }
  function group(parent:T.Object3D,x=0,y=0,z=0){return place(parent,new T.Group(),x,y,z)}
  function box(parent:T.Object3D,m:T.Material,w:number,h:number,d:number,r:number,x=0,y=0,z=0){
    return place(parent,new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),m),x,y,z)
  }
  const sphere=new T.SphereGeometry(1,20,14)
  function ball(parent:T.Object3D,m:T.Material,r:number,x=0,y=0,z=0){
    const o=place(parent,new T.Mesh(sphere,m),x,y,z)
    o.scale.setScalar(r);return o
  }
  function disk(parent:T.Object3D,m:T.Material,r:number,h:number,x=0,y=0,z=0){
    const o=place(parent,new T.Mesh(new T.CylinderGeometry(r,r,h,40),m),x,y,z)
    o.rotation.z=PI/2;return o
  }

  // The feet share a horizon with the number row even when the board tilts.
  const root=group(board,0,.88,-2)
  const hips=group(root),body=group(hips)
  box(hips,rubber,1.12,.53,.85,.24)
  box(body,ivory,1.49,1.33,1.08,.42,0,.82)
  disk(body,rubber,.39,.16,0,1.48).rotation.z=0
  disk(body,chrome,.3,.36,0,1.61).rotation.z=0
  const bars=Array.from({length:3},(_,i)=>{
    const y=.65+i*.205
    box(body,blue,.32,.155,.07,.035,0,y,.532)
    return box(body,led,.27,.11,.07,.034,0,y,.55)
  })
  const head=group(body,0,2.86)
  const cap=box(head,ivory,3.55,2.26,2.04,.36)
  const pos=cap.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const k=(y+1.13)/2.26
    pos.setXYZ(i,x*(1.09-.21*k),y-.105*k*k*Math.max(0,1-x*x*.4),z*(1.12-.19*k))
  }
  cap.geometry.computeVertexNormals()
  const visor=group(head,0,-.05,1.04)
  visor.rotation.x=-.085
  function bezel(m:T.Material,w:number,h:number,z:number){
    const outline=new T.Shape()
    const r=.32
    outline.moveTo(-w+r,h)
    outline.lineTo(w-r,h);outline.quadraticCurveTo(w,h,w,h-r)
    outline.lineTo(w,-h+r);outline.quadraticCurveTo(w,-h,w-r,-h)
    outline.lineTo(-w+r,-h);outline.quadraticCurveTo(-w,-h,-w,-h+r)
    outline.lineTo(-w,h-r);outline.quadraticCurveTo(-w,h,-w+r,h)
    const geometry=new T.ExtrudeGeometry(outline,{depth:.08,bevelSize:.048,bevelThickness:.04,bevelSegments:3})
    place(visor,new T.Mesh(geometry,m),0,0,z)
  }
  bezel(rubber,1.43,.81,.01)
  bezel(glass,1.36,.75,.07)
  const face=makeDisplay()
  place(visor,new T.Mesh(new T.PlaneGeometry(2.56,1.28),new T.MeshBasicMaterial({
    map:face.map,transparent:true,depthWrite:false
  })),0,0,.201)
  disk(head,chrome,.49,.32,1.74,0,.12)
  const knob=group(head,1.99,0,.12)
  const dial=disk(knob,blue,.462,.32)
  const ribs=dial.geometry.attributes.position
  for(let i=0;i<ribs.count;i+=2){
    ribs.setX(i,ribs.getX(i)*1.045);ribs.setZ(i,ribs.getZ(i)*1.045)
  }
  dial.geometry.computeVertexNormals()
  box(knob,ivory,.04,.26,.052,.017,.16,.286,0)

  const limbs=[-1,1].map(s=>{
    const arm=group(body,s*.79,1.15)
    ball(arm,chrome,.255)
    disk(arm,rubber,.142,.06,s*.219)
    disk(arm,chrome,.094,.067,s*.23)
    box(arm,ivory,.39,.76,.42,.19,0,-.48)
    const elbow=group(arm,0,-.87)
    ball(elbow,chrome,.195)
    box(elbow,ivory,.44,.77,.46,.19,0,-.45)
    disk(elbow,blue,.245,.15,0,-.77).rotation.z=0
    const hand=group(elbow,0,-.92)
    ball(hand,ivory,.205)
    for(const d of [-1,1])box(hand,ivory,.17,.34,.24,.083,d*.129,-.152,.042).rotation.z=d*.19
    const leg=group(hips,s*.445,0)
    ball(leg,blue,.255)
    box(leg,ivory,.49,.7,.49,.2,0,-.36)
    const knee=group(leg,0,-.77)
    ball(knee,chrome,.25)
    disk(knee,rubber,.12,.07,s*.22)
    box(knee,ivory,.46,.69,.49,.19,0,-.405)
    const foot=group(knee,0,-.79)
    disk(foot,blue,.25,.14).rotation.z=0
    box(foot,ivory,.64,.49,.94,.22,0,-.2,.16)
    box(foot,rubber,.63,.137,.925,.065,0,-.414,.16)
    for(const j of [-1,0,1])box(foot,chrome,.4,.018,.048,.008,0,-.487,.17+j*.2)
    return {s,arm,elbow,hand,leg,knee,foot}
  })

  const shadow=place(board,new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.018,.023,.042,.43*(1.-smoothstep(.0,.5,length(p))));}'
  })),0,.891,-2)
  shadow.rotation.x=-PI/2
  let last=0,activity=performance.now(),beat=-Infinity,danceUntil=0
  let gazeX=0,gazeY=0,x=0,y=0,phase=0,interval=.43,speed=.43,dance=0,sleep=0,accent=0
  const roll=new T.Quaternion(),zAxis=new T.Vector3(0,0,1)
  return {
    look(u:number,v:number){
      gazeX=clamp(u,-1,1);gazeY=clamp(v,-1,1)
      if(sleep<.01)activity=performance.now()
    },
    hit(now:number){
      const gap=(now-beat)/1000
      if(gap<.86){
        danceUntil=now+1800
        if(gap>.08)interval=lerp(interval,clamp(gap,.26,.62),.48)
      }else interval=.43
      beat=activity=now
    },
    moving(){return dance>.001||sleep>0&&sleep<1||performance.now()-beat<1000},
    update(now:number,animate:boolean){
      const dt=clamp((now-last)/1000,0,.08)
      last=now
      const t=animate?now/1000:0,age=(now-beat)/1000
      const dancing=animate&&now<danceUntil
      sleep=animate?clamp(sleep+dt*(now-activity>30000?.85:-2.65),0,1):0
      dance=animate?clamp(dance+dt*(dancing&&sleep<.1?2.1:-1.52),0,1):0
      const rest=smoothstep(sleep,0,1),up=smoothstep(dance,0,1)
      x=damp(x,animate?gazeX:0,7,dt);y=damp(y,animate?gazeY:0,7,dt)
      speed=damp(speed,interval,5,dt)
      phase+=dt*PI/speed
      accent=damp(accent,animate&&age<.11?1:0,age<.11?23:6,dt)
      const step=sin(phase),sway=sin(phase-.32),nod=cos(2*phase)
      const surprise=animate&&age<.72&&up<.55
      const mood=rest>.48?'sleep':up>.47?'dance':surprise?'wow':t%4.3>4.15?'blink':'idle'
      face.paint(mood,x,y)
      root.quaternion.copy(board.quaternion).invert().multiply(roll.setFromAxisAngle(zAxis,board.rotation.z*.46))
      shadow.scale.set(3.7+rest*2.6,1.45,1)
      hips.position.set(-1.03*rest+.42*sway*up,.38+.023*sin(2*t)+.43*rest+up*(1.56-.052*nod)+.095*accent,0)
      hips.rotation.z=-1.62*rest+.09*up*sway
      body.rotation.set(.075+.07*accent-.1*up,.1*x+.24*up*sin(phase*.5),.24*rest+.043*sin(1.5*t)+.16*up*step)
      head.rotation.set(-.14+.16*y*(1-rest)+.05*sin(2*t)-.12*accent+.11*up*nod,
        -.22+.38*x*(1-rest)+.22*up*cos(phase*.5),1.32*rest-.13+.095*sin(t*1.6)+.23*up*sin(phase-.6)+.19*accent,'YXZ')
      knob.rotation.x=.45+.34*sin(phase)*up+accent*.29
      bars.forEach((bar,i)=>{bar.visible=i===0||rest<.4&&(i===1||accent>.18||sin(t*2)>.1)})
      for(const {s,arm,elbow,hand,leg,knee,foot} of limbs){
        const swing=s*sin(t*3.15),lift=Math.max(0,-s*step)**2
        const reach=s*sin(phase*.5)
        const seated=Math.max(0,1-up-rest)
        arm.rotation.set(-.23-.23*up+rest*(s>0?.68:-.12),0,
          s*(seated*(.85+.06*sin(t*1.7)+.49*accent)+up*(1.36+1.05*reach)+rest*(s>0?.1:-2.81)),'ZXY')
        elbow.rotation.set(-.55-.49*up+.18*sway*up+rest*(s>0?1.05:.32),0,s*(up*.27-.26*seated)+rest*(s>0?.47:-.2))
        hand.rotation.z=s*(.25*up*sin(phase-.5)-.36*seated)
        leg.rotation.set(seated*(-1.57+.11*swing)+up*(-.26-.93*lift-.12*nod)-.27*rest,
          s*.11,s*(.25*seated+.22*up)+rest*(s<0?-.2:.06),'ZXY')
        knee.rotation.x=seated*(.93+.31*swing)+up*(.52+.76*lift+.24*nod)+rest*.59
        foot.rotation.x=.25*seated-up*(.26+.12*nod-.17*lift)+.09*rest
      }
    }
  }
}
