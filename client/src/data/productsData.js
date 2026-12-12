// Product pages (Real Estate ERP, CRM) and the /products/ hub, captured from hatechnologies.net.
// Sections use the same block model as data/services/*.json so they render through ServiceSections.
// Note: the live pages deliberately avoid feature promises ("not a published feature list"), so this copy does too.

export const products = [
  {
    slug: 'real-estate-erp',
    path: '/real-estate-erp/',
    label: 'Real Estate ERP',
    metaTitle: 'Real Estate ERP | HA Technologies',
    eyebrow: 'Products · Real estate architecture & development',
    title: 'READ ERP. Your property business, connected.',
    intro: 'Bring property records, bookings, customer relationships and finance into a coordinated operational system designed for real estate.',
    cta: 'Discuss your requirements',
    hubSummary: 'Connect property management, bookings, finance, suppliers, people and customer relationships in a system built for real estate operations.',
    sections: [
      {
        kind: 'summary',
        title: 'One business. A clearer flow of information.',
        paragraphs: [
          'READ ERP is HA Technologies’ Real Estate Architecture and Development ERP. The original product brings information from different business functions into a centralized repository, with property management at its core.',
          'Discuss the modules, reporting requirements and configuration that suit your operations before agreeing your implementation.',
        ],
      },
      {
        kind: 'cards',
        eyebrow: 'Product modules',
        title: 'Connect the work behind every property transaction.',
        intro: 'These areas are described on the original READ ERP page. Exact functionality, integrations and deployment requirements are confirmed during consultation.',
        items: [
          { title: 'Property management', text: 'Organize property information and the everyday responsibilities of your real estate operations.' },
          { title: 'Bookings management', text: 'Coordinate property and unit bookings with a clearer record of availability and customer commitments.' },
          { title: 'Accounts & finance', text: 'Bring the financial information behind inflows, outflows and operational reporting into focus.' },
          { title: 'Human resource management', text: 'Support the structured management of people and the processes your employees work within.' },
          { title: 'Supplier management', text: 'Keep supplier information and relationships organized across your business.' },
          { title: 'Customer relationships', text: 'Connect customer information to the conversations and transactions that matter.' },
        ],
      },
      {
        kind: 'steps',
        eyebrow: 'Implementation',
        title: 'Map the business before configuring the system.',
        intro: 'Consultation, configuration, testing, user training and support are part of the original READ ERP delivery approach.',
        items: [
          { title: 'Discover', text: 'Map projects, users, existing data, reporting and module priorities.' },
          { title: 'Configure & test', text: 'Agree administrative settings and validate representative business workflows.' },
          { title: 'Train & introduce', text: 'Help users understand the selected modules and gather practical feedback.' },
          { title: 'Support & review', text: 'Review feedback, resolve issues and discuss future improvements.' },
        ],
      },
      {
        kind: 'text',
        title: 'Start with your requirements.',
        paragraphs: [
          'Tell us about your properties or projects, current systems, required modules, team size and migration needs. Deployment, licensing, pricing and support arrangements are scoped in your proposal rather than assumed.',
        ],
      },
    ],
  },
  {
    slug: 'crm',
    path: '/products/crm/',
    label: 'CRM',
    metaTitle: 'CRM for Your Sales Workflow | HA Technologies',
    eyebrow: 'Product consultation',
    title: 'CRM. Customer relationships, connected.',
    intro: 'When customer information lives across spreadsheets, inboxes and separate tools, the next conversation can be harder than it should be. Let’s explore the right CRM setup for your team.',
    cta: 'Discuss your sales process',
    hubSummary: 'Bring your sales process into focus. Discuss lead handling, follow-ups, customer records and the integrations your team needs before agreeing the product scope.',
    sections: [
      {
        kind: 'summary',
        eyebrow: 'Products · CRM',
        title: 'A clearer view of your next customer.',
        paragraphs: [
          'Looking to connect leads, follow-ups and customer information? Discuss your sales process with our team and explore a CRM approach that fits your business.',
          'Discover the right workflow before choosing the system.',
        ],
      },
      {
        kind: 'cards',
        eyebrow: 'Start with your workflow',
        title: 'What should your CRM help you do?',
        intro: 'These are areas to explore during discovery, not a published feature list. Availability, integrations, deployment and pricing are confirmed in your proposal.',
        items: [
          { title: 'Understand every relationship', text: 'Discuss the customer information, ownership rules and interaction history your team needs to keep together.' },
          { title: 'Keep the next step visible', text: 'Map lead capture, stages, assignments and follow-up responsibilities around your actual sales process.' },
          { title: 'See the business clearly', text: 'Define the reports, pipeline views and measures that help managers make useful decisions.' },
        ],
      },
      {
        kind: 'text',
        title: 'Make the first conversation useful.',
        paragraphs: [
          'Share your team size, current tools, sales stages, migration needs and preferred timeline. We will discuss the requirements and scope before recommending a solution. Include “CRM” in your project brief below.',
        ],
      },
    ],
  },
]

export const productsHub = {
  eyebrow: 'HA Technologies · Products',
  title: 'Products that start with your business.',
  intro: 'Explore READ Real Estate ERP and CRM with our team. Start with the customer journey, then define the workflows and tools your business needs.',
  listEyebrow: 'Real estate architecture & development',
  listTitle: 'Choose where to start.',
}

export const findProduct = (slug) => products.find((p) => p.slug === slug)
