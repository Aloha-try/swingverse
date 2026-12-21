import {Batch} from '../batch.js'
import {FLOOR,WATER,RIM,NORTH,SOUTH,BAY,RIVER,OUTER,beds,columns,centre,half,deck,dice} from './plan.js'

// The rock's beds from the floor up: cold slate in the deep, rust and
// ochre in the middle, pale sandstone at the rim.
const strata=[0x4d4763,0x5f4f68,0x7a5566,0x96605f,0xb06d58,0xc27f5c,0xcf9567,0xdcae80,0xe6c39a]
const FAR=2600
const tint=(hex,k)=>[(hex>>16&255)/255*k,(hex>>8&255)/255*k,(hex&255)/255*k].map(v=>Math.min(1,v))

// Both walls: each bed of each column a box from its face to far behind it,
// with a lip along its top and a seam or two across its face.
export function walls(ctx){
  for(const side of [-1,1]){
    const b=new Batch(),random=dice(side<0?311:312)
    for(const c of columns){
      if(c.side!==side)continue
      const z=(c.z0+c.z1)/2,d=c.z1-c.z0
      c.faces.forEach((face,j)=>{
        // Hard beds and soft ones by turns, so the wall is banded from far off.
        const y0=beds[j],y1=beds[j+1],out=side*FAR,k=(.8+.3*c.tone+.1*(random()-.5))*(j%2?1.1:.86)
        b.box((face+out)/2,(y0+y1)/2,z,Math.abs(out-face),y1-y0,d,{kind:'stone',color:tint(strata[j],k)})
        b.box(face-side*.5,y1-.9,z,2.4,1.8,d+.3,{kind:'stone',color:tint(strata[j],k*.62)})
        // A thick seam and a thin one across the face.
        const y=y0+(y1-y0)*(.25+.45*random()),t=5+7*random()
        b.box(face-side*.35,y,z,1.1,t,d+.2,{kind:'stone',color:tint(strata[Math.min(8,j+1)],k*(random()<.5?1.1:.82))})
        b.box(face-side*.12,y0+(y1-y0)*(.1+.8*random()),z,.5,1+1.6*random(),d-.4*random(),{kind:'stone',color:tint(strata[j],k*.7)})
      })
    }
    b.build(ctx,{name:'Canyon Town · '+(side<0?'west':'east')+' wall'},true)
  }
}

// The headwall, the floor with the river's bed cut in it, the beach at the
// mouth, and the deck on the rim where the player arrives.
export function ground(ctx){
  const b=new Batch(),random=dice(77)
  const rock={kind:'stone',color:0xb98a66},sand={kind:'sand',color:0x8a7480},bank={kind:'stone',color:0x5a5068}
  // The headwall in beds, like the walls.
  beds.slice(0,-1).forEach((y0,j)=>{
    const y1=beds[j+1],back=j*2.5
    b.box(0,(y0+y1)/2,NORTH+back+FAR/2,2*FAR,y1-y0,FAR,{kind:'stone',color:tint(strata[j],.95+.1*random())})
    b.box(0,y1-.7,NORTH+back-.5,2*OUTER,1.4,2.2,{kind:'stone',color:tint(strata[j],.7)})
  })
  // The floor, in strips along the river.
  const STEP=20
  for(let z=BAY;z<NORTH;z+=STEP){
    const z1=Math.min(NORTH,z+STEP),c0=centre(z),c1=centre(z1)
    const dry=z>=NORTH-70
    for(const s of [-1,1]){
      const e0=c0+s*(dry?0:RIVER),e1=c1+s*(dry?0:RIVER)
      const p=[[e0,FLOOR,z],[e1,FLOOR,z1],[s*FAR,FLOOR,z1],[s*FAR,FLOOR,z]]
      b.quad(...(s>0?p:p.reverse()),sand)
      if(dry)continue
      const w=[[e0,FLOOR,z],[e1,FLOOR,z1],[e1,WATER-3,z1],[e0,WATER-3,z]]
      b.quad(...(s<0?w:w.reverse()),bank)
      // A kerb along the bank.
      b.box((e0+e1)/2+s*.5,FLOOR+.2,(z+z1)/2,1,.4,STEP+.2,{kind:'stone',color:0x8b7f8c})
    }
  }
  // Boulders on the floor, under the walls.
  for(let n=0;n<90;n++){
    const z=SOUTH+20+random()*(NORTH-SOUTH-60),s=random()<.5?-1:1
    const x=centre(z)+s*(RIVER+6+random()*(half(z)-RIVER-30)),r=1.2+random()*2.6
    b.sphere(x,FLOOR+r*.3,z,r*1.3,r,r*1.1,{kind:'stone',color:tint(strata[1+Math.floor(random()*3)],.9)},6,4)
  }
  // The deck: a slab on two brackets, with a rail and a landing mark.
  const {x,y,z,w,d,h}=deck,iron={kind:'iron',color:0x2f2b3a},pale={kind:'paint',color:0xe9e1d3}
  b.box(x,y-h/2,z,w,h,d,{kind:'stone',color:0xc9b8a6})
  b.box(x,y-h-.5,z,w-2,1,d-1,iron)
  for(const s of [-1,1]){
    b.beam([x+s*(w/2-2),y-h,z-d/2+1],[x+s*(w/2-2),y-22,z+d/2-2],1.2,1.2,iron)
    b.beam([x+s*(w/2-2),y-h,z-2],[x+s*(w/2-2),y-12,z+d/2-2],.9,.9,iron)
    b.box(x+s*(w/2-.15),y+1.1,z-4,.12,.12,d-8,pale)
    for(let v=-d/2+.2;v<d/2-8;v+=3)b.box(x+s*(w/2-.15),y+.55,z+v,.14,1.1,.14,iron)
  }
  const mark={kind:'paint',color:0xe2b23a}
  for(const s of [-1,1])b.box(x+s*(w/2-1.2),y+.02,z-2,.3,.04,d-6,mark)
  for(let v=-d/2+.6,n=0;n<4;v+=1.1,n++)b.box(x,y+.02,z+v,w-3,.04,.5,mark)
  // Two lamps at the lip, and a beacon mast behind.
  for(const s of [-1,1]){
    b.rod([x+s*(w/2-1),y,z-d/2+1],[x+s*(w/2-1),y+5,z-d/2+1],.14,iron,6)
    b.sphere(x+s*(w/2-1),y+5.3,z-d/2+1,.42,.42,.42,{kind:'light',color:0xffd08a,glow:2.4},8,5)
    ctx.glow?.(x+s*(w/2-1),y+5.3,z-d/2+1,9,0xffd08a,1)
  }
  ctx.light(x,y+4,z-6,16,0xffc27a,.7)
  b.build(ctx,{name:'Canyon Town · floor, headwall and deck'},true)
}
