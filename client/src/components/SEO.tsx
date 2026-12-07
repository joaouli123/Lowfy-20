import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { SITE, OG_IMAGE, PUBLIC_PAGES, ROBOTS_INDEX, ROBOTS_NOINDEX, normalizeSeoPath } from '@shared/seo-pages';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  canonicalUrl?: string;
  noindex?: boolean;
}

const defaultMeta = {
  title: PUBLIC_PAGES['/'].title,
  description: PUBLIC_PAGES['/'].description,
  keywords: 'PLR, conteúdo digital, cursos online, ferramentas IA, marketing digital, ebooks, templates, automações',
  ogType: 'website',
  ogImage: OG_IMAGE,
};

export const seoConfig = {
  home: {
    title: PUBLIC_PAGES['/'].title,
    description: PUBLIC_PAGES['/'].description,
    canonical: 'https://lowfy.com.br/',
  },
  ferramentas: {
    title: '39 Ferramentas Premium Inclusas | Lowfy',
    description: 'Cancele Canva, Semrush e ChatGPT. Todas as ferramentas liberadas em um só lugar. IA para anúncios, editor de imagens, automações e muito mais.',
    canonical: 'https://lowfy.com.br/ai-tools',
  },
  clonador: {
    title: 'Clonador de Páginas | Lowfy',
    description: 'Copie qualquer página de vendas em segundos. Limpeza automática de pixel e scripts. Clone, edite e publique páginas profissionais instantaneamente.',
    canonical: 'https://lowfy.com.br/clonador',
  },
  plrs: {
    title: 'Biblioteca de PLR em 7 Idiomas | Lowfy',
    description: 'Produtos prontos em 7 idiomas para revenda. Baixe, edite e venda em Dólar, Euro ou Real. Milhares de PLRs com direitos de revenda.',
    canonical: 'https://lowfy.com.br/plrs',
  },
  planos: {
    title: 'Nossos Planos | Economize com a Lowfy',
    description: 'Economize mais de R$ 7.000/mês. Acesso imediato por R$ 99,90/mês ou R$ 360,90/ano. Cancele Canva, ChatGPT e dezenas de ferramentas.',
    canonical: 'https://lowfy.com.br/assinatura/checkout',
  },
  login: {
    title: 'Entrar na Plataforma | Lowfy',
    description: 'Já é assinante? Acesse seu painel e ferramentas aqui. Entre na sua conta Lowfy.',
    canonical: 'https://lowfy.com.br/login',
  },
  cursos: {
    title: 'Cursos Online de Marketing Digital | Lowfy',
    description: 'Aprenda marketing digital, tráfego pago, copywriting e vendas online. Cursos completos com certificado.',
    canonical: 'https://lowfy.com.br/courses',
  },
  presellBuilder: {
    title: 'Criador de Páginas Pre-Sell | Lowfy',
    description: 'Crie páginas de pré-venda profissionais sem código. Editor visual intuitivo com templates prontos.',
    canonical: 'https://lowfy.com.br/presell-builder',
  },
  marketplace: {
    title: 'Marketplace de Produtos Digitais | Lowfy',
    description: 'Compre e venda produtos digitais. Marketplace com sistema de afiliados e comissões.',
    canonical: 'https://lowfy.com.br/marketplace',
  },
  timeline: {
    title: 'Comunidade Lowfy | Timeline',
    description: 'Conecte-se com outros empreendedores digitais. Compartilhe experiências, dúvidas e conquistas.',
    canonical: 'https://lowfy.com.br/timeline',
  },
  forum: {
    title: 'Fórum de Marketing Digital | Lowfy',
    description: 'Tire dúvidas, compartilhe estratégias e aprenda com a comunidade Lowfy.',
    canonical: 'https://lowfy.com.br/forum',
  },
  plugins: {
    title: 'Plugins WordPress Premium | Lowfy',
    description: 'Plugins WordPress profissionais para seu site. Elementor, WooCommerce, SEO e mais.',
    canonical: 'https://lowfy.com.br/plugins',
  },
  templates: {
    title: 'Templates e Modelos Prontos | Lowfy',
    description: 'Templates profissionais para landing pages, emails e redes sociais.',
    canonical: 'https://lowfy.com.br/templates',
  },
  automacoes: {
    title: 'Automações N8N Prontas | Lowfy',
    description: 'Modelos de automação N8N prontos para usar. Integre ferramentas e automatize seu negócio.',
    canonical: 'https://lowfy.com.br/modelos-n8n',
  },
  suporte: {
    title: 'Suporte ao Cliente | Lowfy',
    description: 'Precisa de ajuda? Entre em contato com nosso suporte.',
    canonical: 'https://lowfy.com.br/support',
  },
  afiliados: {
    title: 'Programa de Afiliados | Lowfy',
    description: 'Ganhe 50% de comissão recorrente indicando a Lowfy. Programa de afiliados com pagamentos semanais.',
    canonical: 'https://lowfy.com.br/referrals',
  },
  perfil: {
    title: 'Meu Perfil | Lowfy',
    description: 'Gerencie seu perfil, configurações e preferências na plataforma Lowfy.',
    canonical: 'https://lowfy.com.br/profile',
  },
};

