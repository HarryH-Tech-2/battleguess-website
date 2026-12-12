import { useParams } from 'react-router-dom';
import { isTranslated, languagePath } from '../../data/localizedRoutes';
import { SITE_URL } from '../../utils/schema';
import { useEffect } from 'react';
import {
  buildWebPageJsonLd,
  creatorJsonLd,
  organizationJsonLd,
  websiteJsonLd,
  type WebPageType,
} from '../../utils/schema';

interface SEOHeadProps {
  title: string;
  description: string;
  canonical: string;
  path?: string;
  /** Page-specific entities (Article, ItemList, BreadcrumbList, ...). */
  jsonLd?: object | object[];
  ogImage?: string;
  robots?: string;
  /** Schema.org type of the page entity itself. Defaults to WebPage. */
  pageType?: WebPageType;
  /** Human-readable page name; defaults to the title without the site suffix. */
  pageName?: string;
  /** Extra properties merged into the page entity (e.g. mainEntity). */
  pageExtra?: Record<string, unknown>;
  datePublished?: string;
  dateModified?: string;
  /** CSS selectors for a SpeakableSpecification on this page. */
  speakable?: string[];
}

function setMetaTag(property: string, content: string, isProperty = false) {
  const attr = isProperty ? 'property' : 'name';
  let tag = document.querySelector(`meta[${attr}="${property}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, property);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

export function SEOHead({
  title,
  description,
  canonical: original,
  path,
  jsonLd,
  ogImage,
  robots = 'index, follow',
  pageType,
  pageName,
  pageExtra,
  datePublished,
  dateModified,
  speakable,
}: SEOHeadProps) {
  const { lang } = useParams();
  const language = lang === 'fr' || lang === 'es' ? lang : 'en';
  const translated = !!path && isTranslated(path) && !robots.includes('noindex');
  const canonical = translated ? SITE_URL + languagePath(path, language) : original;
  useEffect(() => {
    document.title = title;

    setMetaTag('description', description);
    setMetaTag('robots', lang && !translated ? 'noindex, follow' : robots);
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:url', canonical, true);
    setMetaTag('twitter:title', title);
    setMetaTag('twitter:description', description);
    setMetaTag('twitter:url', canonical);

    if (ogImage) {
      setMetaTag('og:image', ogImage, true);
      setMetaTag('twitter:image', ogImage);
    }

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;

    document.querySelectorAll('link[hreflang]').forEach(el => el.remove());
    if (translated) {
      for (const code of ['en', 'fr', 'es', 'x-default']) {
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = code;
        link.href = SITE_URL + languagePath(path, code === 'x-default' ? 'en' : code);
        document.head.appendChild(link);
      }
    }

    // JSON-LD: one page entity whose name/url match this page, the site-wide
    // Organization / WebSite / creator entities, then page-specific items.
    document.querySelectorAll('.seo-jsonld').forEach(el => el.remove());
    const pageEntity = buildWebPageJsonLd({
      type: pageType,
      name: pageName,
      title,
      description,
      canonical,
      datePublished,
      dateModified,
      speakable,
      extra: pageExtra,
    });
    const pageItems = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
    const items = [{ ...pageEntity, inLanguage: translated ? language : 'en' }, websiteJsonLd, organizationJsonLd, creatorJsonLd, ...pageItems];
    items.forEach((item, index) => {
      const script = document.createElement('script');
      script.className = 'seo-jsonld';
      script.id = `seo-jsonld-${index}`;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(item);
      document.head.appendChild(script);
    });

    return () => {
      document.querySelectorAll('.seo-jsonld').forEach(el => el.remove());
    };
  }, [
    path, lang, language, translated,
    title,
    description,
    canonical,
    jsonLd,
    ogImage,
    robots,
    pageType,
    pageName,
    pageExtra,
    datePublished,
    dateModified,
    speakable,
  ]);

  return null;
}
