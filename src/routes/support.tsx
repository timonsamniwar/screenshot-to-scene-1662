import { createFileRoute } from '@tanstack/react-router';
import { SupportPage } from '@/components/sheild/pages';
export const Route = createFileRoute('/support')({
  head: () => ({ meta: [{ title: 'SHEild — Local support' }, { name: 'description', content: 'Reach India’s women’s helplines and learn about medical, legal, shelter and counselling support at One Stop Centres.' }, { property: 'og:title', content: 'SHEild — Local support' }, { property: 'og:description', content: 'A helping hand when you need one.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: SupportPage,
});