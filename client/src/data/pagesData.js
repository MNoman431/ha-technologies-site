// Content for the Company pages (captured from hatechnologies.net). UI lives in pages/ + components/page/.

export const expertise = {
  title: 'One brief.\nThe right expertise.',
  aside: 'The customer-facing experience and the systems behind it should work together.',
  items: [
    { icon: 'code', title: 'Engineering', text: 'Software, websites, mobile experiences and the integrations behind them.' },
    { icon: 'megaphone', title: 'Marketing', text: 'Search, campaigns, content and measurement grounded in the customer journey.' },
    { icon: 'palette', title: 'Creative production', text: 'Brand identity, design, video and animation with a consistent direction.' },
    { icon: 'brain', title: 'Artificial intelligence', text: 'Bounded AI use cases, automation and knowledge tools with human oversight.' },
  ],
}

export const aboutPage = {
  hero: {
    title: 'Technology. Creativity. One shared ambition.',
    body: 'Meet HA Technologies, connecting software engineering, marketing, creative production and AI around real business challenges.',
    cta: { label: 'Explore our expertise', href: '/services/' },
  },
  intro: {
    eyebrow: 'Who we are',
    title: 'Good technology starts with understanding people.',
    body: 'Your business doesn’t operate in silos. Neither should your agency. We bring software engineers, marketing strategists and creative thinkers together to solve the whole problem.',
    note: 'Based in Islamabad. Working with ambitious businesses across Pakistan and beyond.',
  },
  whole: {
    eyebrow: 'Our approach',
    title: 'Solve the whole problem.',
    paragraphs: [
      'HA Technologies brings AI, marketing and software engineering together. We start with how your business works and what your customers need, then connect strategy, creative work and technology around those priorities.',
      'Our ambition is practical: deliver work that your team can use, explain the decisions behind it and create a clear foundation for the next stage. Honesty, commitment and shared responsibility shape the relationship from the first conversation.',
    ],
  },
}

export const teamPage = {
  hero: {
    title: 'Different expertise. A shared standard.',
    body: 'Meet the leadership and disciplines behind HA Technologies, with a commitment to continued learning and collaborative delivery.',
    cta: { label: 'Explore our expertise', href: '/services/' },
  },
  groups: [
    {
      id: 'leadership',
      title: 'Meet the leadership team.',
      aside: 'Different perspectives, connected expertise and a shared commitment to the work. Get to know the people behind HA Technologies.',
      large: true,
      people: [
        ['Husnain Ali', 'Founder/Chairperson'], ['Zulqarnain Ali', 'Managing Director'], ['Adil Ali', 'Director'],
        ['Mujahid Ullah Baber', 'COO'], ['Subhan Awais', 'Chief Marketing Officer'], ['Momin', 'VP - Global Markets'],
        ['Murshid', 'VP - UK Market'],
      ],
    },
    {
      id: 'leads',
      title: 'Our managers & leads.',
      people: [
        ['Muhammad Hassan', 'Operations Manager (RCM)'], ['Atif Ali', 'Full Stack Developer (Team Lead)'],
        ['Imran Ahmed', 'Project Manager'], ['Jalal Niazi', 'SEO Manager (Team Lead)'],
        ['Nabeel Pervaiz', 'Production Head'], ['Shanzeh Ashfaq', 'HR'],
      ],
    },
    {
      id: 'team',
      title: 'Meet our team.',
      people: [
        ['Nimra Buksheesh', 'HR Assistant'], ['Ahmed Waheed', 'SEO Executive'], ['Muhammad Sohaib', 'SEO Assistant'],
        ['Aqib Zulifqar', 'SEO Assistant'], ['Abdullah Arif', 'Video Editor'], ['Obaid Raza', 'Video Editor'],
        ['Anas Nadeem Malik', 'Graphic Designer'], ['Abdul Ahad Khan', 'Graphic Designer'],
        ['Farwa Hussain', 'Junior Graphic Designer'], ['Ahsan Sattar', 'Social Media Associate'],
        ['Iqra Munawar', 'Social Media Associate'], ['Anum Fayyaz', 'Business Development Representative'],
        ['Aasam Bin Arif', 'Production Assistant'], ['Waleed Ahmed', 'Web Development'], ['Uzair ul Hassan', 'Web Development'],
        ['Urooba Waheed', 'Web Development'], ['Sawaira Javed', 'Web Development'], ['Faiza Sajid', 'Web Development'],
        ['Fatima Ashraf', 'Web Development'], ['Muskan Malik', 'Software Development'],
        ['Shahriyar Khan', 'Software Development'], ['Ihtisham ul Haq', 'Software Development'], ['Ahmed Qutab', 'SEO'],
        ['Abdul Wasay', 'SEO'], ['Abdul Hannan', 'Social Media'], ['Naqash Naseeb', 'Social Media'],
        ['Madiha Imdad', 'HR'], ['Rimsha Rauf', 'HR'],
      ],
    },
  ],
  learning: {
    eyebrow: 'Growing together',
    title: 'Learning is part of the job.',
    body: 'Technology and customer expectations keep changing. Our approach to professional development combines continued training, shared knowledge and collaboration across disciplines. Engineers, project managers, SEO leads, designers and production specialists bring their expertise into a common brief.',
  },
}

