// Canyon Town, a map being tried out (map.js, trials): a town built down
// both walls of a deep canyon at sunset, with bridges, pipes and cables
// across the gap at every height and cable cars that carry a swing line.
// It is built whole, on the main thread, from the same painted surfaces,
// sky and light as Sunset City, and has no course.
import {Group} from 'three'
import {horizon} from '../manhattan.js'
import {pack} from '../../render/pack.js'
import {palette} from '../../render/palette.js'
import {release} from '../../render/release.js'
import {BATCH,trickle} from '../../render/trickle.js'
import {byQuarter} from '../../render/fault.js'
import {perf} from '../../perf.js'
import {edges,waterAt,summit,movers,solids} from './plan.js'
import {walls,ground} from './rock.js'
import {water} from './water.js'
import {town} from './town.js'
import {spans} from './spans.js'
import {cars} from './cars.js'

// The city across the bay, in the evening haze.
const skyline=ctx=>horizon(ctx,false)

export async function canyon(ctx,progress){
  // A river on the floor and a bay past the mouth, lit and bounded as one
  // small place: so the flag is set, and is not `true`.
  ctx.crossing='canyon'
  ctx.waterAt=waterAt
  ctx.edges=edges
  ctx.summit=summit
  // Free roam only, and none of Sunset City's placed sounds.
  ctx.course=false
  ctx.placedSounds=false
  for(const [x,y,z,w,h,d,more] of solids)ctx.solid(x,y,z,w,h,d,more)
  const moving=movers()
  ctx.movers=t=>moving(t)
  const pigments=palette(ctx)
  const order=[skyline,walls,ground,water,town,spans,cars]
  ctx.readbacks=[]
  const sent=new WeakSet()
  let start=performance.now()
  for(let i=0;i<order.length;i++){
    const began=perf.now()
    await order[i](ctx)
    perf.span('build '+order[i].name,began)
    if(performance.now()-start>83||i===order.length-1){
      pack(ctx)
      pigments.add()
      ctx.prime?.()
      send(ctx,sent)
      if(progress)await progress((i+1)/order.length)
      start=performance.now()
    }
  }
  pigments.finish()
  for(const read of ctx.readbacks)read()
  ctx.readbacks=null
  release(ctx)
  if(ctx.portions){
    await ctx.step('sent 25')
    const was=ctx.phase?.('uploads')
    await trickle(ctx,BATCH,byQuarter(ctx.step))
    ctx.phase?.(was)
  }
  await ctx.step('baked')
  ctx.finish()
  freeze(ctx)
}

// Each step's meshes are final once packed: send their vertex buffers and
// drop the sources.
function send(ctx,sent){
  if(!ctx.send)return
  const fresh=new Group()
  for(const o of ctx.scene.children)if(!sent.has(o)){
    sent.add(o)
    fresh.children.push(o)
  }
  ctx.send(release(ctx,fresh,{textures:false}))
}

// What was built to stand still never moves: stop working out its place.
function freeze({scene}){
  scene.updateMatrixWorld(true)
  scene.matrixAutoUpdate=false
  scene.traverse(o=>{
    if(o.userData.dynamic!==false||!o.matrixAutoUpdate)return
    o.matrixAutoUpdate=false
  })
}
