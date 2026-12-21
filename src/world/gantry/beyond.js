import {Batch} from '../batch.js'
import {WATER,GROUND} from './plan.js'

const stone={kind:'stone',color:0x6f6672},white={kind:'paint',color:0xe9e1d3},redPaint={kind:'paint',color:0xc8452f}
const dark={kind:'iron',color:0x2f2b3a}

// Out in the water: a breakwater with a light at its end, and mooring
// dolphins to swing from on the way out to it.
export function beyond(ctx){
  const b=new Batch(),top=WATER+3.4
  b.box(-215,(WATER-4+top)/2,-292,170,top-WATER+4,9,stone)
  for(let x=-298;x<-132;x+=6)b.box(x,top+.3,-292+((x*7)%5-2)*.5,4.4,1.1,7+(x%4),{kind:'stone',color:0x857a80})
  ctx.solid(-215,(WATER-4+top)/2,-292,170,top-WATER+4,9,{tag:'pier'})
  // The light: banded, with a gallery under the lantern.
  const x=-128,z=-292,head=WATER+34
  b.rod([x,WATER-3,z],[x,top+1,z],5.5,stone,12,5)
  for(let k=0;k<5;k++){
    const y0=top+1+k*5.4,r0=3.4-.32*k
    b.rod([x,y0,z],[x,y0+5.4,z],r0,k%2?redPaint:white,12,r0-.32)
  }
  b.rod([x,head-2.6,z],[x,head-2.2,z],3.2,dark,12)
  b.rod([x,head-2.2,z],[x,head,z],1.5,{kind:'light',color:0xffd89a,glow:2.6},10)
  b.rod([x,head,z],[x,head+1.6,z],1.9,redPaint,10,.2)
  ctx.solid(x,(WATER-3+head)/2,z,6.4,head-WATER+3,6.4,{r:3.2,tag:'tank'})
  ctx.solid(x,WATER,z,11,6,11,{r:5.5,tag:'pier'})
  ctx.glow?.(x,head-1.1,z,16,0xffd89a,1.4)
  ctx.light(x,head-1.1,z,18,0xffd89a,.8)
  for(const [px,pz,h] of [[-20,-236,24],[70,-262,27],[178,-236,25],[250,-200,22]]){
    const cap=WATER+h
    b.rod([px,WATER-3,pz],[px,WATER+2.2,pz],2.2,stone,10,2)
    b.rod([px,WATER+2.2,pz],[px,cap,pz],.55,dark,8,.38)
    for(let k=0;k<4;k++)b.rod([px,cap-9+k*2,pz],[px,cap-7+k*2,pz],.46,k%2?white:redPaint,8)
    b.box(px,cap-2.4,pz,7,.3,.3,dark)
    b.sphere(px,cap+.5,pz,.5,.5,.5,{kind:'light',color:0xff4a2e,glow:2.6},8,5)
    ctx.solid(px,(WATER-3+cap)/2,pz,1.2,cap-WATER+3,1.2,{r:.6,tag:'mast'})
    ctx.solid(px,WATER,pz,4.4,6,4.4,{r:2.2,tag:'pier'})
    ctx.solid(px,cap-2.4,pz,7,.4,.4,{tag:'mast',roof:false})
    ctx.glow?.(px,cap+.5,pz,7,0xff4a2e,.8)
  }
  b.build(ctx,{name:'Gantry Bay · breakwater and dolphins'},true)
  // The baked light reaches as far as the girders and the far sheds.
  for(const [gx,gz] of [[-300,-215],[300,250]])
    ctx.solid(gx,GROUND-1,gz,1,1,1,{tag:'ground',grip:false,roof:false,camera:false,player:false})
}
