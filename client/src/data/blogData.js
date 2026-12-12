// Blog + resources config. Post content: data/blog/_index.json (list) and data/blog/<slug>.json (full post).
// Phase 2: GET /api/posts and GET /api/posts/:slug replace the JSON files (see services/api.js).

export const blogHub = {
  eyebrow: 'Ideas & perspectives',
  title: 'A fresh perspective.',
  intro: 'Perspectives on technology, marketing and the decisions shaping business.',
  pageSize: 12,
}

/** Post URLs mirror the live site: /tech-news/<slug>/ */
export const postPath = (slug) => `/tech-news/${slug}/`

/** "Discuss your next step" links at the end of posts, mapped to our service pages. */
export const relatedServiceLinks = {
  'Google Ads services': '/google-ads-services/',
  'AI marketing': '/ai-marketing-agency/',
  'SEO services': '/best-seo-services-in-pakistan/',
  'Software development': '/software-development-company-pakistan/',
  'Digital marketing': '/digital-marketing-agency-pakistan/',
  'ERP services': '/erp-services-pakistan/',
  'SaaS development': '/saas-development-services/',
}

export const resourcesPage = {
  eyebrow: 'HA Technologies · Resources',
  title: 'A better-informed next move.',
  intro: 'Explore ideas, see our work and find the right conversation for your business.',
  cards: [
    { label: 'Blog', description: 'Perspectives on technology, marketing and the decisions shaping business.', href: '/blog/' },
    { label: 'Case studies', description: 'Explore the projects and challenges behind our work.', href: '/case-studies/' },
    { label: 'Client support', description: 'Contact the team about your existing project or support requirements.', href: '/client-support/' },
  ],
}

export const supportPage = {
  eyebrow: 'Let’s connect',
  title: 'How can we help?',
  intro: 'Islamabad, New York and Dubai. Working with businesses across the world.',
}
