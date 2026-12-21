import * as THREE from 'three'
import {aerial} from '../../render/aerial.js'
import {WATER,NORTH,BAY,RIVER,centre} from './plan.js'

// The river on the canyon's floor and the bay it runs out to: dark, moving
// water that takes the evening where it is open to the sky.
const vertexShader=/*glsl*/`
varying vec3 water;
void main(){
  water=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(water,1.);
}`
const fragmentShader=/*glsl*/`
varying vec3 water;
uniform vec3 sun;
uniform float time,night,paint;
${aerial}
float ridge(vec2 p){
  return sin(p.x*.9+sin(p.y*.31+time*.7)*1.7)*sin(p.y*.23-time*1.3+sin(p.x*.4)*1.3);
}
void main(){
  vec3 ray=water-cameraPosition;
  float dist=length(ray);
  vec2 sight=normalize(ray.xz+vec2(.0001));
  float open=smoothstep(${(BAY+60).toFixed(1)},${(BAY-80).toFixed(1)},water.z);
  float chop=ridge(water.xz)*.5+.5*ridge(water.xz*2.7+7.);
  float stroke=smoothstep(.25,.8,chop);
  vec3 deep=mix(vec3(.05,.13,.24),vec3(.20,.25,.45),open);
  vec3 c=mix(deep,vec3(.03,.06,.16),night);
  // The current's pale threads, and the last of the sun on the bay.
  c+=vec3(.10,.19,.22)*stroke*(1.-.5*night)*mix(.3,1.,paint);
  float toward=max(0.,dot(sight,normalize(sun.xz)));
  float path=pow(toward,24.)*(1.-night);
  c+=vec3(.95,.48,.16)*path*(.35+.65*stroke)*mix(.25,1.,open);
  c+=vec3(.42,.22,.16)*pow(toward,3.)*(1.-night)*open*.45;
  vec3 hazed=air(c,water);
  gl_FragColor=vec4(max(mix(c,hazed,smoothstep(120.,900.,dist)),vec3(.002)),1.);
}`

export function water(ctx){
  const {sun,night,paint,time}=ctx.u
  const material=new THREE.ShaderMaterial({name:'Canyon Town · water',vertexShader,fragmentShader,
    uniforms:{...ctx.u,sun,night,paint,time}})
  // The river: a ribbon down the middle line. The bay: one sheet to the horizon.
  const points=[],index=[]
  const STEP=20
  for(let z=BAY-STEP,n=0;z<=NORTH-70+STEP;z+=STEP,n++){
    const c=centre(z)
    points.push(c-RIVER-1,WATER,z,c+RIVER+1,WATER,z)
    if(n)index.push(2*n-2,2*n,2*n-1,2*n,2*n+1,2*n-1)
  }
  const n=points.length/3
  points.push(-7000,WATER,BAY,7000,WATER,BAY,7000,WATER,BAY-7600,-7000,WATER,BAY-7600)
  index.push(n,n+2,n+1,n,n+3,n+2)
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  geometry.setIndex(index)
  const surface=new THREE.Mesh(geometry,material)
  surface.name='Canyon Town · river and bay'
  surface.userData.dynamic=false
  surface.frustumCulled=false
  ctx.scene.add(surface)
}
