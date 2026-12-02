import { produtos, loja } from "../produtos.js";
import { iniciarCatalogo, fotoHTML, textoPreco } from "./catalogo.js";
import { iniciarConsentimento } from "./consentimento.js";
import { svgFronde } from "./folhas.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const raiz = document.documentElement;
// "?movimento=1" na URL força as animações (só para testes)
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches && !new URLSearchParams(location.search).has("movimento");
const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const temGsap = !!(gsap && ScrollTrigger);
const computador = matchMedia("(min-width: 1000px)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (semMovimento) raiz.classList.add("sem-movimento");
if (!temGsap) raiz.classList.add("sem-gsap");

// Número do WhatsApp vem de produtos.js (um lugar só para trocar)
$$("[data-whats]").forEach((a) => {
  try { const u = new URL(a.href); u.pathname = "/" + loja.whatsapp; a.href = u.toString(); } catch {}
});

iniciarConsentimento();

/* ---------------- Scroll suave (Lenis) ---------------- */
let lenis = null;
if (temGsap && !semMovimento && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const pararRolagem = () => lenis?.stop();
const voltarRolagem = () => lenis?.start();
const alturaTopo = () => $("[data-topo]").offsetHeight;

function irPara(alvo) {
  if (!alvo) return;
  if (lenis) lenis.scrollTo(alvo, { offset: -alturaTopo() + 1, duration: 1.2 });
  else alvo.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: "start" });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  const alvo = id.length > 1 ? document.getElementById(id.slice(1)) : null;
  if (!alvo) return;
  e.preventDefault();
  fecharMenu();
  if (a.dataset.filtrarCategoria) catalogo.filtrar({ categoria: a.dataset.filtrarCategoria });
  if (a.dataset.filtrarModelagem) catalogo.filtrar({ texto: a.dataset.filtrarModelagem });
  irPara(alvo);
  history.replaceState(null, "", id);
  if (id === "#conteudo" || id === "#catalogo") alvo.setAttribute("tabindex", "-1");
});

/* ---------------- Catálogo ---------------- */
const catalogo = iniciarCatalogo({
  produtos, loja,
  aoAbrir: pararRolagem, aoFechar: voltarRolagem,
  inclinar: mouse && !semMovimento,
});

/* ---------------- Menu do celular ---------------- */
const topo = $("[data-topo]");
const botaoMenu = $("[data-abrir-menu]");
const menu = $("[data-menu]");
const foraDoMenu = $$("main, footer, .whats, .topo__logo, .topo__insta");
function fecharMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  botaoMenu.setAttribute("aria-expanded", "false");
  topo.classList.remove("menu-aberto");
  voltarRolagem();
  document.body.style.overflow = "";
  foraDoMenu.forEach((el) => (el.inert = false));
}
botaoMenu.addEventListener("click", () => {
  if (!menu.hidden) return fecharMenu();
  menu.hidden = false;
  botaoMenu.setAttribute("aria-expanded", "true");
  topo.classList.add("menu-aberto");
  pararRolagem();
  document.body.style.overflow = "hidden";
  foraDoMenu.forEach((el) => (el.inert = true)); // teclado e leitor de tela ficam só no menu
  menu.querySelector("a")?.focus();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });

/* Topo sólido depois da abertura */
const abertura = $(".abertura");
function atualizarTopo() {
  const fim = abertura.getBoundingClientRect().bottom;
  topo.classList.toggle("is-solido", fim < alturaTopo() + 4);
}
addEventListener("scroll", atualizarTopo, { passive: true });
atualizarTopo();

/* ---------------- Sombras de folhas ---------------- */
$$("[data-sombra]").forEach((el, i) => {
  for (let k = 0; k < 3; k++) el.appendChild(svgFronde({ semente: 41 + i * 7 + k, comprimento: 900, folíolos: 30, queda: 0.5 }));
});

