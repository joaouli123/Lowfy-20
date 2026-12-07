import type { Request, Response, NextFunction } from "express";
import { SITE, DEFAULT_DESC, PUBLIC_PAGES, ROBOTS_INDEX, ROBOTS_NOINDEX, OG_IMAGE, normalizeSeoPath } from "@shared/seo-pages";
import { FAQ_ITEMS } from "@shared/landing-faq";

/**
 * SEO do domínio principal (lowfy.com.br). Domínios de clientes são atendidos antes
 * e nunca passam por aqui.
 *
 * - Redirecionamentos 301 de URLs antigas/duplicadas (preservam a autoridade no Google).
 * - HTML com título, descrição, canônica e robots certos por página, já no servidor
 *   (robôs e IAs que não executam JavaScript leem a página certa).
 * - Status 404 real para endereços que não existem (acaba com o "soft 404").
 * - Dados estruturados (JSON-LD) só na home e só com o que está visível na página.
 */

export { SITE };
const MAIN_HOSTS = new Set(["lowfy.com.br", "www.lowfy.com.br"]);
// Hosts onde o HTML da plataforma é servido como o site da Lowfy (produção e máquina local).
const SITE_HOSTS = new Set([...MAIN_HOSTS, "localhost", "127.0.0.1", ""]);

export const hostOf = (req: Request) =>
  String((req.headers["x-original-host"] as string) || (req.headers["x-forwarded-host"] as string) || req.hostname || "")
    .split(",")[0].trim().toLowerCase().split(":")[0];

// URLs antigas (site anterior / rotas renomeadas) → destino atual.
function legacyTarget(path: string): string | null {
  const p = path.toLowerCase();
  if (p === "/auth" || p === "/auth/" || p === "/entrar") return "/login";
  if (p === "/home" || p === "/home/" || p === "/inicio") return "/";
  // /index.html respondia 200 com a home inteira: página duplicada.
  if (p === "/index.html" || p === "/index.htm") return "/";
  if (p.startsWith("/produto/") || p.startsWith("/produtos/") || p.startsWith("/loja") || p.startsWith("/categoria-produto/") || p.startsWith("/wp-")) return "/";
  return null;
}

/** Redireciona www → domínio principal, URLs antigas e barra no final. */
export function seoRedirects(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const host = hostOf(req);
  if (!MAIN_HOSTS.has(host)) return next();
  // Pré-vendas e páginas clonadas dos usuários (/presell/:slug, /pages/:slug) são HTML
  // de terceiros servido no domínio da Lowfy: nunca entram no Google como página da Lowfy.
  if (req.path.startsWith("/presell/") || req.path.startsWith("/pages/")) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  }
  if (req.path.startsWith("/api") || req.path.startsWith("/assets/") || req.path.startsWith("/objects/") || req.path.startsWith("/socket")) return next();

  const qs = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
  let path = req.path;
  const legacy = legacyTarget(path);
  if (legacy) path = legacy;
  // Barra no final duplica a página no Google (/login/ vs /login).
  if (path.length > 1 && path.endsWith("/")) path = path.replace(/\/+$/, "");

  if (host !== "lowfy.com.br" || path !== req.path) {
    return res.redirect(301, `${SITE}${path}${legacy ? "" : qs}`);
  }
  next();
}

interface PageMeta { title: string; description: string; index: boolean }

// Rotas do app (área logada, checkout, etc.): existem, mas não devem ser indexadas.
const APP_ROUTES = [
  "/admin", "/ai-studio", "/ai-tools", "/assinatura", "/ativar-conta", "/checkout", "/clonador", "/courses", "/dashboard",
  "/ebooks", "/forum", "/hack-ads", "/indicacoes", "/marketplace", "/modelos-n8n", "/notifications", "/plrs", "/plugins", "/presell",
  "/presell-builder", "/presell-dashboard", "/profile", "/q", "/quiz-builder", "/quiz-interativo", "/reset-password",
  "/services", "/set-password", "/subscription", "/support", "/templates", "/timeline", "/users",
];

