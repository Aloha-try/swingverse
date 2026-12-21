// Canyon Town: a town built down both walls of a deep canyon, with bridges,
// pipes and cables strung across the gap at every height. The canyon runs
// along z, from the headwall at NORTH, where the player arrives on the rim,
// to the mouth at SOUTH, which opens on a bay and the evening sun. Its floor
// is the game's street level, with a river down the middle.
//
// Everything here is plain numbers, with no drawing: the builders draw from
// it, and every solid of the map is listed here (solids), so the layout can
// be measured without a picture.

export const FLOOR = -19.2, WATER = -22.2, RIM = 480
export const NORTH = 650, SOUTH = -650, OUTER = 300
// The edges of play: [axis, limit, +1 for a lower bound or -1].
export const edges = [['x',-OUTER+12,1],['x',OUTER-12,-1],['z',SOUTH-170,1],['z',NORTH+48,-1]]

// A small seeded generator, so every build makes the same town.
export function dice(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t)

// The canyon's middle line, and half its width at the floor: three narrows
// and, between the first two, a wide chamber.
export const centre = z => 34*Math.sin(z/250)+14*Math.sin(z/93+1)
const widths = [[-650,96],[-560,84],[-470,60],[-350,92],[-220,88],[-90,62],[30,104],[150,124],[265,102],[380,60],[510,90],[650,80]]
export function half(z) {
  if (z <= widths[0][0]) return widths[0][1]
  for (let i = 1; i < widths.length; i++) {
    const [z1,w1] = widths[i], [z0,w0] = widths[i-1]
    if (z <= z1) return w0+(w1-w0)*ease((z-z0)/(z1-z0))
  }
  return widths.at(-1)[1]
}
// The river: its half width, and whether a place is water. Past the mouth
// the bay takes the whole width.
export const RIVER = 11, BAY = SOUTH-46
export const waterAt = (x,z) => z < BAY || z < NORTH-70 && Math.abs(x-centre(z)) < RIVER

// ---- The rock -------------------------------------------------------------
// Each wall is a row of columns, each column a stack of beds, every bed set
// a little back from the one under it. A bed is one box, from its face to
// far behind the wall.
export const beds = [FLOOR,34,92,150,212,274,336,398,444,RIM]
export const columns = (() => {
  const list = []
  for (const side of [-1,1]) {
    const random = dice(side < 0 ? 7001 : 7002)
    for (let z = SOUTH; z < NORTH-.01;) {
      const w = Math.min(NORTH-z,16+Math.round(random()*22))
      const mid = z+w/2, butt = random() < .16 ? -5-random()*4 : 0
      const faces = []
      let lean = 0
      for (let j = 0; j < beds.length-1; j++) {
        lean += .6+random()*2.6
        faces.push(centre(mid)*1+side*(half(mid)+lean+butt*(j < 6 ? 1 : .3)+(random()-.5)*5))
      }
      list.push({side,z0:z,z1:z+w,faces,tone:random()})
      z += w
    }
  }
  return list
})()
const bedOf = y => { let j = 0; while (j < beds.length-2 && y >= beds[j+1]) j++; return j }
const columnOf = (side,z) => columns.find(c => c.side === side && z >= c.z0 && z < c.z1) ??
  columns.find(c => c.side === side && (z < SOUTH ? c.z0 === SOUTH : c.z1 >= NORTH-.01))
// The x of a wall's face at a place and height.
export const faceAt = (side,z,y) => columnOf(side,z).faces[bedOf(y)]
// The deepest a wall's face lies over a length of it and a range of heights.
function deepest(side,z0,z1,y0,y1) {
  let x = -Infinity
  for (const c of columns) {
    if (c.side !== side || c.z1 <= z0 || c.z0 >= z1) continue
    for (let j = bedOf(y0); j <= bedOf(y1); j++) x = Math.max(x,side*c.faces[j])
  }
  return side*x
}