// og:image relativo não abre no WhatsApp/Facebook/LinkedIn: sempre URL completa.
const absoluteUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : `${SITE}${u.startsWith('/') ? '' : '/'}${u}`);

/**
 * Metatags no navegador. Segue a mesma regra do servidor (shared/seo-pages.ts):
 * só as páginas públicas da lista são indexáveis, com título/descrição/canônica fixos;
 * o resto (área logada, admin, 404) fica noindex e sem canônica, mesmo que a página
 * passe título ou canonicalUrl próprios.
 */
export function SEO({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  ogType = 'website',
  canonicalUrl,
  noindex = false,
}: SEOProps) {
  const [location] = useLocation();

  useEffect(() => {
    const path = normalizeSeoPath(window.location.pathname);
    const publicPage = PUBLIC_PAGES[path];
    const indexable = !!publicPage && !noindex;

    const pageTitle = publicPage?.title || title || defaultMeta.title;
    const pageDescription = publicPage?.description || description || defaultMeta.description;
    const shareTitle = publicPage?.title || ogTitle || pageTitle;
    const shareDescription = publicPage?.description || ogDescription || pageDescription;
    const image = absoluteUrl(ogImage || defaultMeta.ogImage);
    document.title = pageTitle;

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, property = false) => {
      const attribute = property ? 'property' : 'name';
      let tag = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
      
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
      }
      
      tag.content = content;
    };

    // Standard meta tags
    updateMetaTag('description', pageDescription);
    updateMetaTag('keywords', keywords || defaultMeta.keywords);

    // Open Graph tags
    updateMetaTag('og:title', shareTitle, true);
    updateMetaTag('og:description', shareDescription, true);
    updateMetaTag('og:image', image, true);
    updateMetaTag('og:type', ogType, true);
    
    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', shareTitle);
    updateMetaTag('twitter:description', shareDescription);
    updateMetaTag('twitter:image', image);

    // Canonical URL: só em página indexável, e sempre a do domínio principal.
    let linkTag = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (indexable) {
      if (!linkTag) {
        linkTag = document.createElement('link');
        linkTag.rel = 'canonical';
        document.head.appendChild(linkTag);
      }
      linkTag.href = `${SITE}${path}`;
    } else if (linkTag) {
      linkTag.remove();
    }
    updateMetaTag('og:url', `${SITE}${path}`, true);
    updateMetaTag('twitter:url', `${SITE}${path}`);

    // Robots meta tag
    const robots = indexable ? ROBOTS_INDEX : ROBOTS_NOINDEX;
    updateMetaTag('robots', robots);
    updateMetaTag('googlebot', robots);
  }, [location, title, description, keywords, ogTitle, ogDescription, ogImage, ogType, canonicalUrl, noindex]);

  return null;
}
