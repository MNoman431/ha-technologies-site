// Primary navigation (structure captured from hatechnologies.net).
// `menu.type`: 'compact' = single list of links, 'mega' = grouped links with descriptions.
// Paths mirror the live site so they can become real pages/routes later.

const item = (label, href, description) => ({ label, href, description })

export const navItems = [
  { id: 'home', label: 'Home', href: '/' },
  {
    id: 'company',
    label: 'Company',
    href: '/about-us/',
    menu: {
      type: 'compact',
      items: [
        item('About us', '/about-us/'),
        item('Team', '/team/'),
        item('Careers', '/careers/'),
        item('Our History', '/our-history/'),
        item('Our Clients', '/our-clients/'),
        item('Case studies', '/case-studies/'),
      ],
    },
  },
  {
    id: 'services',
    label: 'Services',
    href: '/services/',
    menu: {
      type: 'mega',
      // Group headings are from the live site; which item sits in which group is inferred from item order.
      groups: [
        { title: 'Engineering', items: [
          item('Software Development', '/software-development-company-pakistan/', 'Custom software built around your operations'),
          item('Web Development', '/web-development-services/', 'Fast websites that turn visitors into leads'),
          item('SaaS Development', '/saas-development-services/', 'From product idea to a reliable platform'),
          item('App Development', '/app-development/', 'Mobile apps for customers and teams'),
          item('Ecommerce Development', '/ecommerce-development-services/', 'Online stores with a simpler checkout'),
          item('ERP Development', '/erp-services-pakistan/', 'One system for operations, people and data'),
        ] },
        { title: 'Marketing', items: [
          item('Digital Marketing', '/digital-marketing-agency-pakistan/', 'Channels connected to real outcomes'),
          item('SEO Services', '/best-seo-services-in-pakistan/', 'Get found by buyers already searching'),
          item('Social Media Marketing', '/social-media-marketing-agency/', 'Content and campaigns with a purpose'),
          item('Google Ads', '/google-ads-services/', 'Paid search focused on qualified leads'),
          item('Influencer Marketing', '/influencer-marketing-agency-pakistan/', 'Creator collaborations that fit your brand'),
          item('Content Marketing', '/content-marketing-services/', 'Content planned around buyer questions'),
        ] },
        { title: 'Creative', items: [
          item('Graphic Design', '/graphic-design-services-in-pakistan/', 'A clear, consistent visual identity'),
          item('Video Editing', '/video-editing-services-in-pakistan/', 'Raw footage shaped into a story'),
          item('Podcast Studio', '/podcast-studio-in-islamabad/', 'Studio-quality sound and video'),
          item('2D Animation', '/2d-animation-services/', 'Explainers told through motion'),
          item('3D Animation', '/3d-animation-services/', 'Show how your product works in 3D'),
          item('Corporate Video Production', '/corporate-video-production-service/', 'Business messages, professionally produced'),
        ] },
        { title: 'AI Solutions', items: [
          item('AI Transformation', '/ai-services/', 'Practical AI that removes repetitive work'),
          item('Generative AI', '/generative-ai/', 'Generative AI grounded in your knowledge'),
          item('AI Marketing', '/ai-marketing-agency/', 'AI-assisted marketing, people in charge'),
          item('AI Chatbot Development', '/ai-chatbot-development/', 'Chatbots that answer from your business'),
          item('AI Business Automation', '/ai-business-automation/', 'Automated handoffs between your tools'),
          item('AI Search Optimization', '/ai-search-optimization/', 'Be found and cited by AI answer engines'),
        ] },
        { title: 'Quality & Security', items: [
          item('Quality Assurance', '/quality-assurance/', 'Testing that catches risks before release'),
          item('Security Services', '/security/', 'Application and infrastructure risk reviews'),
          item('Penetration Testing', '/penetration-testing/', 'Attack-style testing within agreed scope'),
          item('Test Automation', '/test-automation/', 'Repeatable automated release checks'),
        ] },
        { title: 'Cloud & Infrastructure', items: [
          item('Cloud & DevOps', '/cloud-services/', 'Reliable cloud setup and deployment'),
          item('Web Hosting', '/web-hosting/', 'Hosting planned around your traffic'),
          item('IT Infrastructure', '/it-infrastructure/', 'Networks, access and dependable systems'),
          item('IT Services', '/it-services/', 'Ongoing IT support and priorities'),
        ] },
        { title: 'Transformation & Teams', items: [
          item('Digital Transformation', '/digital-transformation/', 'A practical roadmap from scattered tools'),
          item('Business Automation', '/automation/', 'Connect tools and cut repetitive handoffs'),
          item('Outsourcing Services', '/outsourcing-services/', 'Extra experts to keep delivery moving'),
          item('Dedicated Development Teams', '/dedicated-development-teams/', 'Engineers working inside your process'),
        ] },
        { title: 'Data & Analytics', items: [
          item('Data Analytics & Dashboards', '/data-analytics-dashboards/', 'Clear dashboards from scattered data'),
          item('Business Intelligence', '/business-intelligence/', 'Trusted numbers across the business'),
        ] },
      ],
    },
  },
  {
    id: 'product',
    label: 'Product',
    href: '/products/',
    menu: {
      type: 'compact',
      items: [
        item('Real Estate ERP', '/real-estate-erp/'),
        item('CRM', '/products/crm/'),
      ],
    },
  },
  { id: 'blog', label: 'Blog', href: '/blog/' },
  { id: 'resources', label: 'Resources', href: '/resources/' },
]

export const navCta = { label: 'Let’s talk', href: '/#quotation' }

/** Every internal path in the nav, de-duplicated — used to register placeholder routes. */
export const navPaths = (() => {
  const map = new Map()
  const add = (l) => l.href.startsWith('/') && !l.href.includes('#') && l.href !== '/' && map.set(l.href, l.label)
  for (const n of navItems) {
    add(n)
    n.menu?.items?.forEach(add)
    n.menu?.groups?.forEach((g) => g.items.forEach(add))
  }
  return [...map].map(([path, title]) => ({ path, title }))
})()
