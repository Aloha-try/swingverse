import {Batch} from '../batch.js'
import {FLOOR,NORTH,SOUTH,RIVER,crossings,centre,waterAt,dice} from './plan.js'
import {neons} from './town.js'

const iron={kind:'iron',color:0x2f2b3a},pale={kind:'paint',color:0xe9e1d3},cord={kind:'iron',color:0x1e1b26}
const warm={kind:'light',color:0xffd08a,glow:2.3},red={kind:'light',color:0xff4a2e,glow:2.6}
const paints=[0xa8452f,0x2c8f93,0xd99a2b,0x3f6f8a,0x7a2f3a,0x6f6a78]

// A road bridge: a deck on an arch of steel, with lamps along it.
function road(ctx,b,c,random){
  const {x0,x1,y,z,w,h}=c,span=x1-x0,mid=(x0+x1)/2,paint={kind:'paint',color:paints[c.seed%paints.length]}
  b.box(mid,y-h/2,z,span,h,w,{kind:'stone',color:0xb7a797})
  b.box(mid,y+.02,z,span,.04,w-2.4,{kind:'asphalt',color:0x5e5868})
  for(const s of [-1,1]){
    b.box(mid,y+.6,z+s*(w/2-.15),span,1.2,.3,paint)
    // The arch under each edge, and its posts up to the deck.
    const rise=Math.min(26,span*.16),N=12
    let last=null
    for(let k=0;k<=N;k++){
      const u=k/N,x=x0+span*u,ay=y-h-1-rise*(1-4*u*(1-u))
      const at=[x,ay,z+s*(w/2-1)]
      if(last)b.beam(last,at,1.1,1.1,paint)
      if(k&&k<N&&y-h-ay>1.5)b.box(x,(ay+y-h)/2,z+s*(w/2-1),.5,y-h-ay,.5,paint)
      last=at
    }
  }
  for(let x=x0+14,n=0;x<x1-8;x+=22,n++){
    const s=n%2?1:-1
    b.rod([x,y,z+s*(w/2-.6)],[x,y+5.4,z+s*(w/2-.6)],.13,iron,5)
    b.sphere(x,y+5.6,z+s*(w/2-.9),.4,.4,.4,warm,6,4)
    if(n%3===1)ctx.glow?.(x,y+5,z,10,0xffd08a,.8)
  }
}

// A rail bridge: a box of trusses with the track through it.
function rail(ctx,b,c){
  const {x0,x1,y,z,w,h}=c,span=x1-x0,mid=(x0+x1)/2,paint={kind:'paint',color:paints[(c.seed+2)%paints.length]}
  b.box(mid,y-h/2,z,span,h,w,iron)
  for(const s of [-.72,.72])b.box(mid,y+.12,z+s,span,.18,.14,{kind:'zinc',color:0x8f95a3})
  const top=y+6.6,N=Math.max(4,Math.round(span/11)),step=span/N
  for(const s of [-1,1]){
    const e=z+s*(w/2-.4)
    b.box(mid,top,e,span,.8,.8,paint)
    b.box(mid,y-.2,e,span,.9,.8,paint)
    for(let k=0;k<=N;k++){
      const x=x0+k*step
      b.box(x,(y+top)/2,e,.5,top-y,.5,paint)
      if(k<N)b.beam([x,k%2?top:y,e],[x+step,k%2?y:top,e],.4,.4,paint)
    }
  }
  for(let k=0;k<=N;k+=2)b.box(x0+k*step,top,z,.4,.4,w-.8,paint)
  b.sphere(mid,top+.9,z,.5,.5,.5,red,6,4)
  ctx.glow?.(mid,top+.9,z,9,0xff4a2e,.8)
}

// A footbridge: planks between two rails, hung from a cable each side,
// with lamps strung along it.
function foot(ctx,b,c){
  const {x0,x1,y,z,w,h}=c,span=x1-x0,mid=(x0+x1)/2
  b.box(mid,y-h/2,z,span,h,w,{kind:'wood',color:0x8a5a48})
  const N=Math.max(6,Math.round(span/9)),step=span/N,color=neons[c.seed%neons.length]
  for(const s of [-1,1]){
    const e=z+s*(w/2-.08)
    b.box(mid,y+1.1,e,span,.1,.1,pale)
    let last=null
    for(let k=0;k<=N;k++){
      const x=x0+k*step,u=k/N,cy=y+1.3+10*4*(u-.5)*(u-.5)
      b.box(x,y+.55,e,.1,1.1,.1,iron)
      if(last)b.beam(last,[x,cy,e],.16,.16,cord)
      if(k&&k<N)b.box(x,(y+1.1+cy)/2,e,.06,cy-y-1.1,.06,cord)
      last=[x,cy,e]
    }
  }
  for(let k=1;k<N;k++)b.box(x0+k*step,y+1.25,z+(k%2?1:-1)*(w/2-.08),.3,.3,.3,k%4?warm:{kind:'light',color,glow:2.3})
  ctx.glow?.(mid,y+1.5,z,14,color,.7)
}

