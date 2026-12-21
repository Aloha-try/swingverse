// Canyon Town (src/world/canyon): the map only its own address opens, and
// its layout as numbers. The town is made for swinging, so what is measured
// is what the swing needs: a line to take from anywhere in the gap, a way
// down the middle that nothing closes, and decks of crossings far enough
// apart to swing between.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {geometry} from '../src/game/motion/geometry.js'
import {hooks} from '../src/game/motion/hooks.js'

const stored = new Map()
globalThis.localStorage = {getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,String(v))}
const map = await import('../src/map.js')
const plan = await import('../src/world/canyon/plan.js')
const {FLOOR,RIM,NORTH,SOUTH,centre,half,solids} = plan

test('only its address opens it, and it is never the last city',()=>{
  stored.clear()
  assert.equal(map.chosenMap('?map=canyon'),'canyon')
  assert.equal(map.chosenMap('?map=canyon','#room=sunset-2'),'canyon')
  map.remember('canyon')
  assert.equal(stored.has('swing-map'),false)
  stored.set('swing-map','canyon')
  assert.equal(map.chosenMap(''),'manhattan')
  assert.equal(map.cityName('canyon'),'Canyon Town')
  assert.equal(map.cities.some(c=>c.name === 'canyon'),false)
})

// The stage's own defaults for a solid (render/index.js).
const shapes = solids.map(([x,y,z,w,h,d,more]) =>
  ({x,y,z,w,h,d,yaw:0,r:0,slope:0,tag:'building',grip:true,roof:true,camera:true,player:true,...more}))

test('the canyon is as deep, as long and as wide as it is said to be',()=>{
  assert.equal(RIM-FLOOR,499.2)
  assert.equal(NORTH-SOUTH,1300)
  const wide = [], step = 10
  for (let z = SOUTH; z <= NORTH; z += step) wide.push(2*half(z))
  assert(Math.min(...wide) >= 120 && Math.max(...wide) <= 250,`${Math.min(...wide)} to ${Math.max(...wide)} m wide`)
  for (const s of shapes) for (const v of Object.values(s)) if (typeof v === 'number') assert(Number.isFinite(v))
})

test('there is a line to take from nearly anywhere in the gap',()=>{
  const geo = geometry({shapes},new Vector3(0,RIM,NORTH))
  const {pick} = hooks(geo)
  const inside = (x,y,z) => geo.query(x-.5,z-.5,x+.5,z+.5,[],y-.5,y+2).some(s=>geo.overlap(s,x,z,.5))
  let total = 0, down = 0, up = 0
  // Every 60 m of its length and of its height above the lowest 50 m, at
  // five places across: flying down the canyon, and back up it.
  for (let z = SOUTH+40; z <= NORTH-40; z += 60) for (let y = FLOOR+50; y <= RIM-15; y += 60) for (const f of [-.7,-.35,0,.35,.7]) {
    const x = centre(z)+f*half(z)
    if (inside(x,y,z)) continue
    const from = new Vector3(x,y,z)
    const line = dz => !!pick(from,new Vector3(0,0,dz),new Vector3(0,-8,30*dz),null,1,false,y-FLOOR)
    total++
    if (line(-1)) down++
    if (line(1)) up++
  }
  assert(total > 500,`Only ${total} places in the gap`)
  assert(down >= .9*total && up >= .9*total,`A line from ${down} and ${up} of ${total} places`)
})

test('nothing on the walls closes the way down the middle',()=>{
  for (const b of plan.buildings) {
    const open = Math.abs(b.front-centre(b.z))
    assert(open >= 25,`A house ${open.toFixed(1)} m from the middle at z ${b.z.toFixed(0)}`)
  }
})

test('the decks of crossings are far enough apart to swing between',()=>{
  const {DECKS,crossings} = plan
  for (let i = 1; i < DECKS.length; i++) assert(DECKS[i]-DECKS[i-1] >= 60)
  for (const c of crossings) {
    assert(c.x1-c.x0 >= 120,'A crossing does not reach both walls')
    assert(DECKS.some(y=>Math.abs(c.y-y) <= 6),`A crossing between two decks at ${c.y.toFixed(0)} m`)
  }
  // From the deck on the rim, the first look down the canyon is clear.
  assert(!crossings.some(c=>c.y > 360 && c.z > NORTH-180))
})

test('the player arrives on the deck, at the rim',()=>{
  const [x,y,z] = plan.summit.position, {deck} = plan
  assert(Math.abs(x-deck.x) < deck.w/2 && Math.abs(z-deck.z) < deck.d/2)
  assert(Math.abs(y-RIM) < .1)
  assert(!plan.waterAt(x,z))
})

test('the cable cars: the same solids in the same order every tick, each one a grip on its line',()=>{
  const at = plan.movers(), count = at(0).length
  assert.equal(count,plan.lines.length)
  for (const t of [0,3.7,12,25.9,77,200]) {
    const list = at(t)
    assert.equal(list.length,count)
    list.forEach((s,i)=>{
      assert.equal(s.hold,true)
      assert.equal(s.grip,true)
      const {a,b} = plan.lines[i]
      // Under its rope, between the rope's two ends.
      for (const k of [0,2]) assert(s[k ? 'z' : 'x'] >= Math.min(a[k],b[k])-.01 && s[k ? 'z' : 'x'] <= Math.max(a[k],b[k])+.01)
      assert(s.y < Math.max(a[1],b[1]) && Math.hypot(s.vx,s.vy,s.vz) < 30)
    })
  }
})
