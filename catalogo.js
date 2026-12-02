// Mini catálogo: busca, filtros gerados a partir de produtos.js, janela de detalhes
// e pedido pelo WhatsApp com mensagem pronta.

const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const normalizar = (s = "") => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const unicos = (lista) => [...new Set(lista)];
const avif = (caminho) => caminho.replace(/\.webp$/i, ".avif");

const ORDEM_TAMANHOS = ["PP", "P", "M", "G", "GG", "XG", "XGG", "EXG", "U", "ÚNICO"];
const ordenarTamanhos = (a, b) => {
  const na = parseFloat(a), nb = parseFloat(b);
  if (!isNaN(na) && !isNaN(nb)) return na - nb;
  const ia = ORDEM_TAMANHOS.indexOf(a.toUpperCase()), ib = ORDEM_TAMANHOS.indexOf(b.toUpperCase());
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, "pt-BR");
};

const moeda = (v) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v);

export function textoPreco(p, { html = true } = {}) {
  if (p.preco == null) return "Preço pelo WhatsApp";
  return p.precoAPartirDe ? (html ? `<small>a partir de</small> ${moeda(p.preco)}` : `a partir de ${moeda(p.preco)}`) : moeda(p.preco);
}

// Revenda (atacado): preço por peça a partir de N peças
export function textoAtacado(p) {
  const a = p.atacado;
  if (!a?.preco) return "";
  return `Atacado: ${a.aPartirDe ? "a partir de " : ""}${moeda(a.preco)} (mín. ${a.minimo || 10} peças)`;
}

const DISPONIBILIDADE = {
  disponivel: "Disponível",
  esgotado: "Esgotado no momento",
  consultar: "Disponibilidade: confirme pelo WhatsApp",
};

export function fotoHTML(caminho, alt = "", { carregamento = "lazy", largura = 384, altura = 512 } = {}) {
  return `<picture><source srcset="${esc(avif(caminho))}" type="image/avif"><img src="${esc(caminho)}" alt="${esc(alt)}" width="${largura}" height="${altura}" loading="${carregamento}" decoding="async"></picture>`;
}

