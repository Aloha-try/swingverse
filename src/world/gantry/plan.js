// Gantry Bay: a small container port, laid out by hand. The quay runs along
// x at z = QUAY with the water beyond it (toward the sun); the yard, the
// warehouses and the control tower stand behind. Everything here is plain
// numbers, with no drawing: the builders draw from it, and the game's
// solids that move (cranes) are told from it each tick.
//
// The cranes run on the game's clock alone, so the picture and the solids
// agree, and a line cast onto one goes where it goes (game/motion/strand.js).

export const GROUND = -19.2, WATER = -22.2, QUAY = -135
// The edges of play: [axis, limit, +1 for a lower bound or -1].
export const edges = [['x',-300,1],['x',300,-1],['z',-330,1],['z',250,-1]]
export const waterAt = (x,z) => z < QUAY
// Where the player arrives: the roof of the control tower, facing the water.
export const tower = {x:0, z:166, shaft:9, cab:15, floor:38, roof:44.5}
export const summit = {position:[tower.x,tower.roof+.02,tower.z-5.5], yaw:0, pitch:.3}

// A small seeded generator, so every build stacks the same boxes.
export function dice(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A container, and the pitch of a stack of them: along it, across it, up.
export const BOX = {l:12.2, w:2.44, h:2.6}
export const BAY = 12.6, ROW = 2.6, TIER = 2.6

const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t)
const span = (t,a,b) => ease((t-a)/(b-a))
const wrap = (t,period) => t-period*Math.floor(t/period)

// ---- Ship-to-shore cranes -------------------------------------------------
// Each stands on the quay across the rails, its girder out over the ship.
// The trolley runs under the girder with a box hung from it: up from the
// ship, in to the quay, down, and back empty.
export const sts = {
  xs:[-170,-60,100], period:26,
  legs:{half:13, water:-128, land:-98, size:2.4},
  girder:{y:34, h:3, w:8, from:-206, to:-72},
  apex:60, house:{z:-90, w:9, h:5, d:15},
  trolley:{w:7, h:2.4, d:6, y:32.5},
  ship:-158, shore:-113, high:27, quay:GROUND+4.7, deck:-.8
}
// Where crane i's trolley and its load are at time t: the trolley's z, the
// top of the spreader, and whether a box hangs under it.
export function stsAt(i,t) {
  const c = sts, u = wrap(t+i*8.7,c.period)
  const z = c.ship+(c.shore-c.ship)*(span(u,3,8)-span(u,16,21))
  const y = u < 8 ? c.deck+(c.high-c.deck)*span(u,0,3) :
    u < 16 ? c.high+(c.quay-c.high)*(span(u,8,11)-span(u,13,16)) : c.high+(c.deck-c.high)*span(u,21,24)
  return {z, y, loaded:u < 12 || u >= 25}
}

// ---- Yard gantries --------------------------------------------------------
// A portal on rails over one row of stacks, rolling the length of it and
// back, with a trolley crossing its girder.
export const rmg = {
  list:[{z:-30, from:-235, to:-113, phase:0}, {z:34, from:99, to:221, phase:13}],
  period:30, half:16, length:13, leg:1.5,
  girder:{y:10, h:2.6, w:5.2, d:36},
  trolley:{w:5, h:2, d:4.4}, spreader:{y:1.2}
}
export function rmgAt(i,t) {
  const g = rmg.list[i], u = wrap(t+g.phase,rmg.period)
  const x = g.from+(g.to-g.from)*(span(u,1,12)-span(u,16,27))
  const across = 10*Math.sin((t+g.phase)*2*Math.PI/11)
  return {x, z:g.z+across}
}

// ---- Hammerhead cranes ----------------------------------------------------
// A mast at each end of the quay with a level jib that sweeps from over the
// water round to over the yard and back, a hook block hung from a trolley
// that runs out and in along it.
export const hammer = {
  list:[{x:-268, z:-112, facing:Math.PI/2, phase:0}, {x:268, z:-112, facing:-Math.PI/2, phase:9}],
  period:28, sweep:1.45,
  mast:{w:5, top:28},
  jib:{y:31.2, h:2.6, w:2.6, from:4, to:57},
  tail:{from:-21, to:-3},
  hook:{drop:15, size:1.8, h:2.4, near:24, far:50, period:17}
}
export function hammerAt(i,t) {
  const h = hammer.list[i], w = 2*Math.PI/hammer.period
  const yaw = h.facing+hammer.sweep*Math.sin((t+h.phase)*w)
  const {near,far,period} = hammer.hook
  const reach = (near+far)/2+(far-near)/2*Math.sin((t+h.phase)*2*Math.PI/period)
  return {yaw, omega:hammer.sweep*w*Math.cos((t+h.phase)*w), reach}
}

