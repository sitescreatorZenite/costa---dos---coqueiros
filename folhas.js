// Gerador de folhas de coqueiro (2D, SVG) — usado na cortina da abertura no celular,
// nas sombras de folhas e como reserva quando o 3D não carrega.

export function aleatorio(semente = 1) {
  let a = semente >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const bez = (p0, p1, p2, t) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};
const bezT = (p0, p1, p2, t) => {
  const x = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const y = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

/**
 * Desenha uma folha (fronde) de coqueiro saindo de (0,0) para a direita.
 * Retorna { d, viewBox } — d é um único caminho com o talo e todos os folíolos.
 */
export function fronde({ comprimento = 1000, arco = 0.22, folíolos = 38, abertura = 0.8, queda = 0.42, tamanho = 0.46, semente = 3 } = {}) {
  const r = aleatorio(semente);
  const L = comprimento;
  const p0 = [0, 0], p1 = [L * 0.5, -L * arco], p2 = [L, L * arco * 0.9];
  let d = "";
  let minX = 0, minY = 0, maxX = 0, maxY = 0;
  const add = (x, y) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
  const f = (n) => n.toFixed(1);

  // folíolos
  for (let i = 0; i < folíolos; i++) {
    const t = 0.06 + (i / (folíolos - 1)) * 0.92;
    const P = bez(p0, p1, p2, t), T = bezT(p0, p1, p2, t);
    for (const lado of [1, -1]) {
      const N = [-T[1] * lado, T[0] * lado];
      const ang = abertura + (r() - 0.5) * 0.22;
      const D = [N[0] * Math.cos(ang) + T[0] * Math.sin(ang), N[1] * Math.cos(ang) + T[1] * Math.sin(ang)];
      const ln = L * tamanho * (0.32 + 0.68 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95))) * (1 - 0.5 * t) * (0.88 + r() * 0.24);
      const g = ln * queda * (lado < 0 ? 1.05 : 0.75);
      const C = [P[0] + D[0] * ln * 0.55, P[1] + D[1] * ln * 0.55 + g * 0.15];
      const E = [P[0] + D[0] * ln * 0.88, P[1] + D[1] * ln * 0.88 + g];
      const perp = [-D[1], D[0]];
      const w = ln * (0.055 + r() * 0.02);
      const a1 = [P[0] + perp[0] * w * 0.5, P[1] + perp[1] * w * 0.5];
      const a2 = [P[0] - perp[0] * w * 0.5, P[1] - perp[1] * w * 0.5];
      const c1 = [C[0] + perp[0] * w * 0.7, C[1] + perp[1] * w * 0.7];
      const c2 = [C[0] - perp[0] * w * 0.7, C[1] - perp[1] * w * 0.7];
      d += `M${f(a1[0])} ${f(a1[1])}Q${f(c1[0])} ${f(c1[1])} ${f(E[0])} ${f(E[1])}Q${f(c2[0])} ${f(c2[1])} ${f(a2[0])} ${f(a2[1])}Z`;
      add(E[0], E[1]); add(c1[0], c1[1]); add(c2[0], c2[1]);
    }
  }
  // talo (afinando até a ponta)
  const passos = 24, esq = [], dir = [];
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const P = bez(p0, p1, p2, t), T = bezT(p0, p1, p2, t);
    const w = L * 0.014 * (1 - t * 0.85);
    esq.push([P[0] - T[1] * w, P[1] + T[0] * w]);
    dir.push([P[0] + T[1] * w, P[1] - T[0] * w]);
    add(P[0], P[1]);
  }
  d += "M" + esq.map((p) => `${f(p[0])} ${f(p[1])}`).join("L") + "L" + dir.reverse().map((p) => `${f(p[0])} ${f(p[1])}`).join("L") + "Z";
  const m = 10;
  const largura = maxX - minX + 2 * m, altura = maxY - minY + 2 * m;
  return {
    d,
    viewBox: `${f(minX - m)} ${f(minY - m)} ${f(largura)} ${f(altura)}`,
    // posição da base da folha (em %), útil como ponto de giro
    origem: [((-minX + m) / largura) * 100, ((-minY + m) / altura) * 100],
  };
}

/** Cria um <svg> com uma fronde. */
export function svgFronde(opcoes = {}, { classe = "", preenchimento = "currentColor" } = {}) {
  const { d, viewBox, origem } = fronde(opcoes);
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  if (classe) svg.setAttribute("class", classe);
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", d);
  p.setAttribute("fill", preenchimento);
  svg.appendChild(p);
  svg.dataset.origemX = origem[0].toFixed(2);
  svg.dataset.origemY = origem[1].toFixed(2);
  return svg;
}
