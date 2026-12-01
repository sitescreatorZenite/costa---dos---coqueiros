// Consentimento de cookies (LGPD).
// O site em si não usa cookies de rastreamento nem análise de visitas.
// Única categoria opcional: o mapa do Google, que só carrega com permissão.

const CHAVE = "ccq-consentimento-v1";
const MAPA_URL = "https://www.google.com/maps?q=" +
  encodeURIComponent("Costa dos Coqueiros, R. Profa. Natália Vinhais, 178 - Rio Vermelho, Salvador - BA, 41940-490") +
  "&output=embed";

export function lerConsentimento() {
  try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; }
}

function salvarConsentimento(escolha) {
  const dado = { mapas: !!escolha.mapas, data: new Date().toISOString(), versao: 1 };
  try { localStorage.setItem(CHAVE, JSON.stringify(dado)); } catch { /* navegação privada: vale só nesta visita */ }
  return dado;
}

function aplicar(consentimento) {
  document.querySelectorAll("[data-mapa]").forEach((caixa) => {
    const aviso = caixa.querySelector("[data-mapa-aviso]");
    const existente = caixa.querySelector("iframe");
    if (consentimento?.mapas) {
      if (!existente) {
        const f = document.createElement("iframe");
        f.src = MAPA_URL;
        f.title = "Mapa: Costa dos Coqueiros, R. Profa. Natália Vinhais, 178, Rio Vermelho, Salvador";
        f.loading = "lazy";
        f.referrerPolicy = "no-referrer-when-downgrade";
        caixa.appendChild(f);
      }
      if (aviso) aviso.hidden = true;
    } else {
      existente?.remove();
      if (aviso) aviso.hidden = false;
    }
  });
}

export function iniciarConsentimento() {
  const banner = document.createElement("section");
  banner.className = "cookies";
  banner.setAttribute("aria-label", "Aviso de cookies");
  banner.hidden = true;
  banner.innerHTML = `
    <p class="cookies__titulo">Cookies neste site</p>
    <p>Usamos só o necessário para o site funcionar e lembrar a sua escolha. O mapa do Google é opcional e só carrega se você permitir. Detalhes na <a href="cookies.html">política de cookies</a>.</p>
    <div class="cookies__opcoes" data-opcoes hidden>
      <label class="opcao"><input type="checkbox" checked disabled> Essenciais <small>Guardam a sua escolha sobre cookies neste navegador. Sempre ativos.</small></label>
      <label class="opcao"><input type="checkbox" data-opcao-mapas> Mapa do Google <small>Mostra a localização da loja. O Google pode usar cookies próprios.</small></label>
    </div>
    <div class="cookies__acoes">
      <button type="button" class="botao botao--claro" data-aceitar>Aceitar tudo</button>
      <button type="button" class="botao botao--claro" data-recusar>Só essenciais</button>
      <button type="button" class="botao botao--contorno" data-personalizar>Personalizar</button>
    </div>`;
  document.body.appendChild(banner);

  const opcoes = banner.querySelector("[data-opcoes]");
  const chkMapas = banner.querySelector("[data-opcao-mapas]");
  const btnPers = banner.querySelector("[data-personalizar]");

  const ajustarAltura = () => {
    const h = banner.hidden ? 0 : banner.getBoundingClientRect().height + 12;
    document.documentElement.style.setProperty("--cookies-h", `${Math.round(h)}px`);
  };
  new ResizeObserver(ajustarAltura).observe(banner);

  const mostrar = (personalizar = false) => {
    chkMapas.checked = !!lerConsentimento()?.mapas;
    opcoes.hidden = !personalizar;
    btnPers.textContent = personalizar ? "Salvar escolha" : "Personalizar";
    banner.hidden = false;
    ajustarAltura();
  };
  const fechar = (escolha) => {
    aplicar(salvarConsentimento(escolha));
    banner.hidden = true;
    ajustarAltura();
  };

  banner.querySelector("[data-aceitar]").addEventListener("click", () => fechar({ mapas: true }));
  banner.querySelector("[data-recusar]").addEventListener("click", () => fechar({ mapas: false }));
  btnPers.addEventListener("click", () => (opcoes.hidden ? mostrar(true) : fechar({ mapas: chkMapas.checked })));

  document.querySelectorAll("[data-preferencias-cookies]").forEach((b) => b.addEventListener("click", () => mostrar(true)));
  document.querySelectorAll("[data-carregar-mapa]").forEach((b) => b.addEventListener("click", () => fechar({ mapas: true })));

  const atual = lerConsentimento();
  aplicar(atual);
  if (!atual) mostrar(false);
}
