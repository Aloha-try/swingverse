import * as THREE from 'three'
import {aerial} from '../../render/aerial.js'
import {ripples,quay,cutwater,strokes} from '../river/water.js'
import {WATER,QUAY,ships} from './plan.js'

// The river's painted water (river/water.js) with this bay's own shade: the
// quay wall's and each ship's, and none of the river's bridge or boats.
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
uniform sampler2D tide,harbor;
uniform vec4 hulls[HULLS];
${aerial}
${cutwater}
void main(){
  vec2 eye=cameraPosition.xz;
  float h=max(.1,cameraPosition.y-water.y);
  vec2 p=water.xz,ray=p-eye;
  ray.y=min(ray.y,-.1);
  float far=-p.y;
  float dist=length(ray),slope=h/dist;
  vec2 sight=ray/dist;
  ${strokes}
  float brush=mix(.26,1.,paint);
  float angle=dot(sight,normalize(vec2(-sun.z,sun.x)));
  float path=1.-smoothstep(.265,.88,slope);
  float glow=soft(angle*2.65)*(1.-night)*(.36+.64*path);
  float coast=smoothstep(325.,657.,far);
  float view=smoothstep(127.,288.,far);
  vec3 dusk=mix(vec3(.199,.243,.446),vec3(.516,.489,.662),view);
  vec3 blue=mix(vec3(.064,.103,.255),vec3(.212,.177,.31),view);
  vec3 c=mix(dusk,blue,night);
  c+=vec3(.416,.112,-.068)*glow*mix(.6,1.,view);
  c+=vec3(.163,.146,.122)*(1.-.49*night)*stroke*brush;
  c+=vec3(.106,.103,.115)*smoothstep(.32,.57,stroke+.41*mix(thin.x,comb.y,flight))*(1.-.55*night)*brush;
  // The far bank's lamps, drawn out toward the viewer.
  float k=(-647.-eye.y)/ray.y;
  float col=eye.x+ray.x*k+(4.+14.*(k-1.))*chop;
  vec4 lights=texture2D(harbor,vec2(.5+col/4096.,.5));
  c*=1.-(.16+.23*mix(lights.a,.32,smoothstep(1650.,2048.,abs(col))))*coast;
  c+=lights.rgb*(1.-smoothstep(1.,2.9,k))*(1.-smoothstep(14.,78.,h*(k-1.)))*
    (.25+.47*night)*max(.08,.82+1.85*stroke);
  // Shade under the quay wall and round each hull, broken by the chop.
  float wall=1.-smoothstep(1.,9.+5.*chop,far-${(-QUAY).toFixed(1)});
  float shade=.42*wall;
  for(int i=0;i<HULLS;i++){
    vec4 hull=hulls[i];
    vec2 d=max(abs(p-vec2(.5*(hull.x+hull.y),hull.z))-vec2(.5*(hull.y-hull.x),hull.w),0.);
    shade=max(shade,.5*(1.-smoothstep(.5,9.+6.*chop,length(d))));
    // The hull's own dark length, mirrored below its waterline.
    float under=(hull.z+hull.w-p.y)/max(1.,hull.w*.9);
    float along=stripe(p.x-.5*(hull.x+hull.y)+3.*chop,.5*(hull.y-hull.x)-4.,6.);
    shade=max(shade,.34*along*(1.-smoothstep(0.,1.6,under))*step(0.,under));
  }
  c=mix(c,vec3(.085,.075,.19),shade);
  float shine=(1.-night)*path*(1.-.79*coast)*(.33+.67*view)*(1.-shade);
  float flare=angle+.067*chop;
  c+=vec3(.37,.25,.031)*shine*soft(7.6*angle);
  c+=vec3(.46,.42,.18)*shine*soft(21.*flare)*smoothstep(-.13,.24,stroke-.1*b.y)*brush;
  c+=vec3(.81,.69,.48)*shine*soft(12.*flare)*smoothstep(.27,.51,stroke+.58*b.y)*brush;
  if(dist>585.){
    float haze=smoothstep(585.,2250.,dist);
    vec3 sky=air(c,water)+vec3(.121,.071,.014)*(1.-night);
    c=mix(c,sky,.87*haze);
  }
  gl_FragColor=vec4(max(c,vec3(.002)),1.);
}`

export function water(ctx){
  const {sun,night,paint,time}=ctx.u
  const hulls=ships.map(s=>new THREE.Vector4(s.x0,s.x1,s.z,s.beam/2))
  const material=new THREE.ShaderMaterial({
    vertexShader,fragmentShader,defines:{HULLS:hulls.length},
    uniforms:{sun,night,paint,time,hulls:{value:hulls},tide:{value:ripples()},harbor:{value:quay()}}
  })
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(6400,570),material)
  surface.name='Gantry Bay · water'
  surface.rotation.x=-Math.PI/2
  surface.position.set(0,WATER,QUAY-265)
  surface.userData.dynamic=false
  ctx.scene.add(surface)
}
