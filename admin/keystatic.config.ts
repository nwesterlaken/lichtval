// Keystatic edits the text pages (content/pages) and provides the GitHub
// login. Series, photos and settings have their own pages in this admin.
import { config as keystaticConfig, collection, fields } from '@keystatic/core';
import { createElement } from 'react';
import { config } from './src/lib/config.ts';

const nl = config.language === 'nl';
const local = import.meta.env.PUBLIC_LICHTVAL_STORAGE === 'local';

export default keystaticConfig({
  locale: nl ? 'nl-NL' : 'en-US',
  storage: local ? { kind: 'local' } : { kind: 'github', repo: { owner: config.repo.owner, name: config.repo.name } },
  ui: {
    brand: {
      name: 'Lichtval',
      mark: () =>
        createElement(
          'svg',
          { viewBox: '0 0 24 24', width: 22, height: 22, 'aria-hidden': true },
          createElement('circle', { cx: 12, cy: 12, r: 9, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }),
          createElement('circle', { cx: 12, cy: 12, r: 3.2, fill: 'currentColor' })
        ),
    },
    // public/lichtval-extras.js adds the admin's own pages to this menu.
    navigation: { [nl ? 'Site' : 'Site']: ['pages'] },
  },
  collections: {
    pages: collection({
      label: nl ? "Pagina's" : 'Pages',
      slugField: 'title',
      path: 'content/pages/*',
      format: { frontmatter: 'yaml', contentField: 'body' },
      ...(config.url ? { previewUrl: `${config.url}/{slug}/` } : {}),
      schema: {
        title: fields.slug({
          name: { label: nl ? 'Titel' : 'Title' },
          slug: {
            label: nl ? 'Webadres' : 'Web address',
            description: nl
              ? 'Na publicatie niet meer wijzigen: oude links werken dan niet meer.'
              : 'Do not change it after publishing: old links would stop working.',
          },
        }),
        nav_order: fields.integer({
          label: nl ? 'Plaats in het menu' : 'Place in the menu',
          description: nl
            ? 'Leeg laten = niet in het menu. Een lager getal staat verder naar links.'
            : 'Leave empty to keep it out of the menu. A lower number is further to the left.',
          validation: { isRequired: false },
        }),
        body: fields.markdoc({ label: nl ? 'Tekst' : 'Text', extension: 'md' }),
      },
    }),
  },
});