// ---- The solids that move -------------------------------------------------
// Told to the game each tick, always in the same order, so each keeps its
// place (game/motion/geometry.js). hold: a swing line may hang from it.
const STEP = 1/120
export function movers() {
  const list = []
  const solid = (w,h,d,more={}) => {
    const s = {x:0,y:0,z:0,w,h,d,yaw:0,vx:0,vy:0,vz:0,omega:0,tag:'crane',grip:true,roof:true,hold:true,...more}
    list.push(s)
    return s
  }
  const rate = (now,soon) => (soon-now)/STEP
  const cranes = sts.xs.map(() => ({trolley:solid(sts.trolley.w,sts.trolley.h,sts.trolley.d),load:solid(BOX.l+.3,.7,BOX.w+.3)}))
  const {girder,trolley,leg,half,length} = rmg
  const portals = rmg.list.map(() => ({
    girder:solid(girder.w,girder.h,girder.d),
    legs:[0,1,2,3].map(() => solid(leg,girder.y-GROUND,leg,{roof:false})),
    trolley:solid(trolley.w,trolley.h,trolley.d),
    spreader:solid(BOX.l+.3,.7,BOX.w+.3)
  }))
  const {jib,tail,hook} = hammer
  const arms = hammer.list.map(() => ({
    jib:solid(jib.w,jib.h,jib.to-jib.from),
    tail:solid(jib.w+1.6,jib.h,tail.to-tail.from),
    hook:solid(hook.size,hook.h,hook.size)
  }))
  function place(s,x,y,z,x1,y1,z1) {
    s.x = x; s.y = y; s.z = z
    s.vx = rate(x,x1); s.vy = rate(y,y1); s.vz = rate(z,z1)
  }
  return t => {
    sts.xs.forEach((x,i) => {
      const a = stsAt(i,t), b = stsAt(i,t+STEP), {trolley,load} = cranes[i]
      place(trolley,x,sts.trolley.y,a.z,x,sts.trolley.y,b.z)
      // The spreader alone, or the spreader with its box under it.
      const h = a.loaded ? BOX.h+.75 : .7
      load.h = h
      place(load,x,a.y-h/2,a.z,x,b.y-h/2,b.z)
    })
    rmg.list.forEach((g,i) => {
      const a = rmgAt(i,t), b = rmgAt(i,t+STEP), p = portals[i]
      place(p.girder,a.x,girder.y+girder.h/2,g.z,b.x,girder.y+girder.h/2,g.z)
      p.legs.forEach((s,k) => {
        const dx = (k & 1 ? 1 : -1)*(length/2-leg/2), z = g.z+(k & 2 ? 1 : -1)*half
        place(s,a.x+dx,(girder.y+GROUND)/2,z,b.x+dx,(girder.y+GROUND)/2,z)
      })
      const top = girder.y+girder.h+trolley.h/2
      place(p.trolley,a.x,top,a.z,b.x,top,b.z)
      place(p.spreader,a.x,rmg.spreader.y,a.z,b.x,rmg.spreader.y,b.z)
    })
    hammer.list.forEach((h,i) => {
      const a = hammerAt(i,t), b = hammerAt(i,t+STEP), arm = arms[i]
      // A box's length lies along its own z, which a yaw turns toward x.
      const at = (pose,r) => [h.x+Math.sin(pose.yaw)*r,h.z+Math.cos(pose.yaw)*r]
      for (const [s,r] of [[arm.jib,(jib.from+jib.to)/2],[arm.tail,(tail.from+tail.to)/2]]) {
        const [x,z] = at(a,r), [x1,z1] = at(b,r)
        place(s,x,jib.y,z,x1,jib.y,z1)
        s.yaw = a.yaw
        s.omega = a.omega
      }
      const [x,z] = at(a,a.reach), [x1,z1] = at(b,b.reach), y = jib.y-jib.h/2-hook.drop
      place(arm.hook,x,y,z,x1,y,z1)
    })
    return list
  }
}

