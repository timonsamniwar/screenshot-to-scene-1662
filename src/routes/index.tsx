import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from '@/components/sheild/pages';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'SHEild — Your safe space' },
    { name: 'description', content: 'Your everyday women’s safety companion. Plan a commute, reach emergency help and find local support.' },
    { property: 'og:title', content: 'SHEild — Your safe space' },
    { property: 'og:description', content: 'Safer journeys, discreet protection and a helping hand when you need it.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: OverviewPage,
});
