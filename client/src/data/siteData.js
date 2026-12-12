// Global site config + navigation + footer. Content for page sections lives in contentData.js.

export const site = {
  name: 'HA Technologies',
  tagline: 'Technology. Creativity. Growth.',
  description: 'Software, marketing and AI expertise connected around your business.',
  email: 'info@hatechnologies.net',
  phone: '+92 (301) 1111 192',
  phoneHref: 'tel:+923011111192',
}

export const offices = [
  {
    city: 'Islamabad',
    label: 'Pakistan office',
    address: 'Third Floor, Yasin Plaza, G 7/3 Blue Area',
    phone: '+92 (301) 1111 192',
    phoneHref: 'tel:+923011111192',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Yasin+Plaza+Blue+Area+Islamabad',
  },
  {
    city: 'New York',
    label: 'US office',
    address: '295 Madison Avenue, 12th Floor',
    phone: '+1 (929) 603-7073',
    phoneHref: 'tel:+19296037073',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=295+Madison+Avenue+New+York',
  },
  {
    city: 'Dubai',
    label: 'UAE office',
    address: 'Business Venue Building, Excellence Plus - Umm Hurair Rd - Oud Metha - Dubai - United Arab Emirates',
    phone: '+971 56 830 7078',
    phoneHref: 'tel:+971568307078',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Business+Venue+Building+Oud+Metha+Dubai',
  },
]

export const footerColumns = [
  {
    title: 'Company',
    links: [
      { label: 'About HA Technologies', href: '/about-us/' },
      { label: 'Team', href: '/team/' },
      { label: 'Our History', href: '/our-history/' },
      { label: 'Case studies', href: '/case-studies/' },
      { label: 'Our work', href: '/case-studies/' },
      { label: 'Our clients', href: '/our-clients/' },
      { label: 'Industries', href: '#industries' },
      { label: 'Careers', href: '/careers/' },
      { label: 'Contact us', href: '#contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Digital marketing', href: '/digital-marketing-agency-pakistan/' },
      { label: 'Software development', href: '/software-development-company-pakistan/' },
      { label: 'Web development', href: '/web-development-services/' },
      { label: 'AI transformation', href: '/ai-services/' },
      { label: 'Cloud & DevOps', href: '/cloud-services/' },
      { label: 'All services', href: '/services/' },
    ],
  },
  {
    title: 'Products & resources',
    links: [
      { label: 'CRM', href: '/products/crm/' },
      { label: 'Real Estate ERP', href: '/real-estate-erp/' },
      { label: 'Our products', href: '/products/' },
      { label: 'Blog', href: '/blog/' },
      { label: 'Top agency guides', href: '#' },
      { label: 'Case studies', href: '/case-studies/' },
      { label: 'Resources', href: '/resources/' },
      { label: 'Client support', href: '/client-support/' },
    ],
  },
]

export const legalLinks = [
  { label: 'Privacy policy', href: '#' },
  { label: 'Terms & conditions', href: '#' },
]

export const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/ha-technologies/' },
  { label: 'Facebook', href: 'https://www.facebook.com/hatechnologies' },
  { label: 'Instagram', href: 'https://www.instagram.com/hatechnologies/' },
]