export const careersPage = {
  hero: {
    title: 'Do meaningful work. Keep growing.',
    body: 'Explore job openings, career disciplines and submit a CV-link application to HA Technologies in Islamabad.',
    cta: { label: 'Explore job openings', href: '/careers/#job-openings' },
  },
  culture: {
    eyebrow: 'Life at HA Technologies',
    title: 'A place to contribute.\nA place to develop.',
    aside: 'Happiness, work-life balance and professional development are central to the way we work together.',
    items: [
      { icon: 'users', title: 'People matter', text: 'A strong team starts with respect for the people doing the work. We value thoughtful collaboration and a healthy approach to professional growth.' },
      { icon: 'sparkles', title: 'Keep learning', text: 'Bring curiosity and a willingness to improve. Learn from colleagues across marketing, creative work, technology and project delivery.' },
      { icon: 'target', title: 'Own your contribution', text: 'Work in focused teams, understand the brief and take responsibility for the quality and clarity of what you deliver.' },
    ],
  },
  disciplines: {
    eyebrow: 'Career disciplines',
    title: 'Where could you\ncontribute?',
    aside: 'These are disciplines featured on our careers page, not confirmed current vacancies. Contact our team to ask about availability and application requirements.',
    items: [
      'Paid media & Meta Ads', 'Graphic design', 'Social media management', 'Business development',
      'SEO & link building', 'Videography & editing', 'Project management',
    ],
  },
  openings: {
    title: 'Job openings',
    empty: 'No confirmed openings are listed right now. You can send a general application for a discipline that matches your experience.',
    cta: { label: 'Send a general application', href: '#career-application' },
    steps: [
      { title: 'Apply', text: 'Share your CV, portfolio and preferred discipline.' },
      { title: 'Review', text: 'Our team reviews applications against suitable opportunities.' },
      { title: 'Conversation', text: 'Shortlisted applicants are contacted to discuss the role.' },
      { title: 'Next steps', text: 'Role-specific assessments and offer details are shared directly.' },
    ],
  },
  application: {
    eyebrow: 'Apply',
    title: 'Apply for a job position.',
    body: 'Share your experience, the work you are proud of and the discipline you would like to join.',
    note: 'General applications are welcome, but do not indicate a confirmed vacancy. Our team will contact you if there is a suitable opportunity.',
    privacy: 'Use a view-only CV or portfolio link. Please do not send identity documents, bank details or confidential client work.',
  },
}

export const historyPage = {
  hero: {
    title: 'One brand, built twice as strong.',
    body: 'Explore the story of HA Technologies, founded by Husnain Ali, grown through focused web ventures and scaled back into a multidisciplinary technology company.',
    cta: { label: 'Explore our expertise', href: '/services/' },
  },
  timeline: {
    eyebrow: 'Our story',
    title: 'A foundation that\nstill guides us.',
    aside: 'Our history is a story of growing capabilities and wider partnerships, grounded in the original principles of honesty and commitment.',
    steps: [
      { title: 'The HA Technologies beginnings', text: 'Founder Husnain Ali started the company as HA Technologies, built on the pillars of honesty and commitment.' },
      { title: 'Focused sub-projects', text: 'To sharpen the craft, the team spun off focused web ventures, including Weaving Web and Weblicious, delivering dedicated web and digital work.' },
      { title: 'Back to one brand', text: 'The experience gained across the sub-projects came home. HA Technologies returned as the main brand, scaled with wider capabilities and a bigger team.' },
      { title: 'Connected expertise today', text: 'Software engineering, marketing, creative production and AI now come together around one business brief, with offices in Islamabad, New York and Dubai.' },
    ],
  },
}