/* ---------------- Novidades (vitrine) ---------------- */
const trilho = $("[data-trilho]");
(function montarVitrine() {
  let lista = produtos.filter((p) => p.novidade);
  if (!lista.length) {
    // ainda sem lançamentos marcados: mistura as categorias do catálogo atual
    const grupos = {};
    produtos.forEach((p) => (grupos[p.categoria] ||= []).push(p));
    const filas = Object.values(grupos);
    for (let i = 0; lista.length < 8 && filas.some((f) => f.length); i = (i + 1) % filas.length) {
      const p = filas[i].shift();
      if (p) lista.push(p);
    }
  }
  trilho.innerHTML = lista.map((p) => `
    <li class="vitrine">
      <button type="button" data-produto="${p.id}">
        <span class="vitrine__foto">${fotoHTML(p.fotos[0], "")}</span>
        <span class="vitrine__nome">${p.nome}</span>
        <span class="vitrine__preco">${textoPreco(p, { html: false })}</span>
      </button>
    </li>`).join("");
  trilho.addEventListener("click", (e) => {
    const b = e.target.closest("[data-produto]");
    if (b) catalogo.abrir(b.dataset.produto);
  });
})();

/* ---------------- Banner em vídeo (HyperFrames, 5 s) ----------------
   Escolhe horizontal/vertical e a resolução pela tela, só baixa quando a seção se aproxima,
   toca uma vez e para no quadro final. Com "reduzir movimento", mostra a capa parada. */
(function bannerVideo() {
  const midia = $("[data-insta-midia]");
  const video = $("[data-insta-video]");
  const rever = $("[data-insta-rever]");
  if (!midia || !video) return;
  const SEGUNDO_DOS_BOTOES = 3.1; // quando o slogan termina de entrar
  const NIVEIS = {
    h: [{ largura: 1920, arquivo: "banner-h-1080.mp4" }, { largura: 2560, arquivo: "banner-h-1440.mp4" }, { largura: 3840, arquivo: "banner-h-2160.mp4" }],
    v: [{ largura: 1080, arquivo: "banner-v-1920.mp4" }, { largura: 1440, arquivo: "banner-v-2560.mp4" }],
  };
  const vertical = matchMedia("(max-width: 699px)");
  if (semMovimento || !("IntersectionObserver" in window)) return; // fica a capa (quadro final) e os botões

  midia.classList.add("is-animada");
  const fonte = () => {
    const lista = NIVEIS[vertical.matches ? "v" : "h"];
    const pixels = midia.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 3);
    return "videos/" + (lista.find((n) => n.largura >= pixels * 0.9) || lista[lista.length - 1]).arquivo;
  };
  const mostrarAcoes = () => midia.classList.add("mostrar-acoes");
  const desistir = () => { midia.classList.remove("is-animada"); mostrarAcoes(); }; // autoplay bloqueado: capa parada

  let carregado = false, tocou = false;
  const carregar = () => {
    if (carregado) return;
    carregado = true;
    video.src = fonte();
    video.preload = "auto";
    video.load();
  };
  const tocar = () => {
    carregar();
    const p = video.play();
    if (p && p.catch) p.catch(desistir);
  };

  video.addEventListener("playing", () => { tocou = true; midia.classList.add("is-tocando"); });
  video.addEventListener("timeupdate", () => { if (video.currentTime >= SEGUNDO_DOS_BOTOES) mostrarAcoes(); });
  video.addEventListener("ended", () => { mostrarAcoes(); rever.hidden = false; });
  video.addEventListener("error", desistir);
  rever.addEventListener("click", () => {
    rever.hidden = true;
    midia.classList.remove("mostrar-acoes");
    video.currentTime = 0;
    tocar();
  });

  // baixa um pouco antes de aparecer; toca quando 45% do banner está na tela
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { carregar(); o.disconnect(); } }, { rootMargin: "600px 0px" }).observe(midia);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !tocou) tocar();
    else if (!e.isIntersecting && !video.paused && !video.ended) video.pause();
    else if (e.isIntersecting && video.paused && !video.ended && tocou) video.play().catch(() => {});
  }, { threshold: 0.45 }).observe(midia);

  // girou o celular / mudou de largura entre horizontal e vertical: troca o vídeo e mostra o quadro final
  vertical.addEventListener("change", () => {
    if (!carregado) return;
    video.src = fonte();
    video.addEventListener("loadedmetadata", () => { video.currentTime = Math.max(0, video.duration - 0.05); mostrarAcoes(); midia.classList.add("is-pronto"); }, { once: true });
  });
})();