// ---- The town on the walls ------------------------------------------------
// Each wall is cut into lots along its length, and each lot is built up
// from the floor to the rim: a house, a gap of bare rock, another house.
// A building stands out from the rock over the gap, never so far that the
// way down the middle is closed.
const CHANNEL = 27
export const buildings = (() => {
  const list = []
  for (const side of [-1,1]) {
    const random = dice(side < 0 ? 9101 : 9102)
    for (let z = SOUTH+6; z < NORTH-34;) {
      const w = 17+Math.round(random()*20), mid = z+w/2
      const room = half(mid)-CHANNEL
      // One lot in four is left to the rock, but for a house at its foot.
      const bare = random() < .26
      let y = FLOOR, level = 0
      while (y < RIM-58) {
        const tall = level > 0 && random() < .13
        const h = Math.min(RIM-36-y,tall ? 74+random()*56 : level ? 15+random()*42 : 22+random()*62)
        if (h < 12) break
        const reach = Math.max(9,Math.min(room,tall ? 13+random()*9 : 10+random()*Math.min(34,room-6)))
        const d = tall ? Math.min(w,15+random()*5) : w-random()*3
        const zc = mid+(w-d)*(random()-.5)
        const front = centre(mid)+side*(half(mid)-reach)
        const back = deepest(side,zc-d/2,zc+d/2,y,y+h)+side*3
        // Skip a lot now and then, to let the rock show.
        if (random() > (bare ? .8 : .2) || !level)
          list.push({side,x:(front+back)/2,y:y+h/2,z:zc,w:Math.abs(back-front),h,d,front,back,
            style:Math.floor(random()*6),tall,ground:!level,seed:Math.floor(random()*1e6)})
        y += h+(tall ? 10 : 8)+random()*30
        level++
      }
      z += w+1+random()*7
    }
  }
  return list
})()

// ---- Towers in the chamber ------------------------------------------------
// Where the canyon is widest, towers stand free on the floor, in tiers that
// narrow as they rise.
export const spires = [
  {x:-14,z:158,r:17,top:412,seed:1},{x:46,z:88,r:13,top:306,seed:2},{x:36,z:226,r:12,top:248,seed:3},
  {x:-10,z:-300,r:12,top:268,seed:4},{x:14,z:545,r:10,top:214,seed:5}
].map(s => {
  const tiers = [], random = dice(4400+s.seed)
  let y = FLOOR, r = s.r
  while (y < s.top-1) {
    const h = Math.min(s.top-y,34+random()*38)
    tiers.push({y:y+h/2,h,r,yaw:random() < .5 ? 0 : Math.PI/4})
    y += h
    r = Math.max(5,r-1-random()*2.2)
  }
  return {...s,x:s.x+centre(s.z),tiers}
})

// ---- Across the gap -------------------------------------------------------
// Seven decks of crossings, one above another, with room between two decks
// to swing from the upper without meeting the lower. On each deck something
// crosses the gap every sixty metres or so, each deck's own places set off
// from the one below: road and rail bridges, footbridges, pipes, girders
// and bundles of cable. size: [across z, tall].
const sizes = {road:[9,1.6],rail:[6.4,1.4],foot:[2.6,.5],pipe:[2.6,2.6],girder:[1.4,2.2],cable:[.5,.5]}
export const DECKS = [52,120,188,256,324,392,458]
export const crossings = (() => {
  const list = [], random = dice(5150)
  const kinds = ['pipe','cable','foot','cable','girder','pipe','road','foot','cable','rail','foot','cable']
  DECKS.forEach((height,level) => {
    const pitch = 62
    for (let z = SOUTH+20+(level*23)%pitch; z < NORTH-56; z += pitch) {
      const at = z+(random()-.5)*20, y = height+(random()-.5)*12
      let kind = kinds[Math.floor(random()*kinds.length)]
      // Nothing crosses the first look down the canyon from the deck.
      if (level > 4 && at > NORTH-190) continue
      // The heavy bridges keep to the lower decks, and the rim to light ones.
      if (level > 4 && (kind === 'road' || kind === 'rail')) kind = level > 5 ? 'cable' : 'foot'
      const [w,h] = sizes[kind]
      const x0 = faceAt(-1,at,y)-3, x1 = faceAt(1,at,y)+3
      list.push({kind,z:at,y,x0,x1,w,h,seed:Math.floor(random()*1e6),
        piers:kind === 'road' && level < 3 && x1-x0 > 150 ? [.5] : []})
    }
  })
  return list
})()

