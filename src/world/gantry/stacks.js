import {Color,InstancedMesh,Matrix4} from 'three'
import {Batch} from '../batch.js'
import {BOX,BAY,ROW,TIER,dice,yard,stackSolids} from './plan.js'

// The lines' colours: each box takes one, and the paint tints it.
const liveries=[0x2f8f8a,0xa8452f,0xd99a2b,0x2b4a7b,0xd9cbb0,0x4f7a4a,0x7f9bb0,0xd96a2b,0x7a2f3a,0xe8e2d6,0x3a6f9a,0xb5503f]

// One box, drawn once: the body, its end frames, its top rails and the bars
// of its doors. White, so that each copy's own colour is its paint.
function box(){
  const b=new Batch(),{l,w,h}=BOX
  const paint={kind:'paint',color:0xffffff},frame={kind:'paint',color:0xb9b2ad},bar={kind:'iron',color:0x8f8a88}
  b.box(0,h/2,0,l-.16,h-.1,w-.1,paint)
  for(const s of [-1,1]){
    b.box(s*(l/2-.07),h/2,0,.14,h,w,frame)
    b.box(0,h-.07,s*(w/2-.05),l-.2,.14,.1,frame)
  }
  for(const z of [-.62,-.2,.2,.62])b.box(l/2+.02,h/2,z,.05,h-.5,.05,bar)
  return b.geometry(true)
}

// Every box of some blocks of stacks as one mesh of copies, with a solid
// for each run of them (plan.js, stackSolids).
export function boxes(ctx,blocks,name,material){
  let count=0
  for(const {heights} of blocks)for(const h of heights)count+=h
  const mesh=new InstancedMesh(box(),material,count)
  const place=new Matrix4(),tint=new Color()
  let n=0
  for(const block of blocks){
    const {x,z,bays,rows,heights,base,tone}=block,random=dice(7919+tone*131)
    // A block is mostly one or two lines' boxes, with strays.
    const own=[liveries[Math.floor(random()*liveries.length)],liveries[Math.floor(random()*liveries.length)]]
    for(let bay=0;bay<bays;bay++)for(let row=0;row<rows;row++){
      const h=heights[bay*rows+row]
      for(let tier=0;tier<h;tier++){
        place.makeTranslation(x+bay*BAY,base+tier*TIER,z+row*ROW)
        if(random()<.5)place.multiply(turn)
        mesh.setMatrixAt(n,place)
        const pick=random()
        tint.setHex(pick<.62?own[pick<.36?0:1]:liveries[Math.floor(random()*liveries.length)])
        // Sun and salt: no two the same shade.
        tint.multiplyScalar(.82+.3*random())
        mesh.setColorAt(n++,tint)
      }
    }
    stackSolids(block,(x,y,z,w,h,d)=>ctx.solid(x,y,z,w,h,d))
  }
  mesh.name=name
  mesh.castShadow=true
  mesh.userData.dynamic=false
  mesh.computeBoundingSphere()
  ctx.scene.add(mesh)
  return mesh
}
const turn=new Matrix4().makeRotationY(Math.PI)

export const boxPaint=ctx=>ctx.boxPaint??=ctx.material({name:'Gantry Bay · boxes'})

export function stacks(ctx){
  const material=boxPaint(ctx)
  // Three lengths of yard, each a mesh of its own, so one out of sight is not drawn.
  for(let k=0;k<3;k++)boxes(ctx,yard.filter((_,i)=>i%3===k),'Gantry Bay · yard '+(k+1),material)
}
