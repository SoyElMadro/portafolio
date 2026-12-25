import { app } from '../app.js';
import { $, lim, quieto, suave } from '../comun.js';
import { aHex, deHex, deHsl } from '../color.js';
import { suena } from './sonido.js';
import { logro } from './avisos.js';
import { ponerColor } from './pintura.js';

// ── Mezclador: tres gotas RGB que se funden con la del centro. La distancia de cada una es su canal.
const MIN = 0.66,
  MAX = 2.75,
  CASA = [150, 32, 270].map(a => (a * Math.PI) / 180),
  caja0 = $('#elegir'),
  liq = $('#liquido');
const gotas = CASA.map((a, i) => ({
  i,
  a,
  x: Math.cos(a) * 5,
  y: Math.sin(a) * 5,
  vx: 0,
  vy: 0,
  d: MAX,
  toma: false,
  el: $('#g-' + i)
}));
const canalA = v => MAX - ((MAX - MIN) * v) / 255,
  aCanal = d => Math.round(255 * lim((MAX - d) / (MAX - MIN)));
let cx = 0;
let cy = 0;
let uR = 100;
let agita = 0;
let vAgita = 0;
let fin = -1;
let alTerminar = null;
export let vivoLiq = false;
let mx = 0;
let my = 0;
const acomodar = () => {
  const w = innerWidth,
    h = innerHeight,
    m = w <= 760;
  cx = m ? w / 2 : Math.max(w * 0.67, 560);
  cy = m ? h * 0.475 : h * 0.5;
  uR = m ? Math.min(w * 0.145, h * 0.083) : Math.min(h * 0.15, (w - cx) / 3.3);
};
const desdeBase = () =>
  gotas.forEach(g => {
    g.d = canalA(app.base[g.i]);
  });