export function iniciarCatalogo({ produtos, loja, aoAbrir = () => {}, aoFechar = () => {}, inclinar = false }) {
  const grade = $("[data-grade]");
  const filtrosEl = $("[data-filtros]");
  const busca = $("[data-busca]");
  const contagem = $("[data-contagem]");
  const vazio = $("[data-vazio]");
  const janela = $("[data-janela]");
  if (!grade) return { filtrar() {}, abrir() {} };

  const estado = { categoria: "", cor: "", tamanho: "", texto: "" };

  // ---------- filtros gerados dos produtos ----------
  const categorias = unicos(produtos.map((p) => p.categoria).filter(Boolean));
  const cores = [];
  produtos.forEach((p) => (p.cores || []).forEach((c) => { if (!cores.some((x) => x.nome === c.nome)) cores.push(c); }));
  const tamanhos = unicos(produtos.flatMap((p) => p.tamanhos || [])).sort(ordenarTamanhos);

  const grupo = (titulo, nome, opcoes, todos) => `
    <fieldset class="filtro">
      <legend>${titulo}</legend>
      <div class="filtro__opcoes">
        <label class="chip"><input type="radio" name="${nome}" value="" checked><span>${todos}</span></label>
        ${opcoes.map((o) => `<label class="chip"><input type="radio" name="${nome}" value="${esc(o.valor)}"><span>${o.amostra ? `<i class="amostra" style="background:${esc(o.amostra)}"></i>` : ""}${esc(o.rotulo)}</span></label>`).join("")}
      </div>
    </fieldset>`;

  filtrosEl.innerHTML =
    grupo("Tipo", "categoria", categorias.map((c) => ({ valor: c, rotulo: c })), "Todos") +
    grupo("Cor", "cor", cores.map((c) => ({ valor: c.nome, rotulo: c.nome, amostra: c.amostra })), "Todas") +
    (tamanhos.length
      ? grupo("Tamanho", "tamanho", tamanhos.map((t) => ({ valor: t, rotulo: t })), "Todos")
      : "");

  filtrosEl.addEventListener("change", (e) => {
    if (e.target.name in estado) { estado[e.target.name] = e.target.value; render(); }
  });
  busca.addEventListener("input", () => { estado.texto = busca.value; render(); });
  $("[data-limpar]")?.addEventListener("click", () => limpar());

  function limpar() {
    Object.keys(estado).forEach((k) => (estado[k] = ""));
    busca.value = "";
    filtrosEl.querySelectorAll('input[value=""]').forEach((i) => (i.checked = true));
    render();
  }

  // ---------- grade ----------
  const indice = new Map(produtos.map((p) => [p.id, normalizar([p.nome, p.categoria, p.descricao, p.modelagem, ...(p.cores || []).map((c) => c.nome)].join(" "))]));

  function filtrados() {
    const termos = normalizar(estado.texto).split(/\s+/).filter(Boolean);
    return produtos.filter((p) =>
      (!estado.categoria || p.categoria === estado.categoria) &&
      (!estado.cor || (p.cores || []).some((c) => c.nome === estado.cor)) &&
      (!estado.tamanho || (p.tamanhos || []).includes(estado.tamanho)) &&
      termos.every((t) => indice.get(p.id).includes(t))
    );
  }

  function render() {
    const lista = filtrados();
    grade.innerHTML = lista.map((p) => `
      <li>
        <button class="cartao" type="button" data-produto="${esc(p.id)}" aria-label="${esc(p.nome)} — ver detalhes">
          <span class="cartao__foto">
            ${p.fotos?.[0] ? fotoHTML(p.fotos[0], "") : `<span class="foto-marcador" style="position:absolute;inset:0"><span>Foto a enviar</span></span>`}
            ${p.disponibilidade === "esgotado" ? `<span class="cartao__selo">Esgotado</span>` : ""}
          </span>
          <span class="cartao__info">
            <span class="cartao__nome">${esc(p.nome)}</span>
            <span class="cartao__preco">${textoPreco(p)}</span>
            ${p.atacado ? `<span class="cartao__atacado">${textoAtacado(p)}</span>` : ""}
            <span class="cartao__cores">${(p.cores || []).map((c) => `<i class="amostra" style="background:${esc(c.amostra)}" title="${esc(c.nome)}"></i>`).join("")}</span>
          </span>
        </button>
      </li>`).join("");
    const n = lista.length;
    contagem.textContent = n === produtos.length ? `${n} peças no catálogo` : `${n} de ${produtos.length} peças`;
    vazio.hidden = n > 0;
  }

  grade.addEventListener("click", (e) => {
    const b = e.target.closest("[data-produto]");
    if (b) abrir(b.dataset.produto);
  });

  // inclinação 3D leve (só mouse, sem "reduzir movimento")
  if (inclinar) {
    grade.addEventListener("pointermove", (e) => {
      const c = e.target.closest(".cartao");
      if (!c || e.pointerType !== "mouse") return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(6px)`;
    });
    grade.addEventListener("pointerout", (e) => {
      const c = e.target.closest(".cartao");
      if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
    });
  }

  // ---------- janela de detalhes ----------
  const j = {
    galeria: $("[data-j-galeria]", janela), categoria: $("[data-j-categoria]", janela), nome: $("[data-j-nome]", janela),
    preco: $("[data-j-preco]", janela), descricao: $("[data-j-descricao]", janela), cores: $("[data-j-cores]", janela),
    tamanhos: $("[data-j-tamanhos]", janela), disp: $("[data-j-disponibilidade]", janela), pedir: $("[data-j-pedir]", janela),
  };
  let atual = null;

  function mensagem() {
    const cor = $('input[name="j-cor"]:checked', janela)?.value || (atual.cores?.length ? "a escolher" : "—");
    const tam = $('input[name="j-tamanho"]:checked', janela)?.value || "a escolher (quero ajuda)";
    const compra = $('input[name="j-compra"]:checked', janela)?.value || "Varejo";
    return [
      `Olá, Costa dos Coqueiros! Vi no site e tenho interesse em:`,
      `• Peça: ${atual.nome} (cód. ${atual.id})`,
      `• Compra: ${compra}`,
      `• Tamanho: ${tam}`,
      `• Cor: ${cor}`,
      `Pode me passar o valor e a disponibilidade?`,
    ].join("\n");
  }
  const atualizarPedido = () => { j.pedir.href = `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(mensagem())}`; };

  function abrir(id) {
    atual = produtos.find((p) => p.id === id);
    if (!atual) return;
    const fotos = atual.fotos || [];
    j.galeria.innerHTML = `
      <div class="janela__principal" data-j-principal>${fotos[0] ? fotoHTML(fotos[0], atual.nome, { carregamento: "eager" }) : `<span class="foto-marcador" style="height:100%"><span>Foto a enviar</span></span>`}</div>
      ${fotos.length > 1 ? `<div class="janela__miniaturas">${fotos.map((f, i) => `<button type="button" aria-pressed="${i === 0}" data-j-foto="${i}"><span class="visualmente-oculto">Foto ${i + 1}</span>${fotoHTML(f, "")}</button>`).join("")}</div>` : ""}`;
    j.categoria.textContent = [atual.categoria, atual.modelagem].filter(Boolean).join(" — ");
    j.nome.textContent = atual.nome;
    j.preco.innerHTML = textoPreco(atual) + (atual.atacado ? `<span class="janela__atacado">${textoAtacado(atual)}</span>` : "");
    j.descricao.textContent = atual.descricao || "";

    // varejo ou atacado (revenda)
    let compra = $("[data-j-compra]", janela);
    if (!compra) {
      compra = document.createElement("fieldset");
      compra.className = "escolha";
      compra.dataset.jCompra = "";
      j.cores.before(compra);
    }
    compra.hidden = !atual.atacado;
    compra.innerHTML = atual.atacado ? `<legend>Tipo de compra</legend><div class="escolha__opcoes">
      <label class="chip"><input type="radio" name="j-compra" value="Varejo" checked><span>Varejo</span></label>
      <label class="chip"><input type="radio" name="j-compra" value="Atacado para revenda (mín. ${atual.atacado.minimo || 10} peças)"><span>Atacado (mín. ${atual.atacado.minimo || 10} peças)</span></label>
    </div>` : "";

    const cores = atual.cores || [];
    j.cores.innerHTML = cores.length ? `<legend>Cor</legend><div class="escolha__opcoes">${cores.map((c, i) => `
      <label class="chip"><input type="radio" name="j-cor" value="${esc(c.nome)}" ${cores.length === 1 || i === 0 ? "checked" : ""}><span><i class="amostra" style="background:${esc(c.amostra)}"></i>${esc(c.nome)}</span></label>`).join("")}</div>` : "";
    j.cores.hidden = !cores.length;

    const tams = [...(atual.tamanhos || [])].sort(ordenarTamanhos);
    j.tamanhos.innerHTML = `<legend>Tamanho</legend>` + (tams.length
      ? `<div class="escolha__opcoes">${tams.map((t) => `<label class="chip"><input type="radio" name="j-tamanho" value="${esc(t)}"><span>${esc(t)}</span></label>`).join("")}</div>`
      : `<p style="margin:0">Diga o seu tamanho na conversa.</p>`);

    j.disp.textContent = DISPONIBILIDADE[atual.disponibilidade] || DISPONIBILIDADE.consultar;
    atualizarPedido();
    aoAbrir();
    janela.showModal();
    j.galeria.scrollIntoView({ block: "start" });
  }

  janela.addEventListener("change", atualizarPedido);
  janela.addEventListener("click", (e) => {
    if (e.target === janela || e.target.closest("[data-fechar]")) return janela.close();
    const mini = e.target.closest("[data-j-foto]");
    if (mini) {
      const i = Number(mini.dataset.jFoto);
      $("[data-j-principal]", janela).innerHTML = fotoHTML(atual.fotos[i], atual.nome, { carregamento: "eager" });
      janela.querySelectorAll("[data-j-foto]").forEach((b) => b.setAttribute("aria-pressed", String(b === mini)));
    }
  });
  janela.addEventListener("close", aoFechar);

  render();

  return {
    filtrar({ categoria = "", texto = "" } = {}) {
      limpar();
      if (categoria) {
        estado.categoria = categoria;
        const r = filtrosEl.querySelector(`input[name="categoria"][value="${CSS.escape(categoria)}"]`);
        if (r) r.checked = true;
      }
      if (texto) { estado.texto = texto; busca.value = texto; }
      render();
    },
    abrir,
  };
}
