import {Batch} from '../batch.js'
import {GROUND,tower,lamps} from './plan.js'

const pale={kind:'paint',color:0xe9e1d3},dark={kind:'iron',color:0x2f2b3a},steel={kind:'zinc',color:0x8f95a3}
const glass={kind:'glass',color:0x2a3350,glow:.25},lit={kind:'glass',color:0x7b6850,glow:1.1}
const flood={kind:'light',color:0xffd08a,glow:2.4},red={kind:'light',color:0xff4a2e,glow:2.6}

// The warehouses behind the yard: centre, size, eaves, the rise of the roof
// and their colours.
const halls=[
  {x:-150,z:190,w:124,d:52,eaves:14,rise:6,wall:0xa8553f,band:0xe2c9a0,door:0x2c6f73,roof:0x6f6a78},
  {x:128,z:196,w:104,d:58,eaves:17,rise:7,wall:0x3f6f8a,band:0xe9e1d3,door:0xd99a2b,roof:0x77707c},
  {x:-12,z:214,w:86,d:34,eaves:11,rise:4,wall:0xb9a26a,band:0x7a2f3a,door:0x7a2f3a,roof:0x6a6672}
]

function hall(ctx,b,{x,z,w,d,eaves,rise,wall,band,door,roof}){
  const base=GROUND,top=base+eaves,ridge=top+rise
  b.box(x,base+eaves/2,z,w,eaves,d,{kind:'zinc',color:wall})
  b.box(x,base+1,z,w+.2,2,d+.2,{kind:'brick',color:0x7a5a52})
  b.box(x,top-1.2,z,w+.16,1.4,d+.16,{kind:'paint',color:band})
  ctx.solid(x,base+eaves/2,z,w,eaves,d)
  // The roof's two slopes and the gables under them.
  const tin={kind:'zinc',color:roof},cut={kind:'zinc',color:wall}
  for(const s of [-1,1]){
    b.quad([x-w/2-.6,top,z+s*(d/2+.6)],[x+w/2+.6,top,z+s*(d/2+.6)],[x+w/2+.6,ridge,z],[x-w/2-.6,ridge,z],tin)
    b.tri([x+s*w/2,top,z-d/2],[x+s*w/2,top,z+d/2],[x+s*w/2,ridge,z],cut)
    ctx.solid(x,top+rise/2,z+s*d/4,w,.5,d/2,{slope:-s*rise/(d/2)})
    // Skylights, lit from the work inside.
    for(let u=-w/2+9;u<w/2-6;u+=13){
      const a=z+s*d*.3,c=z+s*d*.14,ya=top+rise*.4+.06,yc=top+rise*.72+.06
      b.quad([x+u,ya,a],[x+u+5,ya,a],[x+u+5,yc,c],[x+u,yc,c],lit)
    }
  }
  b.box(x,ridge+.2,z,w+1.2,.4,1.2,dark)
  // Doors along the yard side, some open onto a lit floor, and a band of
  // windows over them.
  const front=z-d/2
  for(let u=-w/2+10,k=0;u<w/2-8;u+=18,k++){
    const open=k%3===1
    b.box(x+u,base+4,front-.06,10,8,.12,open?{kind:'glass',color:0x8a6a45,glow:1.3}:{kind:'paint',color:door})
    b.box(x+u,base+8.3,front-.3,11,.5,.7,dark)
    if(!open)for(let y=1;y<8;y+=1.4)b.box(x+u,base+y,front-.14,10,.08,.06,dark)
  }
  for(let u=-w/2+4;u<w/2-3;u+=6)b.box(x+u,top-4.2,front-.05,4.2,1.8,.1,u%4?glass:lit)
  for(const s of [-1,1])for(let v=-d/2+5;v<d/2-4;v+=8)b.box(x+s*(w/2+.05),top-4.2,z+v,.1,1.8,5,glass)
  // Roof vents along the ridge.
  for(let u=-w/2+12;u<w/2-8;u+=22){
    b.rod([x+u,ridge-.4,z],[x+u,ridge+1.6,z],.9,steel,8)
    b.rod([x+u,ridge+1.6,z],[x+u,ridge+2,z],1.3,dark,8,.5)
  }
}

