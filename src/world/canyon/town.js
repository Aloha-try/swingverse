import {Batch} from '../batch.js'
import {FLOOR,NORTH,SOUTH,buildings,spires,dice} from './plan.js'

const iron={kind:'iron',color:0x2f2b3a},steel={kind:'zinc',color:0x8f95a3}
const dim={kind:'glass',color:0x232a44,glow:.2}
const lamps=[{kind:'glass',color:0xf0b869,glow:1.25},{kind:'glass',color:0xffd89a,glow:1.1},
  {kind:'glass',color:0xe89a5a,glow:1.2},{kind:'glass',color:0x9fd8d0,glow:.9}]
const red={kind:'light',color:0xff4a2e,glow:2.6}
export const neons=[0x3fe0d0,0xff5fa0,0xffb24d,0xff5a3a,0x8fd0ff,0xd9ff7a]
// The houses' faces: [kind, wall, trim, how the windows are set].
const styles=[
  ['paint',0xd9c9b4,0x6a4f52,'ribbon'],['brick',0xa8553f,0xe2c9a0,'punched'],['zinc',0x3f6f8a,0xe9e1d3,'ribbon'],
  ['paint',0xd99a4b,0x7a2f3a,'punched'],['glass',0x2c3a5e,0xd9a877,'curtain'],['paint',0xe9e1d3,0x2c6f73,'punched'],
  ['brick',0x863f4b,0xd8a25e,'punched'],['paint',0x8a6680,0xe9bd83,'ribbon'],['stone',0xcf9f6c,0x4a6f86,'punched']
]

// One face of a house, from a corner along the wall: its windows, floor by
// floor, a share of them lit. The face's normal is (nx, nz).
function windows(b,random,x,z,nx,nz,width,y0,y1,how,trim,flip=false){
  const k=flip?-1:1,tx=nz*k,tz=-nx*k,off=.07
  // out: how far a pane stands off the wall, so one over another is not level with it.
  const pane=(a,c,v0,v1,style,out=off,u0=flip?c:a,u1=flip?a:c)=>b.quad(
    [x+tx*u0+nx*out,v0,z+tz*u0+nz*out],[x+tx*u1+nx*out,v0,z+tz*u1+nz*out],
    [x+tx*u1+nx*out,v1,z+tz*u1+nz*out],[x+tx*u0+nx*out,v1,z+tz*u0+nz*out],style)
  const storey=how==='curtain'?3.4:3.9,bay=how==='punched'?3.6:3.2
  const floors=Math.floor((y1-y0-2.4)/storey),bays=Math.floor((width-1.6)/bay)
  if(floors<1||bays<1)return
  const left=(width-bays*bay)/2,base=y0+1.6+(y1-y0-2.4-floors*storey)/2
  const lit=()=>lamps[Math.floor(random()*lamps.length)]
  for(let f=0;f<floors;f++){
    const v=base+f*storey
    if(how==='punched'){
      for(let k=0;k<bays;k++){
        const u=left+k*bay+bay/2
        pane(u-.85,u+.85,v+.9,v+2.9,random()<.36?lit():dim)
      }
    }else{
      const top=how==='curtain'?storey-.35:2.5
      pane(left+.2,width-left-.2,v+.7,v+.7+top,dim)
      // Runs of lit rooms along the band.
      for(let k=0;k<bays;){
        const run=1+Math.floor(random()*3)
        if(random()<.34)pane(left+k*bay+.35,left+Math.min(bays,k+run)*bay-.35,v+.85,v+.55+top,lit(),.14)
        k+=run
      }
      if(how==='curtain')pane(left,width-left,v+storey+.2,v+storey+.5,{kind:'paint',color:trim},.16)
    }
  }
}