/* ---------------- Estilo em cada detalhe ---------------- */
(function detalhes() {
  const lista = $("[data-detalhes]");
  if (!lista) return;
  const moldura = $("[data-detalhes-moldura]");
  const img = $("[data-detalhes-img]"), fonte = $("[data-detalhes-avif]"), link = $("[data-detalhes-link]");
  lista.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-foto]");
    if (!b || b.getAttribute("aria-pressed") === "true") return;
    $$("button", lista).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const base = `imagens/produtos/${b.dataset.foto}`;
    const trocar = () => {
      fonte.srcset = `${base}.avif`;
      img.src = `${base}.webp`;
      img.alt = b.dataset.alt;
      link.textContent = `Ver peças: ${b.dataset.modelagem.toLowerCase()}`;
      link.dataset.filtrarModelagem = b.dataset.modelagem;
      img.decode?.().catch(() => {}).finally(() => moldura.classList.remove("trocando"));
    };
    if (semMovimento) return trocar();
    moldura.classList.add("trocando");
    setTimeout(trocar, 220);
  });
})();

/* ---------------- Folhas da abertura ---------------- */
const palco = $("[data-palco]");
const caixaFolhas = $("[data-folhas]");
const FOLHAS_SVG = [
  { lado: -1, top: "-7%", x: "-30%", w: [96, 46], rot: 26, semente: 3, escura: false },
  { lado: -1, top: "26%", x: "-46%", w: [92, 44], rot: 4, semente: 8, escura: true },
  { lado: -1, top: "70%", x: "-38%", w: [84, 40], rot: -30, semente: 13, escura: true },
  { lado: 1, top: "-9%", x: "-32%", w: [98, 48], rot: -24, semente: 5, escura: false },
  { lado: 1, top: "40%", x: "-48%", w: [88, 42], rot: -2, semente: 21, escura: true },
];
const folhasSvg = FOLHAS_SVG.map((f) => {
  const svg = svgFronde({ semente: f.semente, comprimento: 1000, folíolos: 36 });
  const ox = Number(svg.dataset.origemX), oy = Number(svg.dataset.origemY);
  const caixa = document.createElement("div");
  caixa.className = "folha-svg" + (f.escura ? " folha-svg--escura" : "");
  caixa.style.width = `${computador ? f.w[1] : f.w[0]}vw`;
  caixa.style.top = f.top;
  caixa.style[f.lado < 0 ? "left" : "right"] = f.x;
  caixa.style.transformOrigin = f.lado < 0 ? `${ox}% ${oy}%` : `${100 - ox}% ${oy}%`;
  if (f.lado > 0) svg.style.transform = "scaleX(-1)";
  caixa.appendChild(svg);
  caixaFolhas.appendChild(caixa);
  return { caixa, ...f };
});
folhasSvg.forEach((f) => (f.caixa.style.rotate = `${f.rot}deg`));
const esquerdas = folhasSvg.filter((f) => f.lado < 0).map((f) => f.caixa);
const direitas = folhasSvg.filter((f) => f.lado > 0).map((f) => f.caixa);

let folhas3d = null;
async function tentar3D() {
  raiz.dataset.folhas = "svg";
  if (!computador || semMovimento || !mouse || (navigator.hardwareConcurrency || 4) < 4) return;
  const teste = document.createElement("canvas");
  if (!(teste.getContext("webgl2") || teste.getContext("webgl"))) return;
  try {
    const { iniciarFolhas3D } = await import("./hero3d.js");
    folhas3d = iniciarFolhas3D(caixaFolhas);
    if (folhas3d) {
      raiz.dataset.folhas = "3d";
      folhasSvg.forEach((f) => (f.caixa.style.display = "none"));
      if (temGsap) gsap.to(folhas3d.estado, { entrada: 0, duration: 2.2, ease: "power3.out", delay: 0.15 });
      else folhas3d.estado.entrada = 0;
    }
  } catch (erro) {
    console.warn("3D indisponível, usando folhas em SVG.", erro);
  }
}

