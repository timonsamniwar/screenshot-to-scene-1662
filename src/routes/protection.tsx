import { createFileRoute } from '@tanstack/react-router';
import { ProtectionPage } from '@/components/sheild/pages';
export const Route = createFileRoute('/protection')({
  head: () => ({ meta: [{ title: 'SHEild — My protection' }, { name: 'description', content: 'Discreet calculator cover, voice triggers, SOS and on-device evidence tools.' }, { property: 'og:title', content: 'SHEild — My protection' }, { property: 'og:description', content: 'Your safety tools, on your terms.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: ProtectionPage,
});