// The control tower the player starts on.
function control(ctx,b){
  const {x,z,shaft,cab,floor,roof}=tower
  b.box(x,(GROUND+floor)/2,z,shaft,floor-GROUND,shaft,{kind:'stone',color:0xb9aa9c})
  for(let y=GROUND+8;y<floor-4;y+=7)for(const s of [-1,1]){
    b.box(x+s*(shaft/2+.04),y,z,.08,2.2,1.4,glass)
    b.box(x,y,z+s*(shaft/2+.04),1.4,2.2,.08,y%2>1?lit:glass)
  }
  b.box(x,GROUND+1.5,z-shaft/2-.05,2.4,3,.1,{kind:'paint',color:0x2c6f73})
  ctx.solid(x,(GROUND+floor)/2,z,shaft,floor-GROUND,shaft)
  b.box(x,floor+.4,z,cab+1.6,.8,cab+1.6,dark)
  b.box(x,floor+1.5,z,cab,1.4,cab,pale)
  b.box(x,floor+3.6,z,cab-.3,2.8,cab-.3,lit)
  for(const u of [-1,1])for(const v of [-1,1])b.box(x+u*(cab/2-.2),floor+3.6,z+v*(cab/2-.2),.5,2.8,.5,pale)
  b.box(x,roof-.78,z,cab+1,1.44,cab+1,pale)
  b.box(x,roof-.03,z,cab+1,.06,cab+1,{kind:'tar',color:0x4a4352})
  // A landing mark on the roof.
  const mark={kind:'paint',color:0xe2b23a}
  b.rod([x,roof,z-.5],[x,roof+.03,z-.5],5.2,mark,24,5.2)
  b.rod([x,roof+.03,z-.5],[x,roof+.05,z-.5],4.7,{kind:'tar',color:0x4a4352},24,4.7)
  for(const s of [-1,1])b.box(x+s*1.5,roof+.07,z-.5,.6,.04,4.6,mark)
  b.box(x,roof+.07,z-.5,3,.04,.6,mark)
  ctx.solid(x,(floor+roof)/2,z,cab+1,roof-floor,cab+1)
  // Radar and aerials on the roof's back edge.
  b.rod([x+4,roof,z+5],[x+4,roof+11,z+5],.25,pale,6,.12)
  b.sphere(x+4,roof+11.3,z+5,.4,.4,.4,red,6,4)
  b.box(x-4,roof+1,z+5,2.4,2,2.4,steel)
  b.rod([x-4,roof+2,z+5],[x-4,roof+3.4,z+5],.2,dark,6)
  b.box(x-4,roof+3.6,z+5,5,.5,.5,pale)
  ctx.solid(x+4,roof+5.5,z+5,.5,11,.5,{r:.25,tag:'mast'})
  ctx.box(x-4,roof+1,z+5,2.4,2,2.4)
  ctx.glow?.(x+4,roof+11.3,z+5,8,0xff4a2e,.8)
  ctx.light(x,floor+3.6,z-cab/2-2,14,0xffc27a,.7)
}

// Grain silos in a block, with a gallery across their tops.
function silos(ctx,b){
  const r=7.4,top=GROUND+38,paint={kind:'paint',color:0xdccfb8}
  for(const [x,z] of [[236,148],[252,148],[268,148],[236,164],[252,164],[268,164]]){
    b.rod([x,GROUND,z],[x,top,z],r,paint,16)
    b.rod([x,top,z],[x,top+3,z],r,steel,16,1.2)
    for(const y of [GROUND+9,GROUND+19,GROUND+29])b.rod([x,y,z],[x,y+.4,z],r+.08,{kind:'paint',color:0xb9a98f},16,r+.08,false)
    ctx.solid(x,(GROUND+top)/2,z,2*r,top-GROUND,2*r,{r,tag:'tank'})
  }
  b.box(252,top+4.4,156,40,2.8,4,{kind:'zinc',color:0x3f6f8a})
  b.box(252,top+4.6,153.97,38,1,.06,lit)
  ctx.solid(252,top+4.4,156,40,2.8,4)
  // The elevator leg up one end.
  b.box(279,(GROUND+top+8)/2,156,3.4,top+8-GROUND,3.4,{kind:'zinc',color:0x3f6f8a})
  ctx.solid(279,(GROUND+top+8)/2,156,3.4,top+8-GROUND,3.4)
  b.sphere(279,top+8.5,156,.45,.45,.45,red,6,4)
}

// A tall lamp: a mast with a ring of floodlights at its head.
function lamp(ctx,b,{x,z,top}){
  b.rod([x,GROUND,z],[x,top,z],.5,steel,8,.26)
  b.rod([x,top-.5,z],[x,top+.3,z],2.2,dark,10,2.2)
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3
    b.box(x+Math.sin(a)*2,top-.9,z+Math.cos(a)*2,1.1,.7,1.1,flood)
  }
  ctx.solid(x,(GROUND+top)/2,z,1,top-GROUND,1,{r:.4,tag:'mast'})
  ctx.solid(x,top-.1,z,4.4,.8,4.4,{r:2.2,tag:'mast'})
  ctx.light(x,GROUND+9,z,26,0xffc27a,.55)
  ctx.glow?.(x,top-.9,z,11,0xffd08a,1)
}

export function sheds(ctx){
  const b=new Batch()
  for(const h of halls)hall(ctx,b,h)
  control(ctx,b)
  silos(ctx,b)
  b.build(ctx,{name:'Gantry Bay · sheds, tower and silos'},true)
  const posts=new Batch()
  for(const l of lamps)lamp(ctx,posts,l)
  posts.build(ctx,{name:'Gantry Bay · lamps'},true)
}
