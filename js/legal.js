// Páginas legais: aviso de cookies + número do WhatsApp vindo de produtos.js
import { loja } from "../produtos.js";
import { iniciarConsentimento } from "./consentimento.js";

document.querySelectorAll("[data-whats]").forEach((a) => {
  try { const u = new URL(a.href); u.pathname = "/" + loja.whatsapp; a.href = u.toString(); } catch {}
});
iniciarConsentimento();