/* ---------------- Movimento guiado pelo scroll ---------------- */
function iniciarMovimento() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // com trechos fixos (pin), a posição restaurada pelo navegador ao recarregar cai no lugar errado
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  // Entrada (um único momento orquestrado ao carregar)
  const entrada = gsap.timeline({ defaults: { ease: "power3.out" } });
  entrada
    // a entrada anima elementos internos (ou propriedades diferentes) dos que o scroll anima,
    // para as duas animações não disputarem os mesmos valores
    .from("[data-nome-1] .abertura__entra", { yPercent: 40, opacity: 0, duration: 1.3 }, 0.1)
    .from("[data-nome-2] .abertura__entra", { yPercent: 40, opacity: 0, duration: 1.3 }, 0.22)
    .from("[data-foto-abertura]", { y: 40, autoAlpha: 0, duration: 1.4 }, 0)
    .from(esquerdas.map((c) => c.firstChild), { xPercent: -35, rotation: -12, duration: 1.8 }, 0)
    .from(direitas.map((c) => c.firstChild), { xPercent: 35, rotation: 12, duration: 1.8 }, 0)
    .from("[data-texto] > *", { opacity: 0, y: 16, duration: 1, stagger: 0.08 }, 0.6);

  // Abertura: folhas se abrem como cortina e a câmera avança
  const distancia = () => window.innerHeight * (computador ? 1.5 : 1.0);
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: palco, start: "top top", end: () => "+=" + distancia(),
      scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => folhas3d?.definirProgresso(s.progress),
    },
  });
  tl.to(esquerdas, { xPercent: -60, rotation: "-=30", scale: 1.3, ease: "power2.in", stagger: 0.04 }, 0)
    .to(direitas, { xPercent: 60, rotation: "+=30", scale: 1.3, ease: "power2.in", stagger: 0.04 }, 0)
    .to("[data-nome-1]", { yPercent: -35, scale: 1.06, opacity: 0.3, ease: "none" }, 0)
    .to("[data-nome-2]", { yPercent: 30, scale: 1.1, opacity: 0.3, ease: "none" }, 0)
    .to("[data-foto-abertura]", { scale: computador ? 1.32 : 1.25, ease: "none" }, 0)
    .to("[data-texto]", { opacity: 0, y: -24, ease: "power1.in", duration: 0.3 }, 0);

  // Ondas de calçadão correm com o scroll
  $$(".onda").forEach((onda) => {
    gsap.fromTo(onda, { backgroundPositionX: "0px" }, {
      backgroundPositionX: "-480px", ease: "none",
      scrollTrigger: { trigger: onda, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // Categorias: máscara revela as fotos
  ScrollTrigger.batch("[data-revelar]", {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.fromTo(els,
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut", stagger: 0.1, clearProps: "clipPath" }),
  });

  // Novidades: fotos verticais deslizam na horizontal
  const palcoNov = $("[data-novidades]");
  const progresso = $("[data-progresso]");
  const deslocamento = () => Math.max(0, trilho.scrollWidth + trilho.getBoundingClientRect().left - window.innerWidth + (computador ? 64 : 20));
  gsap.to(trilho, {
    x: () => -deslocamento(), ease: "none",
    scrollTrigger: {
      trigger: palcoNov, start: "top top", end: () => "+=" + deslocamento(),
      pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => (progresso.style.transform = `scaleX(${s.progress})`),
    },
  });

  // Banner de cinema: a janela em arco se abre e a imagem se aproxima
  const janela = $("[data-cinema-janela]");
  const m = computador ? 22 : 8;
  gsap.fromTo(janela,
    { clipPath: `inset(6% ${m}% 6% ${m}% round 50% 50% 28px 28px / 32% 32% 28px 28px)` },
    { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0px 0px / 0% 0% 0px 0px)", ease: "none",
      scrollTrigger: { trigger: janela, start: "top 90%", end: "center 45%", scrub: true } });
  gsap.fromTo("[data-cinema-img]", { scale: 1.35 }, {
    scale: 1.04, ease: "none", scrollTrigger: { trigger: janela, start: "top bottom", end: "bottom top", scrub: true },
  });
  gsap.fromTo("[data-cinema-titulo]", { yPercent: 30 }, {
    yPercent: -20, ease: "none", scrollTrigger: { trigger: janela, start: "top bottom", end: "bottom top", scrub: true },
  });

  // Recalcula depois que fontes e imagens carregam
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => {
    ScrollTrigger.refresh();
    // endereço com #seção: reposiciona depois que os trechos fixos foram medidos
    const alvo = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (alvo) requestAnimationFrame(() => lenis ? lenis.scrollTo(alvo, { offset: -alturaTopo() + 1, immediate: true }) : alvo.scrollIntoView());
  });
}

if (temGsap && !semMovimento) iniciarMovimento();
else {
  // sem animação: folhas paradas, um pouco afastadas da foto
  esquerdas.forEach((c) => (c.style.translate = "-10% 0"));
  direitas.forEach((c) => (c.style.translate = "10% 0"));
}
tentar3D();
