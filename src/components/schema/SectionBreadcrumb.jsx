// Server component: BreadcrumbList (Home > Section) for top-level section pages.
// Detail pages build their own three-level breadcrumbs.
import { safeJsonLd } from '@/lib/content-contract/structured-data';
import { sectionBreadcrumbJsonLd } from '@/lib/public/collection-jsonld';

export default function SectionBreadcrumb({ path, name }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(sectionBreadcrumbJsonLd({ path, name })) }}
    />
  );
}