// ---- Cable cars -----------------------------------------------------------
// Three lines: two across the canyon and one down its length. A car runs
// from one end of its line to the other and back, waiting at each.
export const lines = [
  {a:[faceAt(-1,300,372)-2,372,300],b:[faceAt(1,235,318)+2,318,235],period:44,phase:0},
  {a:[faceAt(1,-150,258)+2,258,-150],b:[faceAt(-1,-235,214)-2,214,-235],period:40,phase:11},
  {a:[centre(600)+22,452,612],b:[centre(-560)-8,150,-560],period:150,phase:40}
]
export const CAR = {w:3.4,h:3,d:5.4,drop:4.6}
const wrap = (t,period) => t-period*Math.floor(t/period)
// Where line i's car hangs at time t: its place, and the way it faces.
export function carAt(i,t) {
  const {a,b,period,phase} = lines[i], u = wrap(t+phase,period)/period
  const k = ease(u < .5 ? (u-.03)/.44 : (.97-u)/.44)
  return {x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k-CAR.drop,z:a[2]+(b[2]-a[2])*k,
    yaw:Math.atan2(b[0]-a[0],b[2]-a[2])}
}
// The solids that move, told to the game each tick in the same order.
// hold: a swing line may hang from one, and goes where it goes.
const STEP = 1/120
export function movers() {
  const list = lines.map(() => ({x:0,y:0,z:0,w:CAR.w,h:CAR.h,d:CAR.d,yaw:0,vx:0,vy:0,vz:0,omega:0,
    tag:'tram',grip:true,roof:true,hold:true}))
  return t => {
    lines.forEach((line,i) => {
      const s = list[i], now = carAt(i,t), soon = carAt(i,t+STEP)
      s.x = now.x; s.y = now.y; s.z = now.z; s.yaw = now.yaw
      s.vx = (soon.x-now.x)/STEP; s.vy = (soon.y-now.y)/STEP; s.vz = (soon.z-now.z)/STEP
    })
    return list
  }
}

// ---- Where the player arrives ---------------------------------------------
// A deck out over the gap from the headwall's rim, looking down the canyon.
export const deck = {x:centre(NORTH-12),y:RIM,z:NORTH-12,w:14,d:30,h:1.2}
export const summit = {position:[deck.x,deck.y+.02,deck.z-9.5], yaw:0, pitch:.34}

// ---- Every solid ----------------------------------------------------------
// [x, y, z, w, h, d, options]: as the stage's solid() takes them.
export const solids = (() => {
  const list = []
  const solid = (x,y,z,w,h,d,more) => list.push([x,y,z,w,h,d,more])
  for (const c of columns) c.faces.forEach((face,j) => {
    const out = c.side*OUTER
    solid((face+out)/2,(beds[j]+beds[j+1])/2,(c.z0+c.z1)/2,Math.abs(out-face),beds[j+1]-beds[j],c.z1-c.z0)
  })
  // The headwall, and the deck on its rim.
  solid(0,(FLOOR+RIM)/2,NORTH+30,2*OUTER,RIM-FLOOR,60)
  solid(deck.x,deck.y-deck.h/2,deck.z,deck.w,deck.h,deck.d)
  for (const b of buildings) solid(b.x,b.y,b.z,b.w,b.h,b.d)
  for (const s of spires) for (const t of s.tiers) solid(s.x,t.y,s.z,2*t.r,t.h,2*t.r,{yaw:t.yaw})
  for (const c of crossings) {
    const tag = c.kind === 'road' || c.kind === 'rail' || c.kind === 'foot' ? 'bridge' : 'mast'
    solid((c.x0+c.x1)/2,c.y-c.h/2,c.z,c.x1-c.x0,c.h,c.w,{tag})
    // A rail bridge is a box of trusses: its top chords take a line too.
    if (c.kind === 'rail') for (const s of [-1,1]) solid((c.x0+c.x1)/2,c.y+6.6,c.z+s*(c.w/2-.4),c.x1-c.x0,.8,.8,{tag:'mast',roof:false})
    for (const f of c.piers) {
      const x = c.x0+(c.x1-c.x0)*f
      if (waterAt(x,c.z)) continue
      solid(x,(FLOOR+c.y-c.h)/2,c.z,5,c.y-c.h-FLOOR,5,{tag:'mast'})
    }
  }
  // Each cable car's rope: level across, a slope down the length.
  for (const {a,b} of lines) {
    const run = Math.hypot(b[0]-a[0],b[2]-a[2]), yaw = Math.atan2(b[0]-a[0],b[2]-a[2])
    solid((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.4,.4,run,{yaw,slope:(b[1]-a[1])/run,tag:'mast',roof:false})
  }
  return list
})()
