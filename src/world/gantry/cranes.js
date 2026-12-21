import {Batch} from '../batch.js'
import {GROUND,BOX,sts,stsAt,rmg,rmgAt,hammer,hammerAt} from './plan.js'

const dark={kind:'iron',color:0x2f2b3a},cable={kind:'iron',color:0x1e1b26}
const glass={kind:'glass',color:0x6a5a48,glow:.9},amber={kind:'light',color:0xffb24d,glow:2.2}
const red={kind:'light',color:0xff4a2e,glow:2.6},hazard={kind:'paint',color:0xe8b62c}
const paints=[0xd8553a,0x2c8f93,0xe0a233]

// A ship-to-shore crane's standing steel: legs, portal, the girder out over
// the water, the A-frame with its stays and the machinery house.
function shore(ctx,x,tone){
  const b=new Batch().push(x,0,0),paint={kind:'paint',color:tone},pale={kind:'paint',color:0xe9e1d3}
  const {legs,girder,apex,house}=sts,top=girder.y+girder.h+3,gy=girder.y+girder.h/2
  for(const s of [-1,1])for(const z of [legs.water,legs.land]){
    b.box(s*legs.half,(GROUND+top)/2,z,legs.size,top-GROUND,legs.size,paint)
    // Hazard bands at the foot, and the bogies on the rail.
    b.box(s*legs.half,GROUND+2.2,z,legs.size+.1,1.6,legs.size+.1,hazard)
    b.box(s*legs.half,GROUND+.6,z,7,1.2,1.6,dark)
    ctx.solid(x+s*legs.half,(GROUND+top)/2,z,legs.size,top-GROUND,legs.size,{tag:'crane'})
  }
  const mid=(legs.water+legs.land)/2,run=legs.land-legs.water
  for(const z of [legs.water,legs.land]){
    b.box(0,GROUND+3.8,z,legs.half*2,1.8,1.8,paint)
    b.box(0,top-1,z,legs.half*2,2,2,paint)
    ctx.solid(x,GROUND+3.8,z,legs.half*2,1.8,1.8,{tag:'crane'})
    ctx.solid(x,top-1,z,legs.half*2,2,2,{tag:'crane'})
  }
  for(const s of [-1,1]){
    b.box(s*legs.half,GROUND+17,mid,1.8,1.8,run,paint)
    ctx.solid(x+s*legs.half,GROUND+17,mid,1.8,1.8,run,{tag:'crane'})
    b.box(s*legs.half,top-1,mid,1.6,1.6,run,paint)
    // Bracing above the portal beam.
    b.beam([s*legs.half,GROUND+17.9,legs.water],[s*legs.half,top-2,mid],.9,.9,paint)
    b.beam([s*legs.half,GROUND+17.9,legs.land],[s*legs.half,top-2,mid],.9,.9,paint)
    // The girder's two beams, with a walkway rail outside each.
    const length=girder.to-girder.from,centre=(girder.from+girder.to)/2
    b.box(s*3.2,gy,centre,1.6,girder.h,length,paint)
    b.box(s*4.3,gy+girder.h/2+1,centre,.08,.08,length,pale)
    // The A-frame's two sides, and the stays from its head.
    b.beam([s*legs.half,top,legs.water],[s*3.2,apex,legs.water+8],1.3,1.3,paint)
    b.beam([s*legs.half,top,legs.land],[s*3.2,apex,legs.water+8],1.1,1.1,paint)
    for(const z of [girder.from+6,girder.from+42])
      b.rod([s*3.2,apex,legs.water+8],[s*3.2,girder.y+girder.h,z],.22,dark,5,.22,false)
    b.rod([s*3.2,apex,legs.water+8],[s*3.2,girder.y+girder.h,girder.to-3],.22,dark,5,.22,false)
  }
  for(let z=girder.from+1;z<girder.to;z+=11)b.box(0,girder.y+girder.h-.3,z,6.4,.5,.7,paint)
  b.box(0,apex,legs.water+8,7.6,1.2,1.2,paint)
  b.sphere(0,apex+1.1,legs.water+8,.5,.5,.5,red,6,4)
  b.sphere(0,gy,girder.from-.3,.45,.45,.45,red,6,4)
  ctx.solid(x,gy,(girder.from+girder.to)/2,girder.w,girder.h,girder.to-girder.from,{tag:'crane'})
  ctx.solid(x,apex,legs.water+8,7.6,1.2,1.2,{tag:'crane'})
  // The machinery house, with a lit door and a line of vents.
  const hy=girder.y+girder.h+house.h/2
  b.box(0,hy,house.z,house.w,house.h,house.d,pale)
  b.box(0,hy+house.h/2+.15,house.z,house.w+.6,.3,house.d+.6,dark)
  b.box(0,hy+.4,house.z-house.d/2-.03,house.w-2,1.6,.06,paint)
  for(const s of [-1,1])b.box(s*(house.w/2+.03),hy+.6,house.z,.06,1,house.d-3,glass)
  ctx.solid(x,hy,house.z,house.w,house.h,house.d,{tag:'crane'})
  b.pop().build(ctx,{name:'Gantry Bay · quay crane'},true)
  ctx.glow?.(x,apex+1.1,legs.water+8,9,0xff4a2e,.9)
}

