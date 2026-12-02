/* ==========================================================================
   COSTA DOS COQUEIROS — CADASTRO DE PRODUTOS
   Este é o único arquivo que você precisa editar para mudar o catálogo.
   Busca, filtros (tipo, tamanho, cor) e a seção Novidades são gerados daqui.

   Como adicionar uma peça
   1. Coloque a foto original em  fotos-originais/  (ex.: 16-biquini-preto.jpg)
   2. Na pasta ferramentas, rode:  npm run fotos
   3. Copie um bloco { ... } abaixo, cole no fim da lista e ajuste os campos.

   Campos
   - id            código curto e único (ex.: "16")
   - nome          nome da peça
   - categoria     "Sungas", "Biquínis", "Maiôs" (ou outra que a loja vender)
   - preco         número em reais (ex.: 75 ou 89.9). Use null se não houver.
   - precoAPartirDe  true mostra "a partir de"; false mostra o preço exato
   - descricao     uma ou duas frases
   - modelagem     ex.: "Cortininha", "Meia-taça", "Engana-mamãe", "Boxer"
   - tamanhos      letras ["P","M","G"] ou números ["38","40"]. Vazio [] = o cliente informa na conversa
   - cores         lista de { nome, amostra } — amostra é a cor da bolinha (hex)
   - fotos         caminhos das fotos (.webp); a 1ª é a capa
   - atacado       revenda: { preco, minimo (peças), aPartirDe } — omita se não houver
   - marca         ex.: "Vert"
   - disponibilidade  "disponivel", "esgotado" ou "consultar"
   - novidade      true para aparecer na faixa Novidades
   ========================================================================== */

export const loja = {
  nome: "Costa dos Coqueiros",
  // WhatsApp em formato internacional, só números
  whatsapp: "5571999354881",
  instagram: "costadoscoqueirosbiquinis",
};

const listras = (a, b, c) => `repeating-linear-gradient(0deg, ${a} 0 3px, ${b} 3px 6px, ${c} 6px 9px)`;

