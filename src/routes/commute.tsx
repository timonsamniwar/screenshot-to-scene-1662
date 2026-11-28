import { createFileRoute } from '@tanstack/react-router';
import { CommutePage } from '@/components/sheild/pages';
export const Route = createFileRoute('/commute')({
  head: () => ({ meta: [{ title: 'SHEild — Safe commute' }, { name: 'description', content: 'Set a commute timer and track your journey with GPS and OpenStreetMap.' }, { property: 'og:title', content: 'SHEild — Safe commute' }, { property: 'og:description', content: 'Plan your trip and check in safely with SHEild.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: CommutePage,
});