// What moves on one: the trolley with its cab, the spreader, its box and
// the falls between them.
function trolleys(ctx,moving,i,x,tone){
  const settings={dynamic:true,material:moving}
  const car=new Batch(),t=sts.trolley
  car.box(0,0,0,t.w,t.h,t.d,{kind:'paint',color:0xe9e1d3})
  car.box(0,-t.h/2-.1,0,t.w+.6,.25,t.d+.6,dark)
  car.box(2.2,-t.h/2-1.5,1.2,2.4,2.4,2.6,{kind:'paint',color:tone})
  car.box(2.2,-t.h/2-1.4,-.14,2,1.3,.06,glass)
  car.sphere(-2.6,-t.h/2-.5,0,.35,.35,.35,amber,6,4)
  const trolley=car.build(ctx,{...settings,name:'Gantry Bay · trolley'},true)
  const frame=new Batch()
  frame.box(0,-.35,0,BOX.l+.3,.7,BOX.w+.3,hazard)
  frame.box(0,.25,0,3,.6,1.6,dark)
  for(const s of [-1,1])frame.box(s*(BOX.l/2+.1),-.9,0,.3,.6,BOX.w+.5,dark)
  const spreader=frame.build(ctx,{...settings,name:'Gantry Bay · spreader'},true)
  const crate=new Batch()
  crate.box(0,-.75-BOX.h/2,0,BOX.l-.16,BOX.h-.1,BOX.w-.1,{kind:'paint',color:paints[(i+1)%3]})
  for(const s of [-1,1])crate.box(s*(BOX.l/2-.07),-.75-BOX.h/2,0,.14,BOX.h,BOX.w,{kind:'paint',color:0x9d948f})
  const box=crate.build(ctx,{...settings,name:'Gantry Bay · box in the air',parent:spreader},true)
  const falls=new Batch()
  for(const u of [-1.2,1.2])for(const v of [-.6,.6])falls.rod([u,0,v],[u,1,v],.06,cable,4,.06,false)
  const lines=falls.build(ctx,{...settings,name:'Gantry Bay · falls'},true)
  return time=>{
    const {z,y,loaded}=stsAt(i,time)
    trolley.position.set(x,t.y,z)
    spreader.position.set(x,y,z)
    box.visible=loaded
    lines.position.set(x,y+.5,z)
    lines.scale.y=Math.max(.01,t.y-t.h/2-y-.5)
  }
}