let GL; // se prepara la primera vez que se abre el mezclador
const prepararGL = () => {
  const gl = liq.getContext('webgl', {
    antialias: false,
    powerPreference: 'high-performance'
  });
  if (!gl) {
    caja0.classList.add('singl');
    return null;
  }
  const fs = `precision highp float;
uniform vec2 uC,uV;uniform float uR,uT,uRad,uAg,uPlano;uniform vec3 uCol,uCen[3];uniform vec2 uM;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 chi(int i){float f=float(i);float a=uT*(.35+f*.07)+f*2.4;return vec3(cos(a)*(1.5+.35*sin(uT*.5+f)),sin(a*1.1)*(1.35+.3*cos(uT*.4+f*2.)),sin(a*.7+f)*.9);}
float map(vec3 p){
  vec3 pw=p/max(uRad,1.);float w=sin(3.1*pw.x+uT*1.3)*sin(2.7*pw.y-uT*1.1)*sin(3.3*pw.z+uT)*(.05+uAg*.16);
  float d=length(p*vec3(1.+uAg*.12*sin(uT*17.),1.-uAg*.12*sin(uT*17.),1.))-uRad+w*uRad;
  if(uRad<3.){for(int i=0;i<3;i++)d=smin(d,length(p-uCen[i])-.44-w*.6,.95);
  for(int i=0;i<5;i++)d=smin(d,length(p-chi(i))-.1-.05*sin(float(i)*3.),.5);}
  return d;}
vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 luz(vec3 r){
  float cenit=smoothstep(.55,.62,r.y)*smoothstep(.62,.5,abs(r.x+.1))*smoothstep(-.7,.0,r.z);
  float tira=smoothstep(.72,.78,-r.x)*smoothstep(.6,.45,abs(r.y-.05));
  float borde=smoothstep(.86,.93,r.x)*smoothstep(.5,.3,abs(r.y+.1));
  return vec3(cenit*2.6+tira*1.5+borde*.9)+(uCol*1.6+.04)*smoothstep(-.7,1.,r.y);}
void main(){
  vec2 q=(gl_FragCoord.xy-uC)/uR,s=(gl_FragCoord.xy-.5*uV)/uV.y;
  // fondo: seda líquida del color elegido
  vec2 f=s*2.1+uM*.12;float t=uT*.07;vec2 w=vec2(ns(f*1.3+t),ns(f*1.3-t+7.));w=vec2(ns(f+w*2.2+t),ns(f+w*2.6+3.));
  float v=ns(f*.9+w*3.);float pl=abs(sin((v*1.4+w.x)*7.));pl=pow(1.-pl,3.);
  vec3 bg=uCol*(.12+1.25*v*v)+(uCol*.9+.012)*pl*.45+vec3(.004);bg*=mix(1.15,.45,smoothstep(.2,1.1,length(s-(uC-.5*uV)/uV.y)));
  float lb=dot(bg,vec3(.2126,.7152,.0722));bg*=min(1.,.18/max(lb,.001));
  vec3 col=bg;
  float z=max(uRad,1.6)+1.2;vec3 p=vec3(q,z);float d,mn=9.;bool si=false;
  if(length(q)<max(uRad,1.)*1.2+3.4)for(int i=0;i<44;i++){d=map(p);mn=min(mn,d);if(d<.004*max(1.,uRad*.3)){si=true;break;}p.z-=d*.92;if(p.z<-z)break;}
  col*=mix(.45,1.,smoothstep(0.,.75,mn));
  if(si){
    vec3 n=nor(p),r=reflect(vec3(0,0,-1),n);
    vec3 pr[3];pr[0]=vec3(.95,.015,.02);pr[1]=vec3(.02,.72,.06);pr[2]=vec3(.02,.06,1.);
    float wc=exp(-3.2*max(length(p)-uRad,0.)),sw=wc;vec3 c=uCol*wc;
    if(uRad<3.)for(int i=0;i<3;i++){float k=1.5*exp(-5.5*max(length(p-uCen[i])-.44,0.))*smoothstep(.55,1.5,length(uCen[i])+.35);c+=pr[i]*k;sw+=k;}
    c/=max(sw,.001);
    float fr=pow(1.-max(n.z,0.),3.),dif=.5+.5*n.y;
    vec3 iri=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+n.y*.5+fr*.8+uT*.04));
    vec3 fondoP=col;col=c*(.42+1.15*dif*dif)+c*pow(1.-max(n.z,0.),2.)*1.1;
    col+=luz(r)*(.09+.75*fr)+iri*fr*.22;
    col+=pow(max(dot(r,normalize(vec3(-.5,.75,.6))),0.),90.)*1.6;col=mix(fondoP,col,smoothstep(.02,.2,n.z));
  }
  col=mix(col/(1.+max(col-.8,0.)),uCol,uPlano);
  gl_FragColor=vec4(pow(col,vec3(1./2.2))+(h21(gl_FragCoord.xy)-.5)/200.*(1.-uPlano),1.);}`;
  const pr = gl.createProgram();
  for (const [t, src] of [
    [gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],
    [gl.FRAGMENT_SHADER, fs]
  ]) {
    const o = gl.createShader(t);
    gl.shaderSource(o, src);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(o));
      caja0.classList.add('singl');
      return null;
    }
    gl.attachShader(pr, o);
  }
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n),
    U = Object.fromEntries(['uC', 'uV', 'uR', 'uT', 'uRad', 'uAg', 'uPlano', 'uCol', 'uCen', 'uM'].map(n => [n, u(n)]));
  return {
    gl,
    U
  };
};
const lineal = v => (v /= 255) ** 2.2;
const topeLiq = () => Math.min(devicePixelRatio, 1.5, Math.sqrt(1.1e6 / (innerWidth * innerHeight)));
let escala = topeLiq(),
  lentos = 0;
