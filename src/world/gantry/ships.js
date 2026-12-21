import {Batch} from '../batch.js'
import {WATER,ships as fleet,deckStacks} from './plan.js'
import {boxes,boxPaint} from './stacks.js'

const white={kind:'paint',color:0xe9e1d3},glass={kind:'glass',color:0x2a3350,glow:.25}
const lit={kind:'light',color:0xffc978,glow:1.6},steel={kind:'iron',color:0x4a4654}
const rust={kind:'iron',color:0x8a4a38},orange={kind:'paint',color:0xe2632a}

// Half the hull's width at a share t of its length from the stern (0) to
// the stem (1): square at the stern, full amidships, fine at the bow.
const breadth=t=>t<.06?.82+.18*t/.06:t<.78?1:Math.sqrt(Math.max(0,1-((t-.78)/.22)**2.2))

function hull(ctx,b,ship){
  const {x0,x1,z,beam,deck,dir}=ship,length=x1-x0,keel=WATER-5
  const stern=dir>0?x0:x1,at=t=>stern+dir*t*length
  const paint={kind:'paint',color:ship.hull},boot={kind:'paint',color:ship.boot},planks={kind:'paint',color:0x6f5650}
  const n=22,line=WATER+2.6
  for(let i=0;i<n;i++){
    const t0=i/n,t1=(i+1)/n,a=at(t0),c=at(t1)
    // The sides flare a little toward the deck at the bow.
    const w0=breadth(t0)*beam/2,w1=breadth(t1)*beam/2
    const f0=w0+(t0>.78?1.2:0),f1=w1+(t1>.78?1.2:0)
    for(const s of [-1,1]){
      b.quad([a,keel,z+s*w0],[c,keel,z+s*w1],[c,line,z+s*w1],[a,line,z+s*w0],boot)
      b.quad([a,line,z+s*w0],[c,line,z+s*w1],[c,deck,z+s*f1],[a,deck,z+s*f0],paint)
      // A pale sheer line under the rail, and the bulwark.
      b.quad([a,deck-.9,z+s*(f0+.03)],[c,deck-.9,z+s*(f1+.03)],[c,deck-.6,z+s*(f1+.03)],[a,deck-.6,z+s*(f0+.03)],white)
      b.quad([a,deck,z+s*f0],[c,deck,z+s*f1],[c,deck+1.1,z+s*f1],[a,deck+1.1,z+s*f0],paint)
    }
    b.quad([a,deck,z-f0],[c,deck,z-f1],[c,deck,z+f1],[a,deck,z+f0],planks)
    // Solids: the hull in slices, each as wide as its narrower end.
    const w=Math.min(w0,w1)*2
    if(w>1)ctx.solid((a+c)/2,(keel+deck)/2,z,Math.abs(c-a),deck-keel,w,{tag:i===0?'building':'pier'})
  }
  b.quad([stern,keel,z-beam*.41],[stern,keel,z+beam*.41],[stern,deck+1.1,z+beam*.41],[stern,deck+1.1,z-beam*.41],paint)
  // Hatch coamings between the stacks, and the forecastle's gear.
  const bow=at(.93)
  b.box(bow,deck+.6,z,6,1.2,5,steel)
  for(const s of [-1,1])b.rod([bow-dir*4,deck,z+s*3.4],[bow-dir*4,deck+1.3,z+s*3.4],.55,rust,8)
  b.rod([at(.965),deck,z],[at(.965),deck+9,z],.22,white,6,.12)
  b.sphere(at(.965),deck+9.2,z,.3,.3,.3,lit,6,4)
  ctx.solid(at(.965),deck+4.5,z,.6,9,.6,{r:.3,tag:'mast'})
}

// The accommodation block: decks of windows, the wheelhouse with its wings,
// a mast, and the funnel in the line's colour.
function house(ctx,b,ship){
  const {z,beam,deck,dir}=ship,{x,w,top}=ship.bridge
  const depth=beam-5,floors=Math.round((top-deck-3.4)/3)
  b.box(x,(deck+top-3.4)/2,z,w,top-3.4-deck,depth,white)
  ctx.solid(x,(deck+top-3.4)/2,z,w,top-3.4-deck,depth)
  for(let k=0;k<floors;k++){
    const y=deck+1.9+k*3
    for(const s of [-1,1]){
      b.box(x+s*(w/2+.02),y,z,.06,1.1,depth-2.4,k%2?glass:{...glass,glow:.9,color:0x6a5a48})
      b.box(x,y,z+s*(depth/2+.02),w-1.6,1.1,.06,glass)
    }
    b.box(x,y-1.45,z,w+1.2,.16,depth+1.2,steel)
  }
  // The wheelhouse, wider than the block, with a band of lit glass.
  b.box(x,top-1.7,z,w-2,3.4,beam+3,white)
  b.box(x+dir*(w/2-1+.03),top-1.5,z,.08,1.5,beam+2,{...glass,glow:1.1,color:0x7b6850})
  for(const s of [-1,1])b.box(x,top-1.5,z+s*(beam/2+1.52),w-3,1.5,.08,{...glass,glow:.8,color:0x7b6850})
  b.box(x,top+.1,z,w-1.4,.2,beam+3.6,steel)
  ctx.solid(x,top-1.6,z,w-2,3.4,beam+3)
  // Radar mast.
  b.rod([x,top,z],[x,top+9,z],.3,white,6,.16)
  b.box(x,top+6,z,.3,.3,7,white)
  b.box(x,top+7.6,z,.25,.25,3.2,steel)
  b.sphere(x,top+9.3,z,.34,.34,.34,{kind:'light',color:0xff5a3c,glow:2.2},6,4)
  ctx.solid(x,top+4.5,z,.7,9,.7,{r:.35,tag:'mast'})
  ctx.solid(x,top+6,z,.4,.4,7,{tag:'mast',roof:false})
  // Lifeboats on their davits.
  for(const s of [-1,1]){
    b.sphere(x,deck+7.5,z+s*(depth/2+1.5),3.6,1.2,1.1,orange,8,5)
    b.box(x,deck+6.6,z+s*(depth/2+1.1),6,.2,.2,steel)
  }
  // The funnel.
  const f=ship.funnel,base=f.x===x?top:deck,fx=f.x-(f.x===x?dir*1.5:0)
  const stack={kind:'paint',color:ship.stack}
  if(f.x!==x){
    b.box(fx,deck+2,z,f.w+4,4,depth-8,white)
    ctx.solid(fx,deck+2,z,f.w+4,4,depth-8)
  }
  const foot=f.x===x?base:deck+4
  b.box(fx,(foot+f.top)/2,z,f.w*.62,f.top-foot,f.w,stack)
  b.box(fx,f.top-1.4,z,f.w*.62+.1,1.5,f.w+.1,white)
  b.box(fx,f.top+.2,z,f.w*.5,.5,f.w*.8,{kind:'tar',color:0x241f2b})
  ctx.solid(fx,(foot+f.top)/2,z,f.w*.62,f.top-foot,f.w)
}

export function ships(ctx){
  const material=boxPaint(ctx)
  for(const ship of fleet){
    const b=new Batch()
    hull(ctx,b,ship)
    house(ctx,b,ship)
    b.build(ctx,{name:'Gantry Bay · '+ship.name},true)
    boxes(ctx,deckStacks(ship),'Gantry Bay · '+ship.name+' deck cargo',material)
  }
}