// A yard gantry, all of which rolls: the portal, and the trolley across it
// with a spreader hung under.
function portal(ctx,moving,i){
  const settings={dynamic:true,material:moving},{girder,half,length,leg,trolley:t}=rmg
  const b=new Batch(),paint={kind:'paint',color:i?0x2f6fa8:0xe0a233},pale={kind:'paint',color:0xe9e1d3}
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      b.box(u*(length/2-leg/2),(girder.y+GROUND)/2,s*half,leg,girder.y-GROUND,leg,paint)
      b.box(u*(length/2-leg/2),GROUND+1.9,s*half,leg+.1,1.4,leg+.1,hazard)
      b.box(u*1.9,girder.y+girder.h/2,0,1.2,girder.h,girder.d,paint)
    }
    b.box(0,GROUND+.7,s*half,length+3,1.4,1.5,dark)
    b.box(0,girder.y-.8,s*half,length,1.4,1.2,paint)
    b.beam([-(length/2-leg/2),GROUND+3,s*half],[0,girder.y-1.5,s*half],.7,.7,paint)
    b.beam([length/2-leg/2,GROUND+3,s*half],[0,girder.y-1.5,s*half],.7,.7,paint)
    b.sphere(0,girder.y+girder.h+.5,s*(girder.d/2-.5),.45,.45,.45,amber,6,4)
  }
  for(let z=-girder.d/2+1;z<girder.d/2;z+=8.5)b.box(0,girder.y+.3,z,5,.5,.6,paint)
  // A cab under the girder at one end.
  b.box(0,girder.y-1.6,-half+4,2.6,2.4,3,pale)
  b.box(0,girder.y-1.5,-half+5.53,2.2,1.2,.06,glass)
  const body=b.build(ctx,{...settings,name:'Gantry Bay · yard gantry'},true)
  const c=new Batch(),top=girder.y+girder.h
  c.box(0,top+t.h/2,0,t.w,t.h,t.d,pale)
  c.box(0,top+t.h+.15,0,t.w+.4,.3,t.d+.4,dark)
  for(const u of [-1,1])for(const v of [-.6,.6])c.rod([u,rmg.spreader.y+.35,v],[u,top,v],.06,cable,4,.06,false)
  c.box(0,rmg.spreader.y,0,BOX.l+.3,.7,BOX.w+.3,hazard)
  for(const s of [-1,1])c.box(s*(BOX.l/2+.1),rmg.spreader.y-.6,0,.3,.6,BOX.w+.5,dark)
  const car=c.build(ctx,{...settings,name:'Gantry Bay · yard trolley',parent:body},true)
  const home=rmg.list[i].z
  return time=>{
    const {x,z}=rmgAt(i,time)
    body.position.set(x,0,home)
    car.position.z=z-home
  }
}

