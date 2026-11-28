import { createFileRoute } from '@tanstack/react-router';
import { SettingsPage } from '@/components/sheild/pages';
export const Route = createFileRoute('/settings')({
  head: () => ({ meta: [{ title: 'SHEild — Your preferences' }, { name: 'description', content: 'Choose your language, trusted contacts, secret calculator PIN and high-contrast preferences.' }, { property: 'og:title', content: 'SHEild — Your preferences' }, { property: 'og:description', content: 'Your safety, your choices.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: SettingsPage,
});