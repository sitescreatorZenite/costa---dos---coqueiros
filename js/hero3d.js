// Abertura em 3D (só no computador): folhas de coqueiro geradas por código,
// com luz de sol e vento. O scroll abre as folhas como cortina e a câmera avança.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, HemisphereLight, DirectionalLight, Color, DoubleSide, Fog, SRGBColorSpace, MathUtils, Vector3,
} from "../bibliotecas/three-folhas.min.js";
import { aleatorio } from "./folhas.js";

const bez = (a, b, c, t, alvo = new Vector3()) => {
  const u = 1 - t;
  return alvo.set(u * u * a.x + 2 * u * t * b.x + t * t * c.x, u * u * a.y + 2 * u * t * b.y + t * t * c.y, u * u * a.z + 2 * u * t * b.z + t * t * c.z);
};
const bezT = (a, b, c, t) =>
  new Vector3(2 * (1 - t) * (b.x - a.x) + 2 * t * (c.x - b.x), 2 * (1 - t) * (b.y - a.y) + 2 * t * (c.y - b.y), 2 * (1 - t) * (b.z - a.z) + 2 * t * (c.z - b.z)).normalize();

function geometriaFronde({ comprimento = 4, folíolos = 36, semente = 1, arco = 0.22, tamanho = 0.5, queda = 0.42, dobra = 0.6, abertura = 0.85 } = {}) {
  const r = aleatorio(semente);
  const L = comprimento;
  const p0 = new Vector3(0, 0, 0), p1 = new Vector3(L * 0.5, L * arco, -L * 0.04), p2 = new Vector3(L, -L * arco * 0.9, -L * 0.1);
  const pos = [], cor = [], peso = [], fase = [], idx = [];
  const cBase = new Color("#24452c"), cMeio = new Color("#3b6a40"), cPonta = new Color("#8aa673"), tmp = new Color();
  const cTalo = new Color("#7f8a4c"), cTaloPonta = new Color("#55703f");
  const Z = new Vector3(0, 0, 1);
  const S = 8;

  const folíolo = (P, D, nFolha, ln, g, w, t, lado, tint) => {
    const C = P.clone().addScaledVector(D, ln * 0.55).add(new Vector3(0, -g * 0.15, 0));
    const E = P.clone().addScaledVector(D, ln * 0.88).add(new Vector3(0, -g, 0));
    const W = new Vector3().crossVectors(nFolha, D).normalize();
    const inicio = pos.length / 3;
    const Q = new Vector3();
    for (let s = 0; s <= S; s++) {
      const k = s / S;
      bez(P, C, E, k, Q);
      const hw = w * 0.5 * Math.pow(Math.max(0, Math.sin(Math.PI * (0.03 + 0.97 * k))), 0.55) * (1 - k * 0.55);
      for (const sinal of [1, -1]) {
        pos.push(Q.x + W.x * hw * sinal, Q.y + W.y * hw * sinal, Q.z + W.z * hw * sinal);
        if (k < 0.5) tmp.copy(cBase).lerp(cMeio, k * 2); else tmp.copy(cMeio).lerp(cPonta, (k - 0.5) * 2);
        tmp.offsetHSL(tint * 0.02, tint * 0.05, tint * 0.04);
        cor.push(tmp.r, tmp.g, tmp.b);
        peso.push(Math.min(1, t * 0.6 + k * 0.7));
        fase.push(t * 5.5 + lado * 0.7 + r() * 0.4);
      }
      if (s > 0) {
        const a = inicio + (s - 1) * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
    }
  };

  for (let i = 0; i < folíolos; i++) {
    const t = 0.06 + (i / (folíolos - 1)) * 0.92;
    const P = bez(p0, p1, p2, t), T = bezT(p0, p1, p2, t);
    for (const lado of [1, -1]) {
      const N = new Vector3(-T.y, T.x, 0).multiplyScalar(lado);
      const ang = abertura + (r() - 0.5) * 0.22;
      const D = N.clone().multiplyScalar(Math.cos(ang)).addScaledVector(T, Math.sin(ang));
      D.z -= dobra * 0.45;
      D.normalize();
      const nFolha = Z.clone().addScaledVector(N, dobra * 0.8).normalize();
      const ln = L * tamanho * (0.32 + 0.68 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95))) * (1 - 0.5 * t) * (0.88 + r() * 0.24);
      const g = ln * queda * (lado < 0 ? 1.05 : 0.75);
      folíolo(P, D, nFolha, ln, g, ln * (0.06 + r() * 0.02), t, lado, r() - 0.5);
    }
  }
  // talo
  const inicio = pos.length / 3;
  const passos = 24;
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const P = bez(p0, p1, p2, t), T = bezT(p0, p1, p2, t);
    const W = new Vector3().crossVectors(Z, T).normalize();
    const w = L * 0.016 * (1 - t * 0.85);
    for (const s of [1, -1]) {
      pos.push(P.x + W.x * w * s, P.y + W.y * w * s, P.z + W.z * w * s);
      tmp.copy(cTalo).lerp(cTaloPonta, t);
      cor.push(tmp.r, tmp.g, tmp.b);
      peso.push(t * 0.6);
      fase.push(t * 5.5);
    }
    if (i > 0) { const a = inicio + (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new Float32BufferAttribute(cor, 3));
  geo.setAttribute("aPeso", new Float32BufferAttribute(peso, 1));
  geo.setAttribute("aFase", new Float32BufferAttribute(fase, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function materialComVento(uniforms) {
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.62, metalness: 0 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTempo = uniforms.uTempo;
    shader.uniforms.uVento = uniforms.uVento;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aPeso;\nattribute float aFase;\nuniform float uTempo;\nuniform float uVento;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        float p2 = aPeso * aPeso;
        transformed.y += sin(uTempo * 1.25 + aFase) * p2 * uVento;
        transformed.z += cos(uTempo * 0.9 + aFase * 1.3) * p2 * uVento * 0.7;`);
  };
  return m;
}

// Folhas: u/v em fração da área visível na profundidade z (−1 = borda esquerda/baixo, 1 = direita/cima)
const FOLHAS = [
  { u: -1.34, v: 1.08, z: 5.0, rot: -0.55, comp: 2.2, semente: 3, folíolos: 36 },
  { u: -1.46, v: 0.05, z: 4.2, rot: -0.06, comp: 2.2, semente: 8, folíolos: 36 },
  { u: -1.26, v: -1.2, z: 5.3, rot: 0.5, comp: 1.8, semente: 13, folíolos: 32 },
  { u: -1.05, v: 1.25, z: 1.2, rot: -0.72, comp: 2.6, semente: 31, folíolos: 34 },
];

export function iniciarFolhas3D(container, { aoFalhar } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    aoFalhar?.(e);
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.opacity = "0";
  renderer.domElement.style.transition = "opacity 1.2s ease";

  const cena = new Scene();
  cena.fog = new Fog(new Color("#1F3D2B"), 7, 14);
  const camera = new PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  cena.add(new HemisphereLight(new Color("#efe2bd"), new Color("#10231a"), 1.35));
  const sol = new DirectionalLight(new Color("#ffcf73"), 3.2);
  sol.position.set(5, 6, 4);
  cena.add(sol);
  const contraluz = new DirectionalLight(new Color("#bfcbb2"), 1.1);
  contraluz.position.set(-4, -3, -6);
  cena.add(contraluz);

  const uniforms = { uTempo: { value: 0 }, uVento: { value: 0.05 } };
  const material = materialComVento(uniforms);

  const lados = { esq: new Group(), dir: new Group() };
  cena.add(lados.esq, lados.dir);
  const pivos = [];
  for (const lado of ["esq", "dir"]) {
    for (const f of FOLHAS) {
      const geo = geometriaFronde({ comprimento: f.comp, folíolos: f.folíolos, semente: f.semente + (lado === "dir" ? 50 : 0) });
      const malha = new Mesh(geo, material);
      const pivo = new Group();
      pivo.add(malha);
      if (lado === "dir") pivo.scale.x = -1;
      pivo.userData = { ...f, lado };
      lados[lado].add(pivo);
      pivos.push(pivo);
    }
  }

  let largura = 1, altura = 1;
  function posicionar() {
    const r = container.getBoundingClientRect();
    largura = Math.max(1, r.width); altura = Math.max(1, r.height);
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    for (const p of pivos) {
      const { u, v, z, rot, lado } = p.userData;
      const dist = 10 - z;
      const meiaAlt = Math.tan(MathUtils.degToRad(17.5)) * dist;
      const meiaLarg = meiaAlt * camera.aspect;
      const s = lado === "dir" ? -1 : 1;
      p.position.set(u * meiaLarg * s, v * meiaAlt, z);
      p.rotation.z = rot * s;
    }
  }

  // estado animado
  const estado = { progresso: 0, entrada: 1, mx: 0, my: 0, cx: 0, cy: 0 };
  function aplicarEstado() {
    const p = estado.progresso;
    const a = Math.min(MathUtils.clamp(p * 1.15, 0, 1) + estado.entrada * 0.9, 1.8);
    const e = a <= 1 ? a * a * (3 - 2 * a) : a;
    lados.esq.position.x = -e * 2.6;
    lados.dir.position.x = e * 2.6;
    lados.esq.rotation.z = e * 0.35;
    lados.dir.rotation.z = -e * 0.35;
    lados.esq.position.y = lados.dir.position.y = e * 0.5;
    estado.cx += (estado.mx * 0.35 - estado.cx) * 0.05;
    estado.cy += (estado.my * 0.2 - estado.cy) * 0.05;
    camera.position.set(estado.cx, estado.cy, 10 - p * 3.2);
    camera.lookAt(0, 0, 0);
  }

  let ativo = true, visivel = true, quadro = 0, t0 = performance.now();
  function loop(agora) {
    quadro = 0;
    if (!ativo || !visivel) return;
    uniforms.uTempo.value = (agora - t0) / 1000;
    aplicarEstado();
    renderer.render(cena, camera);
    quadro = requestAnimationFrame(loop);
  }
  const iniciarLoop = () => { if (!quadro && ativo && visivel) quadro = requestAnimationFrame(loop); };

  const ro = new ResizeObserver(() => { posicionar(); iniciarLoop(); });
  ro.observe(container);
  const io = new IntersectionObserver(([en]) => { visivel = en.isIntersecting; iniciarLoop(); });
  io.observe(container);
  document.addEventListener("visibilitychange", () => { visivel = !document.hidden; iniciarLoop(); });
  window.addEventListener("pointermove", (e) => {
    estado.mx = (e.clientX / window.innerWidth) * 2 - 1;
    estado.my = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  posicionar();
  renderer.compile(cena, camera);
  iniciarLoop();
  requestAnimationFrame(() => (renderer.domElement.style.opacity = "1"));

  return {
    estado,
    definirProgresso(p) { estado.progresso = p; },
    destruir() {
      ativo = false; ro.disconnect(); io.disconnect();
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