// A pipe, with a flange at each joint and a valve wheel's light.
function pipe(ctx,b,c){
  const {x0,x1,y,z,h}=c,r=h/2,span=x1-x0
  const tone=[0xa8452f,0x8f95a3,0x2c8f93,0xcfa15a][c.seed%4]
  b.rod([x0,y-r,z],[x1,y-r,z],r,{kind:'zinc',color:tone},10,r,false)
  for(let x=x0+6;x<x1;x+=18)b.rod([x,y-r,z],[x+.6,y-r,z],r+.3,iron,10,r+.3)
  // A thinner line strapped along it.
  b.rod([x0,y+.3,z+.4],[x1,y+.3,z+.4],.3,{kind:'paint',color:0xe2b23a},6,.3,false)
  b.sphere(x0+span/2,y+.9,z,.4,.4,.4,red,6,4)
}

// A girder: two flanges and a web, striped at mid span.
function girder(ctx,b,c){
  const {x0,x1,y,z,w,h}=c,span=x1-x0,mid=(x0+x1)/2,paint={kind:'paint',color:paints[(c.seed+1)%paints.length]}
  b.box(mid,y-.15,z,span,.3,w,paint)
  b.box(mid,y-h+.15,z,span,.3,w,paint)
  b.box(mid,y-h/2,z,span,h-.6,.3,paint)
  for(let x=x0+5;x<x1;x+=10)b.box(x,y-h/2,z,.25,h-.6,w-.2,paint)
  for(const u of [-12,0,12])b.box(mid+u,y-h/2,z,3,h+.04,w+.04,{kind:'paint',color:0xe8b62c})
  b.sphere(mid,y+.5,z,.45,.45,.45,red,6,4)
}

// A bundle of cables, with a string of lamps hung from it.
function cable(ctx,b,c,random){
  const {x0,x1,y,z,h}=c,span=x1-x0,color=neons[c.seed%neons.length]
  for(const [dy,dz,r] of [[-h/2,0,.2],[-h+.1,.22,.1],[-.1,-.2,.1]])b.rod([x0,y+dy,z+dz],[x1,y+dy,z+dz],r,cord,5,r,false)
  const N=Math.round(span/7)
  for(let k=1;k<N;k++){
    const x=x0+span*k/N,drop=.7+.5*Math.sin(k*1.7)
    b.box(x,y-h-drop/2,z,.04,drop,.04,cord)
    b.box(x,y-h-drop-.25,z,.42,.5,.42,k%3?warm:{kind:'light',color,glow:2.4})
  }
  if(random()<.5)ctx.glow?.((x0+x1)/2,y-1.5,z,16,color,.6)
}

const draw={road,rail,foot,pipe,girder,cable}

// A pier under a long bridge: stone, with a slot of light up it.
function pier(b,x,z,top){
  b.box(x,(FLOOR+top)/2,z,5,top-FLOOR,5,{kind:'stone',color:0x9a8a8c})
  b.box(x,FLOOR+2,z,7,4,7,{kind:'stone',color:0x7d7080})
  for(let y=FLOOR+16;y<top-8;y+=22)for(const s of [-1,1])b.box(x,y,z+s*2.52,.9,3,.06,{kind:'glass',color:0xf0b869,glow:1.2})
  b.box(x,top-.6,z,7,1.2,8,{kind:'stone',color:0x7d7080})
}

export function spans(ctx){
  const random=dice(66)
  // Three lengths of the canyon, each a mesh of its own.
  for(let n=0;n<3;n++){
    const z0=SOUTH+(NORTH-SOUTH)*n/3,z1=SOUTH+(NORTH-SOUTH)*(n+1)/3,b=new Batch()
    for(const c of crossings){
      if(c.z<z0||c.z>=z1)continue
      draw[c.kind](ctx,b,c,random)
      for(const f of c.piers){
        const x=c.x0+(c.x1-c.x0)*f
        if(!waterAt(x,c.z))pier(b,x,c.z,c.y-c.h)
      }
    }
    b.build(ctx,{name:'Canyon Town · across the gap '+(n+1)},true)
  }
  // Lamps along both banks of the river.
  const b=new Batch()
  for(let z=SOUTH+10,n=0;z<NORTH-80;z+=34,n++)for(const s of [-1,1]){
    const x=centre(z)+s*(RIVER+3.5)
    b.rod([x,FLOOR,z],[x,FLOOR+6.5,z],.16,iron,5,.1)
    b.box(x-s*.7,FLOOR+6.5,z,1.6,.16,.16,iron)
    b.sphere(x-s*1.4,FLOOR+6.2,z,.45,.45,.45,warm,6,4)
    if((n+(s>0?1:0))%2===0)ctx.glow?.(x,FLOOR+5,z,13,0xffc27a,1)
    if(n%4===(s>0?0:2))ctx.light(x,FLOOR+5,z,18,0xffc27a,.6)
  }
  b.build(ctx,{name:'Canyon Town · lamps on the banks'},true)
}