export function pageMetaFor(path: string): { meta: PageMeta; status: number } {
  const p = normalizeSeoPath(path);
  const pub = PUBLIC_PAGES[p];
  if (pub) return { meta: { ...pub, index: true }, status: 200 };
  if (APP_ROUTES.some((r) => p === r || p.startsWith(`${r}/`))) {
    return { meta: { title: "Lowfy", description: DEFAULT_DESC, index: false }, status: 200 };
  }
  return { meta: { title: "Página não encontrada | Lowfy", description: DEFAULT_DESC, index: false }, status: 404 };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * JSON-LD da home. Só fatos visíveis no site: razão social e CNPJ do rodapé, e-mail de
 * contato do rodapé, redes sociais linkadas no rodapé e as perguntas frequentes exibidas.
 * Sem preço (a home e o checkout mostram valores diferentes), sem nota/avaliação e sem
 * telefone: entram só quando houver dado conferido.
 */
function homeJsonLd(): string {
  const org = `${SITE}/#organization`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: "Lowfy",
        legalName: "Lowfy Tecnologia Ltda.",
        taxID: "47.394.596/0001-15",
        url: `${SITE}/`,
        logo: { "@type": "ImageObject", url: `${SITE}/logo-dark.webp`, width: 979, height: 282 },
        email: "contato@lowfy.com.br",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "contato@lowfy.com.br",
          availableLanguage: "pt-BR",
        },
        sameAs: [
          "https://www.instagram.com/lowfybr/",
          "https://www.facebook.com/p/Lowfy-61551759668769/",
          "https://www.youtube.com/@lowfy_plrs",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        name: "Lowfy",
        url: `${SITE}/`,
        inLanguage: "pt-BR",
        publisher: { "@id": org },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE}/#software`,
        name: "Lowfy",
        url: `${SITE}/`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "pt-BR",
        description: DEFAULT_DESC,
        image: OG_IMAGE,
        publisher: { "@id": org },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE}/#faq`,
        inLanguage: "pt-BR",
        mainEntity: FAQ_ITEMS.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };
  // "<" escapado: nenhum texto consegue fechar a tag <script>.
  return `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`;
}

/** Reescreve título, descrição, canônica, Open Graph e robots do index.html para a página pedida. */
export function renderIndexHtml(html: string, path: string, host = ""): { html: string; status: number } {
  const { meta, status } = pageMetaFor(path);
  const p = normalizeSeoPath(path);
  const url = `${SITE}${p}`;
  const t = esc(meta.title);
  const d = esc(meta.description);
  const robots = meta.index ? ROBOTS_INDEX : ROBOTS_NOINDEX;
  const jsonLd = p === "/" && meta.index && SITE_HOSTS.has(host) ? homeJsonLd() : "";
  let out = html
    .replace(/<title>[^<]*<\/title>/i, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/i, `$1${d}$2`)
    .replace(/(<meta name="robots" content=")[^"]*(")/i, `$1${robots}$2`)
    .replace(/(<meta name="googlebot" content=")[^"]*(")/i, `$1${robots}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/i, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/i, `$1${t}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/i, `$1${d}$2`)
    .replace(/(<meta name="twitter:url" content=")[^"]*(")/i, `$1${url}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/i, `$1${t}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/i, `$1${d}$2`)
    .replace("<!-- seo:jsonld -->", jsonLd);
  // Página noindex (app, 404) não aponta canônica: o Google recebe um sinal só.
  out = meta.index
    ? out.replace(/(<link rel="canonical" href=")[^"]*(")/i, `$1${url}$2`)
    : out.replace(/[ \t]*<link rel="canonical" href="[^"]*"\s*\/?>\r?\n?/i, "");
  return { html: out, status };
}