// Preços "a partir de" conforme a tabela de varejo enviada pela loja:
// Biquíni R$ 75 · Sunga R$ 60 (Vert R$ 75) · Cangas e vestidos R$ 45
// Atacado (revenda, a partir de 10 peças): sunga R$ 38 · sunga Vert R$ 45 · biquíni a partir de R$ 38 · maiô R$ 65
export const produtos = [
  {
    id: "01",
    nome: "Sunga listrada branca",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Sunga boxer branca com faixa listrada em tons de azul e verde.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [{ nome: "Branco listrado", amostra: listras("#f4f3ee", "#2f8f9a", "#3c6b4f") }],
    fotos: ["imagens/produtos/01-sunga-listrada-branca.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "02",
    nome: "Sunga branca lisa",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Sunga boxer branca, sem estampa.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [{ nome: "Branco", amostra: "#f4f3ee" }],
    fotos: ["imagens/produtos/02-sunga-branca-lisa.webp", "imagens/produtos/07-sunga-branca-lisa-detalhe.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "03",
    nome: "Sunga listrada azul-marinho",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Sunga boxer azul-marinho com listras em vermelho, branco e azul-claro.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [{ nome: "Marinho listrado", amostra: listras("#1f2f5c", "#c8423a", "#8fc6e0") }],
    fotos: ["imagens/produtos/03-sunga-listrada-azul-marinho.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "04",
    nome: "Sunga azul royal",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Sunga boxer azul royal, lisa.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [{ nome: "Azul royal", amostra: "#1f4fd1" }],
    fotos: ["imagens/produtos/04-sunga-azul-royal.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "05",
    nome: "Sunga vermelha",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Sunga boxer vermelha, lisa.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [{ nome: "Vermelho", amostra: "#d3263a" }],
    fotos: ["imagens/produtos/05-sunga-vermelha.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "06",
    nome: "Sunga amarela",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Sunga boxer amarela, lisa.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [{ nome: "Amarelo", amostra: "#f2cf1d" }],
    fotos: ["imagens/produtos/06-sunga-amarela.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "08",
    nome: "Sungas Vert azul-claro",
    categoria: "Sungas",
    preco: 75, precoAPartirDe: false, marca: "Vert",
    atacado: { preco: 45, minimo: 10 },
    descricao: "Sungas boxer da marca Vert em azul-claro, uma estampada e uma lisa.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [
      { nome: "Azul-claro estampado", amostra: "linear-gradient(135deg, #6fc4e8 0 45%, #bfe6f4 45% 55%, #6fc4e8 55%)" },
      { nome: "Azul-claro", amostra: "#7cc8ea" },
    ],
    fotos: ["imagens/produtos/08-sungas-linha-azul-claro.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "09",
    nome: "Sungas coleção listrada",
    categoria: "Sungas",
    preco: 60, precoAPartirDe: false,
    atacado: { preco: 38, minimo: 10 },
    descricao: "Três sungas boxer azul-marinho com listras em combinações diferentes.",
    modelagem: "Boxer",
    tamanhos: [],
    cores: [
      { nome: "Marinho com faixa vermelha e branca", amostra: listras("#1f2f5c", "#f4f3ee", "#b3283a") },
      { nome: "Marinho com listras finas", amostra: listras("#1f2f5c", "#1f2f5c", "#e9eef5") },
      { nome: "Marinho com listras laranja e azul", amostra: listras("#1f2f5c", "#e8613a", "#4fb6d8") },
    ],
    fotos: ["imagens/produtos/09-sungas-colecao-listrada.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "10",
    nome: "Biquíni cortininha verde",
    categoria: "Biquínis",
    preco: 75, precoAPartirDe: true,
    atacado: { preco: 38, minimo: 10, aPartirDe: true },
    descricao: "Biquíni cortininha verde, com top de amarrar e detalhe dourado em forma de estrela-do-mar.",
    modelagem: "Cortininha",
    tamanhos: [],
    cores: [{ nome: "Verde", amostra: "#2f6b45" }],
    fotos: ["imagens/produtos/10-biquini-cortininha-verde.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "11",
    nome: "Biquíni cortininha azul royal",
    categoria: "Biquínis",
    preco: 75, precoAPartirDe: true,
    atacado: { preco: 38, minimo: 10, aPartirDe: true },
    descricao: "Biquíni cortininha azul royal em tecido brilhante, com top de amarrar.",
    modelagem: "Cortininha",
    tamanhos: [],
    cores: [{ nome: "Azul royal", amostra: "#1f4fd1" }],
    fotos: ["imagens/produtos/11-biquini-cortininha-azul-royal.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "12",
    nome: "Biquíni meia-taça azul-claro",
    categoria: "Biquínis",
    preco: 75, precoAPartirDe: true,
    atacado: { preco: 38, minimo: 10, aPartirDe: true },
    descricao: "Biquíni azul-claro com top meia-taça e alças.",
    modelagem: "Meia-taça",
    tamanhos: [],
    cores: [{ nome: "Azul-claro", amostra: "#7cc8ea" }],
    fotos: ["imagens/produtos/12-biquini-meia-taca-azul-claro.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "13",
    nome: "Maiô engana-mamãe off-white",
    categoria: "Maiôs",
    preco: null, precoAPartirDe: false, // varejo: consultar pelo WhatsApp
    atacado: { preco: 65, minimo: 10 },
    descricao: "Maiô engana-mamãe off-white, com recortes laterais e argolas com detalhe de estrela-do-mar.",
    modelagem: "Engana-mamãe",
    tamanhos: [],
    cores: [{ nome: "Off-white", amostra: "#efe9d8" }],
    fotos: ["imagens/produtos/13-maio-engana-mamae-off-white.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "14",
    nome: "Maiô engana-mamãe azul royal",
    categoria: "Maiôs",
    preco: null, precoAPartirDe: false, // varejo: consultar pelo WhatsApp
    atacado: { preco: 65, minimo: 10 },
    descricao: "Maiô engana-mamãe azul royal, com recorte lateral e argolas douradas.",
    modelagem: "Engana-mamãe",
    tamanhos: [],
    cores: [{ nome: "Azul royal", amostra: "#1f4fd1" }],
    fotos: ["imagens/produtos/14-maio-engana-mamae-azul-royal.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
  {
    id: "15",
    nome: "Maiô amarração lateral off-white",
    categoria: "Maiôs",
    preco: null, precoAPartirDe: false, // varejo: consultar pelo WhatsApp
    atacado: { preco: 65, minimo: 10 },
    descricao: "Maiô off-white com amarração lateral em cordão preto.",
    modelagem: "Amarração lateral",
    tamanhos: [],
    cores: [{ nome: "Off-white", amostra: "#efe9d8" }],
    fotos: ["imagens/produtos/15-maio-amarracao-lateral-off-white.webp"],
    disponibilidade: "consultar",
    novidade: false,
  },
];
