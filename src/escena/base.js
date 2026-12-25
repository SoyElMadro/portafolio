import * as THREE from 'three';
import { RoundedBoxGeometry as RBox } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment as Room } from 'three/addons/environments/RoomEnvironment.js';
import { $ } from '../comun.js';

// ─── Escena. Unidad: 1 = 10 cm ───
export const lienzo = $('#mundo'),
  chico = () => innerWidth <= 760;
export const ren = new THREE.WebGLRenderer({
  canvas: lienzo,
  antialias: true,
  powerPreference: 'high-performance'
});
ren.toneMapping = THREE.NeutralToneMapping;
ren.shadowMap.enabled = true;
ren.shadowMap.type = THREE.PCFShadowMap;
ren.info.autoReset = false;
export const sc = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(28, 1, 0.3, 400);
const pm = new THREE.PMREMGenerator(ren);
sc.environment = pm.fromScene(new Room(), 0.04).texture;
pm.dispose();
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (color, roughness = 0.5, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra
  });
export const M = {
  pared: mat('#bd2a1a', 0.95),
  mesa: mat('#cb3422', 0.42),
  rojo: mat('#cf3423', 0.36),
  hondo: mat('#9c2115', 0.5),
  tecla: mat('#e4513d', 0.5),
  hielo: mat('#8fd6fb', 0.35),
  blanco: mat('#f6efed', 0.4),
  acero: mat('#d9dfe2', 0.22, 1),
  negro: mat('#1c100e', 0.3),
  yerba: mat('#6d7a2e', 1),
  esmalte: mat('#8fd6fb', 0.3, 0, {
    side: THREE.DoubleSide
  })
};
// ola de pintura: cada material sabe su color viejo y lo cambia por el nuevo cuando la ola lo alcanza
export const ola = {
    uCentro: {
      value: V(-0.5, 0, 0.15)
    },
    uRadio: {
      value: 999
    }
  },
  pintados = [],
  reflejo = {
    uEsp: {
      value: null
    },
    uEspM: {
      value: new THREE.Matrix4()
    },
    uEspK: {
      value: 0
    }
  };
export const conOla = m => {
  m.userData.viejo = {
    value: new THREE.Color('#e8e4e0')
  };
  pintados.push(m);
  const mesa = m === M.mesa;
  m.customProgramCacheKey = () => 'ola' + mesa;
  m.onBeforeCompile = s => {
    Object.assign(
      s.uniforms,
      ola,
      {
        uViejo: m.userData.viejo
      },
      mesa ? reflejo : {}
    );
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
        #ifdef USE_INSTANCING
        vMundo=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
        vMundo=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif`
    );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMundo;uniform vec3 uCentro,uViejo;uniform float uRadio;float filoOla=0.;${mesa ? 'uniform sampler2D uEsp;uniform mat4 uEspM;uniform float uEspK;' : ''}
        float hO(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float nO(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hO(i),hO(i+vec3(1,0,0)),f.x),mix(hO(i+vec3(0,1,0)),hO(i+vec3(1,1,0)),f.x),f.y),mix(mix(hO(i+vec3(0,0,1)),hO(i+vec3(1,0,1)),f.x),mix(hO(i+vec3(0,1,1)),hO(i+vec3(1,1,1)),f.x),f.y),f.z);}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if(uRadio<900.){float bO=uRadio-distance(vMundo,uCentro)-nO(vMundo*.9)*2.4-nO(vMundo*3.1)*.7;float mO=smoothstep(0.,.05,bO);filoOla=mO*(1.-smoothstep(.1,1.6,bO));diffuseColor.rgb=mix(uViejo,diffuseColor.rgb*(1.+filoOla*.5),mO);}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.08,filoOla);'
      );
    if (mesa)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        if(uEspK>0.&&vMundo.y>-.03){vec4 e=uEspM*vec4(vMundo,1.);vec2 c=e.xy/e.w;vec3 rf=vec3(0.);
          for(int i=0;i<7;i++){float a=float(i)*2.4+hO(vMundo*90.)*6.28,q=sqrt((float(i)+.5)/7.)*.0085;rf+=min(texture2D(uEsp,c+vec2(cos(a),sin(a)*1.5)*q).rgb,vec3(1.5));}
          float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight=mix(outgoingLight,rf*.143,uEspK*(.16+.6*fr));}
        #include <opaque_fragment>`
      );
  };
  return m;
};
for (const k of ['pared', 'mesa', 'rojo', 'hondo', 'tecla', 'hielo', 'esmalte']) conOla(M[k]);
export const pon = (geo, m, x = 0, y = 0, z = 0, padre = sc, sombra = true) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = sombra;
  o.receiveShadow = true;
  padre.add(o);
  return o;
};
export const caja3 = (w, h, d, r, m, x, y, z, p) => pon(new RBox(w, h, d, 4, r), m, x, y, z, p);
export const cil = (a, b, h, m, x, y, z, p, n = 48) => pon(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, p);
export const tubo = (pts, r, m, p, n = 60) =>
  pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4), n, r, 12), m, 0, 0, 0, p);