const verCol = app.base.map(lineal);
let tLiq = 0;
function dibujarLiquido(rad, plano) {
  if (!GL) return;
  const { gl, U } = GL,
    w = Math.round(innerWidth * escala),
    h = Math.round(innerHeight * escala);
  if (liq.width !== w || liq.height !== h) {
    liq.width = w;
    liq.height = h;
    gl.viewport(0, 0, w, h);
  }
  gl.uniform2f(U.uC, cx * escala, h - cy * escala);
  gl.uniform2f(U.uV, w, h);
  gl.uniform1f(U.uR, uR * escala);
  gl.uniform1f(U.uT, tLiq);
  gl.uniform1f(U.uRad, rad);
  gl.uniform1f(U.uAg, Math.abs(agita));
  gl.uniform1f(U.uPlano, plano);
  gl.uniform3fv(U.uCol, plano > 0.5 ? app.base.map(lineal) : verCol);
  gl.uniform3fv(
    U.uCen,
    gotas.flatMap(g => [g.x, g.y, 0])
  );
  gl.uniform2f(U.uM, mx, my);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
app.antesLiq = 0;
export function cuadroLiquido(t) {
  if (!vivoLiq || app.simple()) return;
  const real = (t - app.antesLiq) / 1000 || 0.016,
    dt = Math.min(0.034, real);
  app.antesLiq = t;
  tLiq += quieto ? 0 : dt;
  if (real > 0.03 && fin < 0) {
    if (++lentos > 12 && escala > 0.42) {
      escala *= 0.82;
      lentos = 0;
    }
  } else lentos = Math.max(0, lentos - 1);
  if (fin >= 0) fin += Math.min(0.1, real);
  for (const g of gotas) {
    if (!g.toma) {
      // resorte hacia su lugar, con un poco de flote
      const a = CASA[g.i] + (quieto ? 0 : Math.sin(tLiq * 0.7 + g.i * 2) * 0.07),
        d = fin >= 0 ? g.d * Math.max(0, 1 - fin / 0.32) : g.d,
        k = fin >= 0 ? 380 : 95;
      g.vx += ((Math.cos(a) * d - g.x) * k - g.vx * 11) * dt;
      g.vy += ((Math.sin(a) * d - g.y) * k - g.vy * 11) * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (quieto) {
        g.x = Math.cos(a) * d;
        g.y = Math.sin(a) * d;
      }
    }
    g.el.style.transform = `translate(${cx + g.x * uR}px,${cy - g.y * uR}px)`;
  }
  vAgita += (-agita * 90 - vAgita * 5) * dt;
  agita = lim(agita + vAgita * dt, -1, 1);
  app.base.forEach((v, i) => (verCol[i] += (lineal(v) - verCol[i]) * (quieto ? 1 : 1 - Math.exp(-11 * dt))));
  let rad = 1,
    plano = 0;
  if (fin >= 0) {
    const e = lim((fin - 0.42) / 0.5);
    rad = fin < 0.42 ? 1 + 0.3 * suave(lim(fin / 0.3)) - 0.5 * suave(lim((fin - 0.24) / 0.18)) : 0.8 + 16 * e * e * e;
    plano = suave(lim((fin - 0.72) / 0.2));
  }
  dibujarLiquido(rad, plano);
  if (fin > 0.96) {
    fin = -1;
    vivoLiq = false;
    alTerminar();
    return;
  }
  if (!globalThis.__prueba) requestAnimationFrame(cuadroLiquido);
}
const mostrarCanales = () =>
  gotas.forEach(g => {
    const v = app.base[g.i],
      el = g.el;
    el.firstChild.textContent = el.getAttribute('aria-label') + ' ' + v;
    el.setAttribute('aria-valuenow', v);
  });
export const mezclar = (rgb, mover = true) => {
  ponerColor(rgb);
  if (mover) desdeBase();
  mostrarCanales();
};
gotas.forEach(g => {
  const el = g.el;
  let dx = 0,
    dy = 0;
  el.onpointerdown = e => {
    el.setPointerCapture(e.pointerId);
    g.toma = true;
    dx = cx + g.x * uR - e.clientX;
    dy = cy - g.y * uR - e.clientY;
    vAgita += 5;
  };
  el.onpointermove = e => {
    if (!g.toma) return;
    let x = (e.clientX + dx - cx) / uR,
      y = -(e.clientY + dy - cy) / uR;
    const l = Math.hypot(x, y) || 1,
      d = lim(l, MIN, MAX);
    x *= d / l;
    y *= d / l;
    vAgita += Math.min(6, Math.hypot(x - g.x, y - g.y) * 9);
    g.x = x;
    g.y = y;
    g.vx = g.vy = 0;
    g.d = d;
    const c = [...app.base];
    c[g.i] = aCanal(d);
    mezclar(c, false);
  };
  el.onpointerup = el.onpointercancel = () => {
    g.toma = false;
    vAgita += 7;
  };
  el.onkeydown = e => {
    const k = {
      ArrowUp: 5,
      ArrowRight: 5,
      ArrowDown: -5,
      ArrowLeft: -5,
      PageUp: 25,
      PageDown: -25
    }[e.key];
    if (!k) return;
    e.preventDefault();
    const c = [...app.base];
    c[g.i] = lim(c[g.i] + k, 0, 255);
    vAgita += 3;
    mezclar(c);
  };
});
liq.onpointerdown = e => {
  if (Math.hypot(e.clientX - cx, e.clientY - cy) < uR * 1.3) vAgita += 16;
};
addEventListener(
  'pointermove',
  e => {
    mx = e.clientX / innerWidth - 0.5;
    my = 0.5 - e.clientY / innerHeight;
  },
  {
    passive: true
  }
);
$('#hex').oninput = e => {
  const c = deHex(e.target.value);
  if (c) {
    vAgita += 6;
    mezclar(c);
  }
};
$('#hex').onblur = e => (e.target.value = aHex(app.base));
$('#azar').onclick = () => {
  vAgita += 14;
  mezclar(deHex(deHsl(Math.random() * 360, 0.5 + Math.random() * 0.45, 0.14 + Math.random() * 0.2)));
};
const tapar = si => {
  document.body.classList.toggle('eligiendo', si);
  for (const e of ['.arriba', 'main', '.ver']) $(e).inert = si;
};
export const abrirMezcla = () => {
  if (GL === undefined) GL = prepararGL();
  tapar(true);
  caja0.hidden = false;
  caja0.className = GL ? '' : 'singl';
  acomodar();
  mezclar(app.base);
  fin = -1;
  vivoLiq = true;
  app.antesLiq = performance.now();
  if (!globalThis.__prueba) requestAnimationFrame(cuadroLiquido);
};
let primera = true;
export const entrar = async () => {
  // el mezclador ya es un color pleno: destapar la escena de golpe
  ponerColor(app.base, true);
  while (!app.arranco) await new Promise(r => setTimeout(r, 60));
  if (app.escena) app.escena.volcar(primera);
  else mostrarTodo();
  primera = false;
  logro('pintor');
  caja0.classList.add('chau');
  setTimeout(() => (caja0.hidden = true), 260);
  $('#entrar').blur();
};
export function mostrarTodo() {
  tapar(false);
  document.body.classList.add('recien');
  setTimeout(() => document.body.classList.remove('recien'), 1400);
  app.tipeo = quieto ? 99 : 0;
}
export const volcarPintura = () => {
  suena('click');
  if (fin >= 0 || !vivoLiq) return;
  alTerminar = entrar;
  caja0.classList.add('volcando');
  if (quieto || !GL) {
    vivoLiq = false;
    entrar();
  } else fin = 0;
};
$('#entrar').onclick = volcarPintura;
$('#color').onclick = abrirMezcla;
$('#color').title = 'Cambiar el color';
addEventListener('resize', acomodar);
addEventListener('keydown', e => {
  if (vivoLiq && (e.key === 'Escape' || (e.key === 'Enter' && e.target === $('#hex')))) volcarPintura();
});

// ─── Controles ───
// ── Sonido sintetizado, apagado hasta que lo prendan