// Live case-study detail pages are not built yet; `href` values are the live site's paths (placeholder routes).
export const caseStudies = [
  { id: 'em-en-caffe', category: 'SEO · Restaurant & hospitality', title: 'Organic discovery for EM EN Caffe.', summary: '1.2K+ estimated monthly organic visits and top-ten positions for all 10 final tracked keywords. 290+ website-wide bookings, not attributed to SEO.', href: '/em-en-caffe-seo-case-study/' },
  { id: 'ipal-clinic', category: 'SEO · Healthcare & aesthetics', title: 'Stronger search visibility for IPAL Clinic.', summary: '224.1% growth in estimated organic traffic and top-six reported positions for all 14 priority keywords.', href: '/ipal-clinic-seo-case-study/' },
  { id: 'jns-education', category: 'SEO · Education consultancy', title: 'International SEO growth for JNS Education.', summary: '30.6% organic traffic growth, 24 number-one rankings and 761 organic-attributed leads across Pakistan and the Middle East.', href: '/jns-education-international-seo-case-study/' },
  { id: 'the-dome', category: 'SEO · Restaurant & hospitality', title: 'Organic visibility from scratch for The Dome.', summary: 'From zero organic traffic to 4.2K monthly visits, six number-one rankings and 860+ website reservations in five months.', href: '/the-dome-seo-case-study/' },
  { id: 'batik', category: 'Digital marketing · Ecommerce', title: 'A stronger digital presence for BATIK.', summary: 'Connecting a fashion brand with its audience through a focused digital strategy.', href: '/batik-digital-brand-growth-ecommerce-success/' },
  { id: 'water-quality', category: 'Software engineering · Public sector', title: 'Better data. Safer water. Real impact.', summary: 'A water quality management information system for PHED KPK and UNOPS.', href: '/water-quality-mis-phed-kpk-unops/' },
  { id: 'clean-green', category: 'Digital transformation · Government', title: 'Technology for a cleaner, greener Pakistan.', summary: 'A nationwide digital initiative that puts environmental progress within reach.', href: '/clean-green-pakistan-nationwide-digital-transformation/' },
]

export const caseStudiesPage = {
  hero: {
    title: 'The challenge. The approach. The work.',
    body: 'Explore HA Technologies projects for EM EN Caffe, IPAL Clinic, JNS Education, The Dome, BATIK and public-sector initiatives, connecting business context to delivery.',
    cta: { label: 'Explore our expertise', href: '/services/' },
  },
  intro: {
    eyebrow: 'Selected work',
    title: 'Start with the context.',
    body: 'From a fashion brand’s digital presence to public-sector information systems, each project calls for a different mix of expertise. These selected projects explain where marketing, software and digital transformation meet a real organizational need.',
  },
  grid: { eyebrow: 'Case studies', title: 'Real challenges.\nMeaningful outcomes.' },
  method: {
    eyebrow: 'How we report',
    title: 'Understand. Connect. Deliver.',
    aside: 'Project outcomes depend on scope and context. A useful case study explains the problem and the work, rather than promising the same result for every business.',
    steps: [
      { title: 'The brief', text: 'Understand users, stakeholders and the operational challenge.' },
      { title: 'The approach', text: 'Connect the relevant disciplines and define the deliverables.' },
      { title: 'The delivery', text: 'Review the work against the agreed requirements.' },
      { title: 'Your next step', text: 'Bring your own challenge and explore a project-specific plan.' },
    ],
  },
}

export const clientsPage = {
  hero: {
    title: 'Partnerships built around progress.',
    body: 'Explore the businesses and organizations that have worked with HA Technologies across commercial, public-sector and development projects.',
    cta: { label: 'Explore our expertise', href: '/services/' },
  },
  trust: 'Trusted by ambitious businesses. Built on lasting partnerships.',
  reach: {
    eyebrow: 'Our reach',
    title: 'Delivered across 9 countries.',
    countries: ['Pakistan', 'Germany', 'UK', 'USA', 'Canada', 'KSA', 'UAE', 'Peru', 'France'],
    paragraphs: [
      'Our client community spans fashion and ecommerce, real estate, healthcare, hospitality, public-sector initiatives and development organizations. Each engagement starts with its own context, stakeholders and definition of success.',
      'A recognizable client name is only the beginning of the story. Explore selected work to understand the challenge, the service involved and the approach behind the delivery.',
    ],
  },
  work: { eyebrow: 'Selected work', title: 'Real challenges.\nMeaningful outcomes.', cta: { label: 'See our work', href: '/case-studies/' } },
}
