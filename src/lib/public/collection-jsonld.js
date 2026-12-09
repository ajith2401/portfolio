// CollectionPage + ItemList JSON-LD for list pages (/quill, /devfolio). It must describe exactly the items
// the page shows, in order (Google: structured data must represent the visible content).
import { SITE } from './profile-faq.js';

/**
 * @param {{ path: string, name: string, description: string, items: { path: string, name: string }[], about?: string }} p
 */
export function buildCollectionJsonLd({ path, name, description, items, about }) {
  const url = `${SITE}${path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    url,
    name,
    description,
    isPartOf: { '@id': `${SITE}/#website` },
    author: { '@id': `${SITE}/#ajithkumar` },
    ...(about ? { about } : {}),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE}${it.path}`,
        name: it.name,
      })),
    },
  };
}

/** BreadcrumbList for a top-level section page: Home > name. */
export function sectionBreadcrumbJsonLd({ path, name }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${SITE}${path}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name, item: `${SITE}${path}` },
    ],
  };
}
