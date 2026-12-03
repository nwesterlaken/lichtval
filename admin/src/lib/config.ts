/**
 * Site configuration (lichtval.config.json in the repository root) and the
 * places where content lives. The paths match the Eleventy theme.
 */

import siteConfig from '../../../lichtval.config.json' with { type: 'json' };

export type Language = 'en' | 'nl';

export const config = {
  url: String(siteConfig.url || '').replace(/\/$/, ''),
  language: (siteConfig.language === 'nl' ? 'nl' : 'en') as Language,
  repo: {
    owner: siteConfig.repo.owner,
    name: siteConfig.repo.name,
    branch: siteConfig.repo.branch || 'main',
  },
};

export const paths = {
  series: 'content/series',
  images: 'content/images',
  order: 'content/_data/order.json',
  settings: 'content/_data/settings.json',
  pages: 'content/pages',
};

/** Addresses the site itself uses; no series or page may take them. */
export const reservedSlugs = ['img', 'assets', 'fonts', 'favicon', 'sitemap', 'robots', '404', 'admin', 'api'];

/** Markdown stores image paths as the site sees them: /images/... */
export const toRepoPath = (sitePath: string) => `content${sitePath}`;
export const toSitePath = (repoPath: string) => repoPath.replace(/^content/, '');

export const choices = {
  home_layout: ['archive', 'rows', 'masonry', 'grid', 'list'],
  series_layout: ['story', 'pairs', 'masonry', 'grid'],
  theme: ['light', 'warm', 'dark'],
  typography: ['classic', 'modern', 'editorial', 'geometric', 'timeless', 'warm'],
} as const;

export type ChoiceField = keyof typeof choices;