// ---- Stacks ---------------------------------------------------------------
// The yard: rows of stacks along x, each six boxes deep, in three lengths
// with a road between them. The two rows at the back are the empties,
// stacked high. A stack's height is told for each bay and row.
const rows = [-62,-30,2,34,70,98]
const lengths = [-244,-76,90]
export const yard = (() => {
  const random = dice(41077), blocks = []
  rows.forEach((z,r) => lengths.forEach((x,k) => {
    const empties = r > 3, most = empties ? 9 : 5
    // Under a yard gantry a row is kept low and full.
    const under = rmg.list.some(g => g.z === z && x+BAY*5 > g.from && x+BAY*5 < g.to)
    const heights = []
    let level = 2+Math.floor(random()*(most-1))
    for (let bay = 0; bay < 11; bay++) {
      // A slow walk up and down the block, with a gap now and then.
      level = Math.max(1,Math.min(most,level+Math.round((random()-.5)*(empties ? 5 : 3))))
      const gap = !under && random() < .1
      for (let row = 0; row < 6; row++) {
        const edge = row === 0 || row === 5
        const h = gap ? 0 : Math.max(under ? 1 : 0,Math.min(under ? 4 : most,level-(edge && random() < .45 ? 1 : 0)-(random() < .12 ? 1 : 0)))
        heights.push(h)
      }
    }
    blocks.push({x:x+BOX.l/2, z:z-ROW*2.5, bays:11, rows:6, heights, base:GROUND, tone:r*3+k})
  }))
  return blocks
})()

// The ships alongside: bow, stern, where the bridge and the funnel stand,
// and the boxes on deck. `dir` is +1 for a bow to the east.
export const ships = [
  {name:'north star', x0:-252, x1:-22, z:-157, beam:34, deck:-7, dir:-1,
    bridge:{x:-115, w:13, top:25}, funnel:{x:-36, w:9, top:14}, hull:0x1d2b45, boot:0x9c3a2c, stack:0xd9772b,
    holds:[[-232,-126],[-102,-46]], keep:[-170,-60], seed:9001},
  {name:'calypso', x0:42, x1:232, z:-155, beam:30, deck:-8, dir:1,
    bridge:{x:60, w:12, top:21}, funnel:{x:60, w:7, top:27}, hull:0x5b2a2e, boot:0x24303f, stack:0x2f8f8a,
    holds:[[72,212]], keep:[100], seed:9002}
]
// The stacks on a ship's deck, in the yard's own shape. Under a crane the
// bays are left low, for its box to come down onto.
export function deckStacks(ship) {
  const random = dice(ship.seed), blocks = []
  const across = Math.floor((ship.beam-3)/ROW)
  for (const [from,to] of ship.holds) {
    const bays = Math.floor((to-from)/BAY), heights = []
    let level = 3
    for (let bay = 0; bay < bays; bay++) {
      const x = from+BOX.l/2+bay*BAY
      const worked = ship.keep.some(k => Math.abs(k-x) < BAY*.75)
      level = Math.max(2,Math.min(6,level+Math.round((random()-.5)*3)))
      for (let row = 0; row < across; row++) {
        const edge = row === 0 || row === across-1
        heights.push(worked ? 1 : Math.max(1,level-(edge && random() < .5 ? 1 : 0)-(random() < .1 ? 1 : 0)))
      }
    }
    blocks.push({x:from+BOX.l/2, z:ship.z-ROW*(across-1)/2, bays, rows:across, heights, base:ship.deck, tone:ship.seed})
  }
  return blocks
}

// One solid for each run of stacks of the same height along a bay.
export function stackSolids(block,solid) {
  const {x,z,bays,rows,heights,base} = block
  for (let bay = 0; bay < bays; bay++) {
    for (let row = 0; row < rows;) {
      const h = heights[bay*rows+row]
      let end = row+1
      while (end < rows && heights[bay*rows+end] === h) end++
      if (h) solid(x+bay*BAY,base+h*TIER/2,z+(row+end-1)/2*ROW,BOX.l,h*TIER,(end-row)*ROW-(ROW-BOX.w))
      row = end
    }
  }
}

// The tall lamps: a mast with a ring of floodlights, where the roads cross
// and along the quay.
export const lamps = [
  [-100,-46],[-100,18],[-100,84],[86,-46],[86,18],[86,84],
  [-115,-88],[20,-88],[165,-88],[-200,122],[-45,122],[150,122]
].map(([x,z]) => ({x,z,top:GROUND+42}))
