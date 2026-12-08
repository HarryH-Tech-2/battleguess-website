import type { ReactNode } from 'react';
import { ContentNavbar } from './ContentNavbar';
import { Footer } from './Footer';
import { SEOHead } from './SEOHead';
import type { WebPageType } from '../../utils/schema';
import { BattleBackdrop, BattleBackdropSpacer } from './BattleBackdrop';

interface ContentLayoutProps {
  children: ReactNode;
  title: string;
  description: string;
  canonical: string;
  path?: string;
  jsonLd?: object | object[];
  robots?: string;
  pageType?: WebPageType;
  pageName?: string;
  pageExtra?: Record<string, unknown>;
  datePublished?: string;
  dateModified?: string;
  speakable?: string[];
}

export function ContentLayout({
  children,
  title,
  description,
  canonical,
  path,
  jsonLd,
  robots,
  pageType,
  pageName,
  pageExtra,
  datePublished,
  dateModified,
  speakable,
}: ContentLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col relative">
      <SEOHead
        title={title}
        description={description}
        canonical={canonical}
        path={path}
        jsonLd={jsonLd}
        robots={robots}
        pageType={pageType}
        pageName={pageName}
        pageExtra={pageExtra}
        datePublished={datePublished}
        dateModified={dateModified}
        speakable={speakable}
      />

      <div className="fixed inset-0 bg-field -z-10" />
      <BattleBackdrop variant="content" />

      <ContentNavbar />
      <BattleBackdropSpacer variant="content" />

      <main className="relative z-10 flex-1 container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl pt-2 pb-8 sm:pt-4 sm:pb-12">
        {children}
      </main>

      <footer className="relative mt-auto overflow-hidden bg-field-dark">
        <div className="relative">
          <Footer />
        </div>
      </footer>
    </div>
  );
}
