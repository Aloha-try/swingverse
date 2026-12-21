import {Batch} from '../batch.js'
import {GROUND,WATER,QUAY,sts,rmg,yard,BAY,ROW,lamps} from './plan.js'

const concrete={kind:'stone',color:0xb7a797},tarmac={kind:'asphalt',color:0x5e5868}
const yellow={kind:'paint',color:0xe2b23a},white={kind:'paint',color:0xe6ddcf},steel={kind:'iron',color:0x3a3442}
const rubber={kind:'tar',color:0x1f1c2a}

// The apron and the yard's floor, the quay wall with its fenders and
// bollards, the crane rails and the painted lines.
export function ground(ctx){
  const b=new Batch(),y=GROUND
  const flat=(x0,z0,x1,z1,style,lift=0)=>b.quad([x0,y+lift,z1],[x1,y+lift,z1],[x1,y+lift,z0],[x0,y+lift,z0],style)
  // The yard, far past the edges of play, and the paler apron by the water.
  flat(-3200,QUAY+50,3200,2600,tarmac)
  flat(-3200,QUAY,3200,QUAY+50,concrete)
  // The quay wall, down into the water, with a dark coping.
  b.quad([-3200,y,QUAY],[3200,y,QUAY],[3200,WATER-4,QUAY],[-3200,WATER-4,QUAY],{kind:'stone',color:0x8d7f7c})
  b.box(0,y-.25,QUAY+.35,1200,.5,.9,{kind:'stone',color:0x6b5f66})
  for(let x=-588;x<=588;x+=14){
    // A fender down the wall and a bollard on the edge.
    b.rod([x,WATER-.6,QUAY-.45],[x,y-.7,QUAY-.45],.5,rubber,7)
    if(Math.abs(x)<300){
      b.rod([x+7,y,QUAY+1.3],[x+7,y+.55,QUAY+1.3],.32,{kind:'iron',color:0xd9a12f},8,.26)
      b.rod([x+7,y+.55,QUAY+1.3],[x+7,y+.75,QUAY+1.3],.42,{kind:'iron',color:0xd9a12f},8,.36)
      ctx.disc(x+7,y+.37,QUAY+1.3,.4,.75)
    }
  }
  // Crane rails, and a hatched strip between them where the boxes land.
  for(const z of [sts.legs.water,sts.legs.land])for(const dz of [-.5,.5])flat(-600,z+dz-.09,600,z+dz+.09,steel,.03)
  for(const x of sts.xs){
    for(let k=-5;k<=5;k++)b.quad([x+k*1.6-.9,y+.02,sts.shore-3],[x+k*1.6-.6,y+.02,sts.shore-3],
      [x+k*1.6+.9,y+.02,sts.shore+3],[x+k*1.6+.6,y+.02,sts.shore+3],yellow)
  }
  flat(-300,QUAY+4.2,300,QUAY+4.5,yellow,.02)
  flat(-300,QUAY+49.8,300,QUAY+50.2,white,.02)
  // A pale outline round each block of stacks, with a tick at each bay.
  for(const {x,z,bays,rows} of yard){
    const x0=x-BAY/2-.4,x1=x+(bays-.5)*BAY+.4,z0=z-ROW/2-.5,z1=z+(rows-.5)*ROW+.5
    for(const [a,c,d,e] of [[x0,z0,x1,z0+.25],[x0,z1-.25,x1,z1],[x0,z0,x0+.25,z1],[x1-.25,z0,x1,z1]])flat(a,c,d,e,white,.02)
    for(let k=1;k<bays;k++)flat(x+(k-.5)*BAY-.06,z0-1.2,x+(k-.5)*BAY+.06,z0,yellow,.02)
  }
  // The yard gantries' rails.
  for(const g of rmg.list)for(const s of [-1,1])for(const dz of [-.4,.4])
    flat(g.from-12,g.z+s*rmg.half+dz-.07,g.to+12,g.z+s*rmg.half+dz+.07,steel,.03)
  // Lanes down the two roads across the yard and the road behind it.
  for(const x of [-90,76]){
    for(let z=-74;z<104;z+=9)flat(x-.12,z,x+.12,z+4.5,white,.02)
    for(const s of [-6.2,6.2])flat(x+s-.1,-76,x+s+.1,108,yellow,.02)
  }
  for(let x=-290;x<290;x+=9)flat(x,121.9,x+4.5,122.1,white,.02)
  // Round each tall lamp's foot, a kerb and hatching.
  for(const {x,z} of lamps){
    b.box(x,y+.3,z,2.4,.6,2.4,concrete)
    for(const s of [-1,1])flat(x-1.8,z+s*1.7-.12,x+1.8,z+s*1.7+.12,yellow,.02)
  }
  b.build(ctx,{name:'Gantry Bay · quay and yard',shadow:false},true)
}