// A hammerhead crane: a lattice mast that stands, and a jib that turns on
// it with a hook block running out and in.
function slewing(ctx,moving,i){
  const settings={dynamic:true,material:moving},h=hammer.list[i],{mast,jib,tail,hook}=hammer
  const paint={kind:'paint',color:i?0xd8553a:0x2c8f93},pale={kind:'paint',color:0xe9e1d3}
  const b=new Batch().push(h.x,0,h.z),r=mast.w/2-.3
  for(const u of [-1,1])for(const v of [-1,1])b.box(u*r,(GROUND+mast.top)/2,v*r,.6,mast.top-GROUND,.6,paint)
  for(let y=GROUND+1,k=0;y<mast.top-5;y+=5.8,k++)for(const s of [-1,1]){
    const a=k%2?-r:r
    b.beam([a,y,s*r],[-a,y+5.8,s*r],.3,.3,paint)
    b.beam([s*r,y,a],[s*r,y+5.8,-a],.3,.3,paint)
    b.box(0,y,s*r,mast.w-.6,.3,.3,paint)
    b.box(s*r,y,0,.3,.3,mast.w-.6,paint)
  }
  b.box(0,GROUND+.9,0,mast.w+3,1.8,mast.w+3,{kind:'stone',color:0xa39486})
  b.box(0,mast.top+.9,0,mast.w+1,1.8,mast.w+1,dark)
  ctx.solid(h.x,(GROUND+mast.top+1.8)/2,h.z,mast.w,mast.top+1.8-GROUND,mast.w,{tag:'crane'})
  b.pop().build(ctx,{name:'Gantry Bay · crane mast'},true)
  const a=new Batch(),lo=jib.y-jib.h/2,hi=jib.y+jib.h/2,head=hi+10
  // The jib: two chords below, one above, laced between.
  for(const [from,to] of [[jib.from-7,jib.to],[tail.from,tail.to+4]]){
    const centre=(from+to)/2,length=to-from
    for(const s of [-1,1])a.box(s*(jib.w/2-.2),lo+.2,centre,.4,.4,length,paint)
    a.box(0,hi-.2,centre,.4,.4,length,paint)
    for(let z=from,k=0;z<to-.1;z+=4,k++){
      const next=Math.min(to,z+4)
      for(const s of [-1,1])a.beam([s*(jib.w/2-.2),lo+.2,k%2?next:z],[0,hi-.2,k%2?z:next],.22,.22,paint)
      a.box(0,lo+.2,z,jib.w-.4,.22,.22,paint)
    }
  }
  // The turret, the driver's cab, the cat head and its ties.
  a.box(0,jib.y-.2,0,4.4,3.2,5.4,pale)
  a.box(2.9,jib.y-1.6,2.2,2.2,2.3,2.8,pale)
  a.box(2.9,jib.y-1.4,3.63,1.9,1.2,.06,glass)
  a.box(0,(hi+head)/2,0,.8,head-hi,.8,paint)
  for(const z of [jib.to-9,jib.from+24])a.rod([0,head,0],[0,hi,z],.14,dark,5,.14,false)
  a.rod([0,head,0],[0,hi,tail.from+3],.14,dark,5,.14,false)
  a.sphere(0,head+.6,0,.45,.45,.45,red,6,4)
  a.sphere(0,hi+.5,jib.to,.4,.4,.4,red,6,4)
  // The counterweight.
  a.box(0,lo-1.4,tail.from+5,jib.w+1.6,3.4,8,{kind:'stone',color:0x8f8684})
  const arm=a.build(ctx,{...settings,name:'Gantry Bay · jib'},true)
  arm.position.set(h.x,0,h.z)
  const k=new Batch(),block=lo-hook.drop
  k.box(0,lo-.5,0,2,1,2.6,dark)
  for(const u of [-.4,.4])k.rod([u,block+hook.h/2,0],[u,lo-1,0],.06,cable,4,.06,false)
  k.box(0,block,0,hook.size,hook.h,hook.size,hazard)
  k.box(0,block,0,hook.size+.04,.5,hook.size+.04,dark)
  k.rod([0,block-hook.h/2-1.2,0],[0,block-hook.h/2,0],.16,dark,5)
  const fall=k.build(ctx,{...settings,name:'Gantry Bay · hook',parent:arm},true)
  return time=>{
    const {yaw,reach}=hammerAt(i,time)
    arm.rotation.y=yaw
    fall.position.z=reach
  }
}

export function cranes(ctx){
  const moving=ctx.material({dynamic:true,name:'Gantry Bay · moving steel'})
  const parts=[]
  sts.xs.forEach((x,i)=>{
    shore(ctx,x,paints[i%3])
    parts.push(trolleys(ctx,moving,i,x,paints[i%3]))
  })
  rmg.list.forEach((g,i)=>parts.push(portal(ctx,moving,i)))
  hammer.list.forEach((h,i)=>parts.push(slewing(ctx,moving,i)))
  const pose=time=>{for(const part of parts)part(time)}
  pose(0)
  ctx.tick(pose)
}
