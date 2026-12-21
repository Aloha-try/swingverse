// A swing line on something that moves: only a mover told with hold takes
// one, and the grip then goes where the mover goes. And the map that has
// such movers, which only its own address opens.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createMotor} from '../src/game/motor.js'

const beat = 1/60
const ground = {tag:'building',x:0,y:-1,z:0,w:900,h:2,d:900}
// A beam overhead, travelling along x.
const beam = (t,hold) => ({tag:'crane',grip:true,hold,x:-20+12*t,y:42,z:-24,w:30,h:3,d:6,vx:12,vy:0,vz:0})

function hang(hold,seconds=3) {
  const motor = createMotor({shapes:[ground],movers:t=>[beam(t,hold)]})
  motor.reset([0,14,0],0,0)
  const a = motor.action, held = []
  let t = 0
  for (let i = 0; i < Math.round(seconds/beat); i++) {
    t += beat
    motor.step(t,beat,{x:0,y:1,grip:true},0,0)
    if (a.anchor) held.push({t,x:a.anchor.x,y:a.anchor.y,px:motor.position.x,vx:motor.velocity.x})
  }
  return held
}

test('a mover told with hold takes a line, and carries the grip with it',()=>{
  const held = hang(true)
  assert(held.length > 30,'No line was held on the beam')
  const first = held[0], last = held.at(-1)
  // The grip keeps its place on the beam: it travels at the beam's speed.
  assert(Math.abs((last.x-first.x)-12*(last.t-first.t)) < .01,'The grip did not go with the beam')
  assert.equal(last.y,first.y)
  // And the body is drawn after it.
  assert(held.some(k=>k.vx > 8),'The beam gave the swing no speed')
})

test('a mover without hold takes no line, as before',()=>{
  assert.equal(hang(false).length,0)
  assert.equal(hang(undefined).length,0)
})

const stored = new Map()
globalThis.localStorage = {getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,String(v))}
const map = await import('../src/map.js')

test('a map being tried out: only its address opens it, and it is never the last city',()=>{
  stored.clear()
  assert.deepEqual(map.trials.map(c=>c.name),['gantry','canyon'])
  assert.equal(map.chosenMap('?map=gantry'),'gantry')
  assert.equal(map.chosenMap('?map=gantry','#room=sunset-2'),'gantry')
  assert.equal(map.chosenMap(''),'manhattan')
  map.remember('gantry')
  assert.equal(stored.has('swing-map'),false)
  stored.set('swing-map','gantry')
  assert.equal(map.chosenMap(''),'manhattan')
  assert.equal(map.cityName('gantry'),'Gantry Bay')
  assert.equal(map.cities.some(c=>c.name === 'gantry'),false)
  assert.equal(map.trialAddress('gantry','https://example.com/?ref=1#c=1m.x'),'https://example.com/?ref=1&map=gantry')
  // Back to a city: the address loses the map.
  assert.equal(map.cityAddress('sunset','https://example.com/?map=gantry'),'https://example.com/')
})

test('the port\'s movers: the same solids in the same order every tick, each one a grip',async()=>{
  const plan = await import('../src/world/gantry/plan.js')
  const at = plan.movers(), first = at(0).map(s=>({...s}))
  for (const t of [0,3.7,12,25.9,200]) {
    const list = at(t)
    assert.equal(list.length,first.length)
    for (const s of list) {
      assert.equal(s.hold,true)
      for (const k of ['x','y','z','vx','vy','vz','w','h','d']) assert(Number.isFinite(s[k]),k)
      assert(Math.hypot(s.vx,s.vy,s.vz) < 25,'A crane part moves too fast to swing from')
    }
  }
  // The cranes keep the game's clock: the same time, the same place.
  assert.deepEqual(at(0).map(s=>[s.x,s.y,s.z]),first.map(s=>[s.x,s.y,s.z]))
})
