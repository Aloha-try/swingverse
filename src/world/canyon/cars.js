import {Batch} from '../batch.js'
import {lines,carAt,CAR} from './plan.js'

const iron={kind:'iron',color:0x2f2b3a},cord={kind:'iron',color:0x1e1b26}
const paints=[0xd8553a,0x2c8f93,0xe0a233]

// The cable cars: each line's rope and the house at each end of it, which
// stand still, and its car, which runs on the game's clock.
export function cars(ctx){
  const still=new Batch()
  for(const {a,b} of lines){
    still.rod(a,b,.14,cord,5,.14,false)
    for(const p of [a,b]){
      still.box(p[0],p[1]-1.2,p[2],7,.5,7,iron)
      still.box(p[0],p[1]+1.4,p[2],6,3.2,6,{kind:'paint',color:0xe9e1d3})
      still.box(p[0],p[1]+3.2,p[2],7,.4,7,iron)
      still.sphere(p[0],p[1]+3.9,p[2],.45,.45,.45,{kind:'light',color:0xff4a2e,glow:2.6},6,4)
      ctx.glow?.(p[0],p[1]+2,p[2],11,0xffc27a,.9)
    }
  }
  still.build(ctx,{name:'Canyon Town · cable car lines'},true)
  const moving=ctx.material({dynamic:true,name:'Canyon Town · cable cars'})
  const {w,h,d,drop}=CAR
  const cabins=lines.map((line,i)=>{
    const b=new Batch(),paint={kind:'paint',color:paints[i%3]}
    b.box(0,0,0,w,h,d,paint)
    b.box(0,.35,0,w+.04,1.2,d-.5,{kind:'glass',color:0xf0b869,glow:1.2})
    b.box(0,.35,0,w-.5,1.2,d+.04,{kind:'glass',color:0xf0b869,glow:1.2})
    b.box(0,h/2+.12,0,w+.3,.24,d+.3,iron)
    b.box(0,-h/2-.1,0,w+.2,.2,d+.2,iron)
    b.box(0,h/2+(drop-h/2)/2,0,.22,drop-h/2,.22,iron)
    b.box(0,drop-.1,0,.5,.5,2.2,iron)
    b.sphere(0,-h/2-.4,0,.3,.3,.3,{kind:'light',color:0xffd08a,glow:2.4},6,4)
    return b.build(ctx,{dynamic:true,material:moving,name:'Canyon Town · cable car'},true)
  })
  const pose=time=>cabins.forEach((cabin,i)=>{
    const {x,y,z,yaw}=carAt(i,time)
    cabin.position.set(x,y,z)
    cabin.rotation.y=yaw
  })
  pose(0)
  ctx.tick(pose)
}
