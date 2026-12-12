// Enquiry form configuration (4 steps: Services → Goals → Contact → Review).

export const formSteps = ['Services', 'Goals', 'Contact', 'Review']

export const serviceGroups = [
  { group: 'Grow', items: [
    { id: 'digital-marketing', label: 'Digital Marketing', icon: 'chart' },
    { id: 'seo', label: 'SEO', icon: 'search' },
    { id: 'google-ads', label: 'Google Ads', icon: 'sparkles' },
    { id: 'social-media', label: 'Social Media', icon: 'share' },
    { id: 'lead-generation', label: 'Lead Generation', icon: 'target' },
  ] },
  { group: 'Build', items: [
    { id: 'software', label: 'Software', icon: 'code' },
    { id: 'websites', label: 'Websites', icon: 'globe' },
    { id: 'ecommerce', label: 'Ecommerce', icon: 'cart' },
    { id: 'erp', label: 'ERP Systems', icon: 'boxes' },
  ] },
  { group: 'AI', items: [
    { id: 'ai-marketing', label: 'AI Marketing', icon: 'brain' },
    { id: 'ai-chatbots', label: 'AI Chatbots', icon: 'bot' },
  ] },
  { group: 'Create', items: [
    { id: 'graphic-design', label: 'Graphic Design', icon: 'palette' },
    { id: 'video-editing', label: 'Video Editing', icon: 'clapper' },
  ] },
]

export const allServices = serviceGroups.flatMap((g) => g.items)

// Service-specific "choose all that apply" questions shown on step 2.
const generic = [
  { id: 'outcome', label: 'What should this bring you?', options: ['More enquiries', 'Better efficiency', 'Online sales', 'Brand awareness', 'Not sure yet'] },
]
export const serviceQuestions = {
  'digital-marketing': [
    { id: 'channels', label: 'Which channels are you using now?', options: ['Nothing running yet', 'Social media posting', 'Meta ads', 'Google ads', 'SEO', 'Email or WhatsApp'] },
    { id: 'bring', label: 'What should marketing bring you?', options: ['Calls & WhatsApp leads', 'Website enquiries', 'Online sales', 'Brand awareness'] },
  ],
  seo: [
    { id: 'seo-state', label: 'Where is your SEO today?', options: ['No SEO yet', 'Some SEO done', 'Need an audit', 'Local search focus'] },
  ],
}
export const questionsFor = (id) => serviceQuestions[id] ?? generic

export const priorities = [
  'Generate more qualified leads', 'Increase online sales', 'Build brand awareness',
  'Improve operations or efficiency', 'Launch a new product or website', 'Not sure yet',
]
export const industryOptions = ['Real estate', 'Healthcare', 'Ecommerce', 'Banking & insurance', 'Food & beverages', 'Non-profit', 'Education', 'Other']
export const currencies = ['PKR', 'AED', 'USD', 'GBP']
export const budgets = ['To be discussed', 'Under 100K', '100K – 500K', '500K – 1M', '1M+']
export const startOptions = ['Flexible / to be discussed', 'As soon as possible', 'Within a month', 'In 1–3 months']