function house(ctx,b,h){
  const random=dice(h.seed),{side,front,back,z,d}=h
  const [kind,wall,trim,how]=styles[(h.style+(h.tall?3:0)+Math.floor(random()*2))%styles.length]
  const y0=h.y-h.h/2,y1=h.y+h.h/2,reach=Math.abs(back-front)
  b.box(h.x,h.y,z,h.w,h.h,d,{kind,color:wall})
  // A plinth, a band under the roof and the roof's edge.
  b.box(h.x,y1+.3,z,h.w+.7,.6,d+.7,{kind:'paint',color:trim})
  b.box(h.x,y0+.5,z,h.w+.3,1,d+.3,iron)
  windows(b,random,front,z-side*d/2,-side,0,d,y0,y1,how,trim)
  for(const s of [-1,1])windows(b,random,front,z+s*d/2,0,s,reach-4,y0,y1,how,trim,s*side<0)
  // Under a house that hangs: brackets back to the rock.
  if(!h.ground){
    const drop=Math.min(18,reach*.7)
    for(const v of d>22?[-.32,0,.32]:[-.3,.3])
      b.beam([front+side*1.5,y0,z+v*d],[back-side*3,y0-drop,z+v*d],.8,.8,iron)
  }else{
    // At the floor: a lit door and an awning.
    b.box(front-side*.08,y0+1.7,z,.1,3.2,2.6,{kind:'glass',color:0xf0b869,glow:1.4})
    b.box(front-side*1.1,y0+3.8,z,2.2,.2,5,{kind:'cloth',color:trim})
    if(random()<.4)ctx.glow?.(front-side*2,y0+2.5,z,9,0xffc27a,.8)
  }
  // On the roof: a tank, a hut, a garden or a mast.
  const rx=front+side*Math.min(reach*.4,7),pick=random()
  if(pick<.3){
    const r=1.5+random()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.box(rx+u*r*.6,y1+1.2,z+v*r*.6,.2,2.4,.2,iron)
    b.rod([rx,y1+2.2,z],[rx,y1+5.6,z],r,{kind:'wood',color:0x8a5a48},10)
    b.rod([rx,y1+5.6,z],[rx,y1+6.8,z],r*1.05,iron,10,.1)
  }else if(pick<.5){
    b.box(rx,y1+1.6,z+d*.2,4,3.2,5,{kind,color:wall})
    b.box(rx-side*2.03,y1+1.5,z+d*.2,.06,1.8,2.4,lamps[0])
  }else if(pick<.64){
    b.box(rx+side*2,y1+.5,z,Math.min(reach*.5,9),.6,d*.6,{kind:'leaf',color:0x4f7a4a})
    for(let n=0;n<3;n++)b.sphere(rx+side*(1+n*2),y1+2+random(),z+(random()-.5)*d*.5,1.3,1.6,1.3,{kind:'leaf',color:0x5f8a4f},6,4)
  }
  if(h.tall||pick>.86){
    const top=y1+8+random()*10
    b.rod([rx,y1,z-d*.2],[rx,top,z-d*.2],.22,steel,5,.1)
    b.sphere(rx,top+.3,z-d*.2,.4,.4,.4,red,6,4)
  }
  // A sign: a blade standing out from the front, or a frame of tube on it.
  const sign=random()
  if(sign<.3&&h.h>20){
    const color=neons[Math.floor(random()*neons.length)],tube={kind:'light',color,glow:2.3}
    const tall=Math.min(h.h*.5,7+random()*9),y=y0+h.h*(.35+.3*random()),v=z+(random()-.5)*d*.6
    if(sign<.17){
      b.box(front-side*1.3,y,v,2.2,tall,.5,iron)
      for(const s of [-1,1]){
        b.box(front-side*1.3,y,v+s*.27,1.5,tall-.8,.06,tube)
        b.box(front-side*1.3,y+s*(tall/2-.2),v,2.3,.16,.62,tube)
      }
      b.box(front-side*.3,y+tall*.3,v,.8,.3,.3,iron)
    }else{
      const w=Math.min(d*.5,6+random()*6)
      for(const s of [-1,1]){
        b.box(front-side*.2,y+s*tall*.2,v,.2,.22,w,tube)
        b.box(front-side*.2,y,v+s*w/2,.2,tall*.4+.22,.22,tube)
      }
      b.box(front-side*.16,y,v,.12,tall*.18,w*.6,{kind:'light',color:neons[(h.seed+3)%neons.length],glow:2})
    }
    ctx.glow?.(front-side*3,y,v,13,color,.9)
  }
}

// A tower that stands free in the chamber: tiers of lit floors, a ledge
// round each, and a beacon on the last.
function spire(ctx,b,s){
  const random=dice(8800+s.seed)
  const [kind,wall,trim,how]=styles[[8,4,0,7,2][s.seed%5]]
  for(const t of s.tiers){
    const y0=t.y-t.h/2,y1=t.y+t.h/2,r=t.r
    b.push(s.x,0,s.z,t.yaw)
    b.box(0,t.y,0,2*r,t.h,2*r,{kind,color:wall})
    b.box(0,y1-.4,0,2*r+2.4,.8,2*r+2.4,{kind:'paint',color:trim})
    b.box(0,y1+.45,0,2*r+2.2,.1,2*r+2.2,iron)
    for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]])
      windows(b,random,nx*r-nz*r,nz*r+nx*r,nx,nz,2*r,y0,y1-1,how,trim)
    b.pop()
  }
  const top=s.tiers.at(-1),y=s.top
  b.rod([s.x,y,s.z],[s.x,y+22,s.z],.5,steel,6,.12)
  b.sphere(s.x,y+22.5,s.z,.7,.7,.7,red,8,5)
  const color=neons[s.seed%neons.length]
  b.rod([s.x,y+3,s.z],[s.x,y+3.5,s.z],top.r*.8,{kind:'light',color,glow:2.2},16,top.r*.8,false)
  ctx.glow?.(s.x,y+22.5,s.z,12,0xff4a2e,.9)
  ctx.glow?.(s.x,y+3,s.z,20,color,1)
  ctx.light(s.x,FLOOR+6,s.z+s.r+4,20,0xffc27a,.6)
}

// The houses are drawn a length of wall at a time, so a length out of sight
// is not drawn at all.
const LENGTHS=6
export function town(ctx){
  for(const side of [-1,1])for(let k=0;k<LENGTHS;k++){
    const z0=SOUTH+(NORTH-SOUTH)*k/LENGTHS,z1=SOUTH+(NORTH-SOUTH)*(k+1)/LENGTHS
    const b=new Batch()
    for(const h of buildings)if(h.side===side&&h.z>=z0&&h.z<z1)house(ctx,b,h)
    b.build(ctx,{name:'Canyon Town · '+(side<0?'west':'east')+' side '+(k+1)},true)
  }
  const b=new Batch()
  for(const s of spires)spire(ctx,b,s)
  b.build(ctx,{name:'Canyon Town · towers of the chamber'},true)
}
