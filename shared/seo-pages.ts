// Páginas públicas do domínio principal (lowfy.com.br): título, descrição e indexação.
// Usado pelo servidor (HTML já sai certo, sem JavaScript) e pelo navegador (SEO.tsx),
// para os dois nunca divergirem. Qualquer rota fora daqui é noindex e sem canônica.
// Título até ~60 caracteres e descrição até ~155: é o que o Google mostra sem cortar.

export const SITE = "https://lowfy.com.br";
export const OG_IMAGE = `${SITE}/og-image.png`;

export interface PublicPage {
  title: string;
  description: string;
}

export const DEFAULT_DESC =
  "Plataforma de marketing digital com IA: crie criativos, copies, narrações e vídeos, com PLRs, cursos, clonador de páginas e ferramentas premium.";

export const PUBLIC_PAGES: Record<string, PublicPage> = {
  "/": { title: "Lowfy - Plataforma de Marketing Digital com IA e PLR", description: DEFAULT_DESC },
  "/login": { title: "Entrar na Lowfy | Plataforma de Marketing Digital", description: "Acesse sua conta Lowfy e use o Estúdio IA, PLRs, cursos, clonador de páginas e todas as ferramentas premium de marketing digital." },
  "/assinatura/checkout": { title: "Assine a Lowfy | Planos da Plataforma de Marketing Digital", description: "Assine a Lowfy e tenha acesso ao Estúdio IA, PLRs, cursos, clonador de páginas, templates e ferramentas premium de marketing digital." },
  "/termos": { title: "Termos de Uso | Lowfy", description: "Termos de uso da Lowfy: assinatura e pagamentos, garantia de 7 dias com reembolso de 100%, marketplace e comissões, afiliados, uso aceitável e cancelamento." },
  "/privacidade": { title: "Política de Privacidade | Lowfy", description: "Política de privacidade da Lowfy: que dados coletamos, como usamos e protegemos, cookies, LGPD e como pedir acesso, correção ou exclusão dos seus dados." },
  "/licenca-plr": { title: "Licença de Uso dos PLRs | Lowfy", description: "Licença dos PLRs da Lowfy: o que você pode e o que não pode fazer com os produtos, revenda em marketplace, garantias e responsabilidades de quem usa." },
  "/direitos-autorais": { title: "Direitos Autorais | Lowfy", description: "Direitos autorais na Lowfy: propriedade intelectual, restrições de uso, garantias sobre PLR, Lei 9.610/98 e como denunciar uma violação de conteúdo." },
};

export const ROBOTS_INDEX = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const ROBOTS_NOINDEX = "noindex, follow";

/** Caminho sem barra no final ("/login/" → "/login"). */
export function normalizeSeoPath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") || "/" : path;
}

export function publicPageFor(path: string): PublicPage | undefined {
  return PUBLIC_PAGES[normalizeSeoPath(path)];
}
