const crypto = require('node:crypto');

const COUNTRIES = {
  BD: {
    code: 'BD',
    name: 'Bangladesh',
    locale: 'en_BD',
    taxLabel: 'TIN / BIN / Tax ID',
    defaultHours: 'Sat – Thu: 9:00 AM – 7:00 PM'
  },
  US: {
    code: 'US',
    name: 'United States',
    locale: 'en_US',
    taxLabel: 'EIN / Tax ID',
    defaultHours: 'Mon – Fri: 9:00 AM – 5:00 PM'
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    locale: 'en_GB',
    taxLabel: 'VAT / Company UTR',
    defaultHours: 'Mon – Fri: 9:00 AM – 5:30 PM'
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    locale: 'en_CA',
    taxLabel: 'BN / GST Number',
    defaultHours: 'Mon – Fri: 9:00 AM – 5:00 PM'
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    locale: 'en_AU',
    taxLabel: 'ABN / ACN',
    defaultHours: 'Mon – Fri: 9:00 AM – 5:00 PM'
  },
  AE: {
    code: 'AE',
    name: 'United Arab Emirates',
    locale: 'en_AE',
    taxLabel: 'TRN / Tax ID',
    defaultHours: 'Sun – Thu: 9:00 AM – 6:00 PM'
  },
  SA: {
    code: 'SA',
    name: 'Saudi Arabia',
    locale: 'en_SA',
    taxLabel: 'CR / VAT Number',
    defaultHours: 'Sun – Thu: 9:00 AM – 6:00 PM'
  },
  IN: {
    code: 'IN',
    name: 'India',
    locale: 'en_IN',
    taxLabel: 'GSTIN / PAN',
    defaultHours: 'Mon – Sat: 9:30 AM – 6:30 PM'
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    locale: 'en_SG',
    taxLabel: 'UEN / GST Reg.',
    defaultHours: 'Mon – Fri: 9:00 AM – 6:00 PM'
  },
  MY: {
    code: 'MY',
    name: 'Malaysia',
    locale: 'en_MY',
    taxLabel: 'SSM / SST No.',
    defaultHours: 'Mon – Fri: 9:00 AM – 6:00 PM'
  },
  DE: {
    code: 'DE',
    name: 'Germany',
    locale: 'de_DE',
    taxLabel: 'USt-IdNr / Tax ID',
    defaultHours: 'Mon – Fri: 9:00 AM – 6:00 PM'
  },
  GLOBAL: {
    code: 'GLOBAL',
    name: 'International / Global',
    locale: 'en_US',
    taxLabel: 'EIN / Tax ID',
    defaultHours: 'Mon – Fri: 9:00 AM – 6:00 PM'
  }
};

const THEMES = {
  amber: {
    name: 'Warm Gold Executive',
    primary: '#b45309',
    primaryDark: '#78350f',
    primarySoft: '#fef3c7',
    accent: '#f59e0b',
    bg: '#fffdf7',
    surface: '#ffffff',
    surfaceAlt: '#fef9ec',
    text: '#1c1917',
    muted: '#57534e',
    border: 'rgba(180, 83, 9, 0.15)',
    heroGradient: 'linear-gradient(135deg, #451a03 0%, #92400e 52%, #d97706 100%)'
  },
  indigo: {
    name: 'Indigo Corporate',
    primary: '#4f46e5',
    primaryDark: '#312e81',
    primarySoft: '#e0e7ff',
    accent: '#06b6d4',
    bg: '#f8fafc',
    surface: '#ffffff',
    surfaceAlt: '#f1f5f9',
    text: '#0f172a',
    muted: '#475569',
    border: 'rgba(79, 70, 229, 0.14)',
    heroGradient: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 55%, #0284c7 100%)'
  },
  emerald: {
    name: 'Emerald Trust',
    primary: '#059669',
    primaryDark: '#064e3b',
    primarySoft: '#d1fae5',
    accent: '#14b8a6',
    bg: '#f4fbf7',
    surface: '#ffffff',
    surfaceAlt: '#ecfdf5',
    text: '#064e3b',
    muted: '#475569',
    border: 'rgba(5, 150, 105, 0.15)',
    heroGradient: 'linear-gradient(135deg, #022c22 0%, #065f46 58%, #0d9488 100%)'
  },
  slate: {
    name: 'Slate Modern',
    primary: '#0f172a',
    primaryDark: '#020617',
    primarySoft: '#e2e8f0',
    accent: '#3b82f6',
    bg: '#f8fafc',
    surface: '#ffffff',
    surfaceAlt: '#f1f5f9',
    text: '#0f172a',
    muted: '#475569',
    border: 'rgba(15, 23, 42, 0.12)',
    heroGradient: 'linear-gradient(135deg, #020617 0%, #1e293b 60%, #334155 100%)'
  },
  crimson: {
    name: 'Crimson Bold',
    primary: '#be123c',
    primaryDark: '#881337',
    primarySoft: '#ffe4e6',
    accent: '#f43f5e',
    bg: '#fff9fa',
    surface: '#ffffff',
    surfaceAlt: '#fff1f2',
    text: '#1f2937',
    muted: '#4b5563',
    border: 'rgba(190, 18, 60, 0.14)',
    heroGradient: 'linear-gradient(135deg, #4c0519 0%, #9f1239 55%, #e11d48 100%)'
  },
  teal: {
    name: 'Teal Horizon',
    primary: '#0f766e',
    primaryDark: '#134e4a',
    primarySoft: '#ccfbf1',
    accent: '#06b6d4',
    bg: '#f7fefe',
    surface: '#ffffff',
    surfaceAlt: '#f0fdfa',
    text: '#0f172a',
    muted: '#475569',
    border: 'rgba(15, 118, 110, 0.15)',
    heroGradient: 'linear-gradient(135deg, #042f2e 0%, #0f766e 58%, #0284c7 100%)'
  }
};

const VARIANTS = {
  executive: {
    name: 'Executive Split Hero',
    description: 'Two-column hero with Office Facts card, floating stats, projects & full sections'
  },
  editorial: {
    name: 'Centered Editorial Showcase',
    description: 'Bold centered hero, spotlight highlights, case studies & warm editorial layout'
  },
  industrial: {
    name: 'Industrial Technical Grid',
    description: 'High-contrast structured grid with compliance banner, specs & technical cards'
  },
  minimal: {
    name: 'Minimalist Studio Clean',
    description: 'Crisp light hero, clean bordered cards & modern agency spacing'
  }
};

const INDUSTRY_PRESETS = {
  engineering: {
    badge: 'Engineering & Safety Excellence',
    defaultTagline: 'Delivering certified structural engineering, building safety audits, and turnkey civil & MEP execution.',
    servicesTitle: 'Comprehensive Engineering & Safety Services',
    services: [
      { title: 'Structural Assessment & Design', desc: 'Detailed load analysis, seismic evaluation, and code-compliant structural blueprints for commercial and residential buildings.' },
      { title: 'Project Execution & Site Supervision', desc: 'Dedicated on-site engineering supervision, material testing, and milestone quality verification from foundation to handover.' },
      { title: 'Fire & Electrical Safety Audits', desc: 'Complete industrial and commercial safety inspections aligned with national building and fire safety regulations.' },
      { title: 'Building Retrofitting & Strengthening', desc: 'Modern column jacketing, foundation reinforcement, and structural rehabilitation to extend building lifespan.' },
      { title: 'MEP & Utility Engineering', desc: 'Integrated mechanical, electrical, HVAC, and plumbing layouts engineered for energy efficiency and reliability.' },
      { title: 'Feasibility & Cost Advisory', desc: 'Accurate BOQ estimation, soil investigation review, and technical due diligence before construction starts.' }
    ],
    projectsTitle: 'Featured Engineering & Safety Projects',
    projects: [
      { tag: 'Structural Audit', title: 'Multi-Story Commercial Tower Assessment', meta: 'Full NDT Testing & Load Certification', desc: 'Completed non-destructive core testing, rebar scanning, and structural safety certification for a 12-story commercial complex.' },
      { tag: 'Safety Compliance', title: 'Industrial Plant Fire & Electrical Retrofit', meta: 'Turnkey Safety Upgrade', desc: 'Designed and supervised automated fire detection, hydrant piping, and earthing upgrades across a 45,000 sq.ft facility.' },
      { tag: 'Civil Design', title: 'Modern Residential Apartment Complex', meta: 'Architectural + Structural + MEP', desc: 'Delivered complete earthquake-resistant structural drawings and utility engineering ahead of schedule.' },
      { tag: 'Strengthening', title: 'Heritage Office Building Rehabilitation', meta: 'Zero-Downtime Retrofitting', desc: 'Executed phased structural strengthening and waterproofing while keeping ground-floor operations running safely.' }
    ],
    pillars: [
      { title: 'BNBC & Global Code Compliance', desc: 'Every design and inspection follows strict national and international structural safety standards.' },
      { title: 'Experienced Licensed Engineers', desc: 'Projects led by senior civil, structural, electrical, and safety specialists.' },
      { title: 'Transparent BOQ & Timelines', desc: 'Clear cost breakdowns and milestone reporting with zero hidden surprises.' },
      { title: 'End-to-End Accountability', desc: 'From initial site survey to final safety clearance, one dedicated team owns the outcome.' }
    ],
    testimonials: [
      { quote: 'Their structural inspection report was thorough, practical, and helped us pass safety compliance on the first review.', author: 'Mahmudul Hasan', role: 'Operations Director, Apex Garments' },
      { quote: 'Professional engineering team with strong site discipline. Every drawing and BOQ detail was crystal clear.', author: 'Engr. Farhana Rahman', role: 'Project Lead, Metro Developers' },
      { quote: 'Reliable, responsive, and transparent pricing. We trust them for all our building safety audits.', author: 'Tariqul Islam', role: 'Managing Partner, GreenLine Holdings' }
    ],
    faqs: [
      { q: 'What engineering and safety services do you provide?', a: 'We handle structural design, NDT testing, building safety audits, fire & electrical compliance, retrofitting, and turnkey site supervision.' },
      { q: 'How can we schedule a site inspection or consultation?', a: 'Call us directly or submit the inquiry form on this page with your project location, and our engineering team will arrange an initial visit.' },
      { q: 'Do you provide certified reports for commercial compliance?', a: 'Yes, we prepare full documented inspection reports, structural drawings, and remediation plans suitable for regulatory submissions.' },
      { q: 'Can you work on existing occupied buildings?', a: 'Yes, our retrofitting and safety assessment workflows are planned to minimize disruption to ongoing office or residential activities.' }
    ]
  },
  corporate: {
    badge: 'Trusted Corporate & Advisory Partner',
    defaultTagline: 'Empowering organizations with strategic consulting, operational excellence, and dedicated client support.',
    servicesTitle: 'Strategic Business & Corporate Solutions',
    services: [
      { title: 'Business Strategy & Growth', desc: 'Market expansion roadmaps, revenue planning, and competitive positioning tailored to your sector.' },
      { title: 'Digital Presence & Brand Trust', desc: 'Verified corporate domains, SEO architecture, and customer conversion systems built for credibility.' },
      { title: 'Operations & Process Optimization', desc: 'Streamlining workflows, vendor coordination, and internal KPI tracking for measurable efficiency.' },
      { title: 'Client Account Management', desc: 'Responsive dedicated account teams ensuring smooth communication and timely execution.' },
      { title: 'Compliance & Documentation', desc: 'Structured corporate documentation, policy readiness, and audit-ready record keeping.' },
      { title: 'Custom Enterprise Projects', desc: 'Cross-functional project delivery designed around your timelines, budget, and governance needs.' }
    ],
    projectsTitle: 'Recent Client Engagements',
    projects: [
      { tag: 'Transformation', title: 'Multi-Branch Operations Standardization', meta: '6 Regional Offices', desc: 'Unified reporting workflows and procurement standards across six regional business units.' },
      { tag: 'Digital Trust', title: 'Corporate Brand & Domain Verification Rollout', meta: 'Full Web & SEO Launch', desc: 'Built verified digital touchpoints and high-converting landing systems for a national service group.' },
      { tag: 'Advisory', title: 'Annual Growth & Vendor Restructuring', meta: '24% Cost Efficiency Gain', desc: 'Reorganized supplier contracts and service SLAs to improve turnaround speed and margins.' },
      { tag: 'Enterprise', title: 'Dedicated Client Support Desk Setup', meta: '98% SLA Achievement', desc: 'Established a structured multi-channel customer response hub with live tracking.' }
    ],
    pillars: [
      { title: 'Client-First Execution', desc: 'Every engagement is shaped around measurable business outcomes rather than generic templates.' },
      { title: 'Senior Domain Specialists', desc: 'Work directly with experienced consultants who understand local and regional markets.' },
      { title: 'Clear Milestone Governance', desc: 'Weekly progress updates, transparent deliverables, and strict deadline discipline.' },
      { title: 'Long-Term Partnership', desc: 'Ongoing advisory and responsive support long after initial project launch.' }
    ],
    testimonials: [
      { quote: 'They brought clarity to our operations within weeks. Communication and follow-through were exceptional.', author: 'Nusrat Jahan', role: 'COO, Crestline Group' },
      { quote: 'A dependable partner that actually listens and delivers practical solutions on time.', author: 'Kamrul Chowdhury', role: 'Founder, UrbanLink Logistics' },
      { quote: 'Our team saved significant time and cost after adopting their operational framework.', author: 'Sadia Ahmed', role: 'Head of Strategy, Horizon Trade' }
    ],
    faqs: [
      { q: 'Which industries do you work with?', a: 'We serve SMEs, corporate groups, trading houses, service providers, and growing local enterprises across multiple sectors.' },
      { q: 'How quickly can we get started?', a: 'After an initial discovery call, we typically share a clear scope and action plan within 48 business hours.' },
      { q: 'Do you offer ongoing monthly retainers as well as one-time projects?', a: 'Yes, clients can engage us either for specific project deliverables or continuous monthly advisory.' },
      { q: 'How do we reach your office team?', a: 'You can visit our office address, call our direct phone line during business hours, or send a message below.' }
    ]
  },
  commerce: {
    badge: 'Verified Products & Direct Supply',
    defaultTagline: 'Delivering authentic products, competitive wholesale & retail pricing, and dependable nationwide dispatch.',
    servicesTitle: 'Supply Capabilities & Product Lines',
    services: [
      { title: 'Wholesale & Bulk Distribution', desc: 'Reliable stock availability with tiered pricing for retailers, contractors, and corporate buyers.' },
      { title: 'Direct Retail & Counter Pickup', desc: 'Friendly customer service and immediate order fulfillment straight from our verified showroom.' },
      { title: 'Strict Quality Verification', desc: 'Every batch undergoes thorough inspection for authenticity, packaging, and specification accuracy.' },
      { title: 'Express Regional Dispatch', desc: 'Coordinated delivery logistics ensuring orders arrive safely and on schedule.' },
      { title: 'Custom Procurement & Sourcing', desc: 'Special-order sourcing for hard-to-find commercial equipment and branded goods.' },
      { title: 'Warranty & After-Sales Care', desc: 'Hassle-free support, easy replacements, and responsive phone assistance for every purchase.' }
    ],
    projectsTitle: 'Featured Supply Programs',
    projects: [
      { tag: 'Wholesale', title: 'Corporate Office & Facility Supply Contract', meta: 'Recurring Monthly Fulfillment', desc: 'Consistent on-time delivery of essential commercial supplies across multiple office floors.' },
      { tag: 'Retail Hub', title: 'Verified Direct-to-Customer Showroom', meta: 'Same-Day Order Processing', desc: 'Streamlined order desk serving walk-in clients and phone orders with instant invoicing.' },
      { tag: 'Bulk Sourcing', title: 'Project-Scale Equipment Procurement', meta: '100% Spec Verified', desc: 'Sourced and delivered certified bulk inventory within a tight 10-day project window.' },
      { tag: 'Distribution', title: 'Multi-District Trade Partner Network', meta: 'Trusted Dealer Support', desc: 'Supporting regional resellers with stable stock levels and transparent trade pricing.' }
    ],
    pillars: [
      { title: '100% Genuine Inventory', desc: 'Direct sourcing from trusted manufacturers and authorized distributors.' },
      { title: 'Transparent Pricing', desc: 'Clear quotations with zero hidden charges for single or bulk orders.' },
      { title: 'Fast Order Turnaround', desc: 'Ready-to-ship inventory for prompt dispatch and pickup.' },
      { title: 'Dedicated Phone Support', desc: 'Real people ready to confirm stock, pricing, and delivery status immediately.' }
    ],
    testimonials: [
      { quote: 'Always genuine products and fast delivery. Our go-to supplier for urgent project orders.', author: 'Rafiqul Islam', role: 'Procurement Manager, CityBuild' },
      { quote: 'Fair pricing and very polite staff. Calling their desk always gives us clear stock updates.', author: 'Tasnim Akter', role: 'Owner, Prime Mart' },
      { quote: 'Reliable bulk fulfillment month after month without a single missing item.', author: 'Imran Hossain', role: 'Director, Delta Enterprises' }
    ],
    faqs: [
      { q: 'Do you handle both retail and wholesale orders?', a: 'Yes, we welcome individual buyers as well as corporate, contractor, and dealer bulk orders.' },
      { q: 'How can I check current product prices and availability?', a: 'Call our phone number directly or submit your item list in the contact form for a quick quotation.' },
      { q: 'Do you provide official invoices and VAT/tax documentation?', a: 'Yes, every order comes with complete official billing documentation.' },
      { q: 'Can we pick up orders directly from your office address?', a: 'Yes, walk-in pickups and consultations are welcome during our working hours.' }
    ]
  },
  realestate: {
    badge: 'Trusted Real Estate & Development',
    defaultTagline: 'Building modern residential and commercial spaces with transparent documentation and lasting value.',
    servicesTitle: 'Real Estate & Development Services',
    services: [
      { title: 'Residential Apartment Projects', desc: 'Thoughtfully planned modern apartments with natural light, security, and prime neighborhood access.' },
      { title: 'Commercial Spaces & Offices', desc: 'Strategic business locations engineered for visibility, parking convenience, and high rental yield.' },
      { title: 'Land Development & Joint Ventures', desc: 'Fair, transparent landowner partnerships backed by experienced legal and engineering teams.' },
      { title: 'Property Advisory & Valuation', desc: 'Honest market guidance to help families and investors choose high-appreciation properties.' },
      { title: 'Interior & Turnkey Finishing', desc: 'Custom interior execution with durable materials and contemporary architectural detailing.' },
      { title: 'Legal & Registration Support', desc: 'Verified title documentation and guided handover support from booking to registration.' }
    ],
    projectsTitle: 'Signature Developments',
    projects: [
      { tag: 'Residential', title: 'Greenview Luxury Residences', meta: '3 & 4 Bedroom Suites', desc: 'Contemporary apartment living featuring rooftop gardens, standby power, and 24/7 CCTV security.' },
      { tag: 'Commercial', title: 'Central Business Square', meta: 'Prime Retail & Corporate Floors', desc: 'High-footfall commercial hub designed for banks, corporate offices, and flagship showrooms.' },
      { tag: 'Handover Ready', title: 'Lakefront Classic Homes', meta: '100% Sold & Occupied', desc: 'Delivered on schedule with full utility connections and dedicated resident association support.' },
      { tag: 'Upcoming', title: 'Metro Heights Mixed-Use', meta: 'Booking Open Now', desc: 'Integrated living and workspace tower in a rapidly growing urban corridor.' }
    ],
    pillars: [
      { title: 'Clear Title & Legal Transparency', desc: 'Every project undergoes rigorous legal verification for complete buyer peace of mind.' },
      { title: 'Superior Construction Quality', desc: 'Premium grade steel, cement, and earthquake-conscious structural design.' },
      { title: 'On-Schedule Handover', desc: 'Strict project management committed to honoring promised delivery dates.' },
      { title: 'Dedicated Buyer Assistance', desc: 'Personalized site visits and transparent installment planning.' }
    ],
    testimonials: [
      { quote: 'Buying our family apartment was stress-free. Their paperwork and construction updates were completely transparent.', author: 'Dr. Ashfaq Karim', role: 'Homeowner' },
      { quote: 'Our commercial office floor has great layout efficiency and zero maintenance headaches.', author: 'Sharmeen Sultana', role: 'Managing Director' },
      { quote: 'Honest landowner partnership — they delivered exactly what was promised in the agreement.', author: 'Haji Abdul Karim', role: 'Landowner Partner' }
    ],
    faqs: [
      { q: 'Are your properties ready for site visits?', a: 'Yes, call our phone line to book a guided visit to our completed or ongoing project sites.' },
      { q: 'Do you offer flexible payment schedules?', a: 'Yes, we provide structured milestone-based installment plans tailored to buyers.' },
      { q: 'Are all land documents and building approvals verified?', a: 'Yes, complete legal and municipal approval copies are available for review at our office.' },
      { q: 'How do landowners propose a joint venture?', a: 'Contact our office or share your plot details through the inquiry form to schedule a feasibility discussion.' }
    ]
  },
  it: {
    badge: 'Modern Software, Web & Digital Solutions',
    defaultTagline: 'Engineering fast, secure web platforms, custom business software, and high-converting digital experiences.',
    servicesTitle: 'Technology & Digital Services',
    services: [
      { title: 'Custom Web & App Development', desc: 'High-speed, responsive websites and web applications built with modern cloud-ready architectures.' },
      { title: 'Business Automation & ERP', desc: 'Tailored CRM, inventory, billing, and workflow dashboards that save hours every week.' },
      { title: 'Cloud Hosting & DevOps', desc: 'Zero-downtime deployments, SSL security, custom domain setup, and performance monitoring.' },
      { title: 'SEO & Technical Optimization', desc: 'Clean semantic markup, schema data, meta configuration, and Core Web Vitals tuning.' },
      { title: 'UI/UX Product Design', desc: 'Clean, accessible user interfaces crafted to maximize trust and customer engagement.' },
      { title: 'Ongoing Maintenance & SLA', desc: 'Proactive security updates, backups, and direct technical support when you need it.' }
    ],
    projectsTitle: 'Featured Digital Deployments',
    projects: [
      { tag: 'Web Platform', title: 'Enterprise Multi-Domain Portal', meta: '99.9% Uptime on Edge CDN', desc: 'Launched a lightning-fast multi-brand web system with automated SSL and SEO verification.' },
      { tag: 'Automation', title: 'Custom Sales & Inventory Tracker', meta: '60% Faster Reporting', desc: 'Replaced manual spreadsheets with a unified real-time web dashboard and role access.' },
      { tag: 'E-Commerce', title: 'High-Speed Direct Storefront', meta: 'Mobile-First Checkout', desc: 'Delivered a streamlined digital catalog with instant search and inquiry workflows.' },
      { tag: 'Cloud Migration', title: 'Legacy System Modernization', meta: '3x Page Load Improvement', desc: 'Migrated slow legacy pages to modern edge-cached architecture with strict security headers.' }
    ],
    pillars: [
      { title: 'Clean, Maintainable Code', desc: 'Built using reliable modern standards with zero unnecessary bloat.' },
      { title: 'Speed & SEO Ready', desc: 'Optimized for search engines, social previews, and instant mobile loading.' },
      { title: 'Security First', desc: 'HTTPS everywhere, clean input handling, and dependable cloud infrastructure.' },
      { title: 'Responsive Direct Support', desc: 'Talk straight to the builders without getting stuck in endless ticket queues.' }
    ],
    testimonials: [
      { quote: 'Our new website loads instantly and brought in qualified leads within the very first week.', author: 'Zayed Al-Mamun', role: 'CEO, Nova Retail' },
      { quote: 'They automated our entire client workflow and saved our team hours every day.', author: 'Mehnaz Kabir', role: 'Operations Lead, FinServe' },
      { quote: 'Super clean design, reliable hosting, and quick support whenever we request an update.', author: 'Rashedul Alam', role: 'Founder, EduBridge' }
    ],
    faqs: [
      { q: 'How long does it take to launch a business website?', a: 'Most corporate and service websites go live within 3 to 7 days depending on custom features.' },
      { q: 'Do you help with custom domains, SSL, and domain verification?', a: 'Yes, we handle DNS setup, HTTPS certificates, Google Search Console, and Meta domain verification.' },
      { q: 'Can you build custom dashboards or internal tools?', a: 'Yes, we develop tailored web apps, portals, and automation tools built specifically for your workflow.' },
      { q: 'Do you provide support after launch?', a: 'Yes, we offer flexible monthly care plans as well as on-demand updates.' }
    ]
  },
  healthcare: {
    badge: 'Compassionate Care & Clinical Excellence',
    defaultTagline: 'Providing patient-centered healthcare, accurate diagnostics, and attentive medical support you can trust.',
    servicesTitle: 'Medical & Patient Care Services',
    services: [
      { title: 'General & Specialist Consultations', desc: 'Experienced physicians offering thorough clinical evaluations and personalized treatment plans.' },
      { title: 'Accurate Diagnostic Laboratory', desc: 'Modern pathology and imaging workflows designed for fast, reliable test reporting.' },
      { title: 'Preventive Health Checkups', desc: 'Comprehensive annual wellness and corporate screening packages for early detection.' },
      { title: 'Pharmacy & Medication Guidance', desc: 'Authentic medicines with clear dosage counseling from qualified pharmacists.' },
      { title: 'Home Sample Collection', desc: 'Convenient, hygienic diagnostic sample pickup arranged via a single phone call.' },
      { title: 'Patient Follow-Up & Care Desk', desc: 'Warm, organized appointment scheduling and report assistance for every patient.' }
    ],
    projectsTitle: 'Dedicated Care Units',
    projects: [
      { tag: 'Diagnostics', title: 'Automated Clinical Pathology Unit', meta: 'Same-Day Digital Reports', desc: 'Equipped with calibrated analyzers to deliver accurate blood and wellness panels quickly.' },
      { tag: 'Wellness', title: 'Executive & Family Checkup Wing', meta: 'Tailored Screening Packages', desc: 'Streamlined 2-hour health assessment flow with doctor review included.' },
      { tag: 'Outreach', title: 'Corporate Workplace Health Camps', meta: 'On-Site Medical Teams', desc: 'Preventive screening and physician consultations conducted directly at partner offices.' },
      { tag: 'Support', title: 'Priority Senior Citizen Care', meta: 'Zero-Wait Scheduling', desc: 'Dedicated assistance and comfortable lounge access for elderly patients.' }
    ],
    pillars: [
      { title: 'Clinical Accuracy', desc: 'Strict lab quality controls and evidence-based medical consultations.' },
      { title: 'Hygienic & Calm Environment', desc: 'Clean, sanitized facilities designed for patient comfort and safety.' },
      { title: 'Minimal Waiting Time', desc: 'Organized appointment slots and fast digital report delivery.' },
      { title: 'Transparent Fee Structure', desc: 'Clear consultation and test pricing communicated upfront.' }
    ],
    testimonials: [
      { quote: 'Clean facility, caring doctors, and we received our diagnostic reports right on time.', author: 'Selina Begum', role: 'Patient' },
      { quote: 'Booking a home sample collection for my parents was effortless over the phone.', author: 'Tanvir Ahmed', role: 'Caregiver' },
      { quote: 'Very organized staff and respectful care from reception to doctor consultation.', author: 'Farida Yasmin', role: 'Patient' }
    ],
    faqs: [
      { q: 'How can I book an appointment or diagnostic test?', a: 'Call our helpline directly or submit your preferred time through the inquiry form on this page.' },
      { q: 'Do you offer home sample collection?', a: 'Yes, our trained phlebotomists provide hygienic home sample collection within our service area.' },
      { q: 'How soon are lab reports ready?', a: 'Most routine pathology reports are available the same day.' },
      { q: 'Where are you located?', a: 'Our clinic and service desk are located at our listed office address with easy street access.' }
    ]
  },
  education: {
    badge: 'Accredited Learning & Career Development',
    defaultTagline: 'Empowering students and professionals with practical training, mentorship, and recognized certification.',
    servicesTitle: 'Programs & Training Tracks',
    services: [
      { title: 'Professional Skill Bootcamps', desc: 'Hands-on workshops designed around real industry workflows and job-ready portfolios.' },
      { title: 'Academic & Exam Coaching', desc: 'Structured curriculum, mock assessments, and personalized mentoring for top results.' },
      { title: 'Corporate Team Training', desc: 'Customized upskilling modules delivered at your workplace or online.' },
      { title: 'Career & Admission Advisory', desc: 'One-on-one counseling, documentation review, and placement guidance.' },
      { title: 'Hybrid Live & Recorded Classes', desc: 'Interactive classroom sessions paired with flexible digital study resources.' },
      { title: 'Certification & Assessment', desc: 'Verified completion certificates backed by practical project evaluations.' }
    ],
    projectsTitle: 'Featured Learning Initiatives',
    projects: [
      { tag: 'Job Track', title: 'Career Readiness Fellowship', meta: '90% Placement Support', desc: 'Intensive 12-week guided training with live capstone evaluations.' },
      { tag: 'Corporate', title: 'Enterprise Productivity Program', meta: '250+ Staff Trained', desc: 'Tailored operational and digital fluency workshops for partner firms.' },
      { tag: 'Coaching', title: 'National Exam Prep Cohort', meta: 'Small Batch Mentoring', desc: 'Weekly progress diagnostics with senior subject instructors.' },
      { tag: 'Workshop', title: 'Weekend Executive Seminars', meta: 'Industry Guest Speakers', desc: 'Focused practical clinics for working managers and founders.' }
    ],
    pillars: [
      { title: 'Experienced Instructors', desc: 'Learn directly from practitioners and qualified educators.' },
      { title: 'Small Batch Attention', desc: 'Interactive classes ensuring every learner receives feedback.' },
      { title: 'Updated Curriculum', desc: 'Course materials continuously refreshed to match current standards.' },
      { title: 'Clear Fee Structure', desc: 'Transparent admission details with zero hidden charges.' }
    ],
    testimonials: [
      { quote: 'The instructors were patient and practical. I landed my job right after finishing the capstone.', author: 'Sajib Rahman', role: 'Graduate' },
      { quote: 'Very organized schedule and clear study materials for every module.', author: 'Nabila Islam', role: 'Student' },
      { quote: 'Our staff gained real confidence after their corporate training series.', author: 'Faisal Mahmud', role: 'HR Manager' }
    ],
    faqs: [
      { q: 'How do I enroll in an upcoming batch?', a: 'Call our admission desk or send your preferred course through the inquiry form below.' },
      { q: 'Do you provide certificates?', a: 'Yes, verified completion certificates are issued upon finishing coursework and assessments.' },
      { q: 'Are weekend or evening schedules available?', a: 'Yes, flexible slots are offered for both full-time students and working professionals.' },
      { q: 'Can I visit the campus before enrolling?', a: 'Yes, you are welcome to visit our listed address during office hours for counseling.' }
    ]
  },
  logistics: {
    badge: 'Reliable Freight, Courier & Fleet Logistics',
    defaultTagline: 'Moving cargo, parcels, and commercial shipments safely on schedule across every route.',
    servicesTitle: 'Logistics & Delivery Solutions',
    services: [
      { title: 'Express Parcel & Document Courier', desc: 'Fast door-to-door pickup and verified proof of delivery for urgent packages.' },
      { title: 'Commercial Freight & Trucking', desc: 'Full-truckload and part-load transport for factories, warehouses, and distributors.' },
      { title: 'Warehousing & Inventory Handling', desc: 'Secure short-term and long-term storage with organized dispatch tracking.' },
      { title: 'E-Commerce Fulfillment', desc: 'Cash-on-delivery reconciliation, returns handling, and daily merchant pickups.' },
      { title: 'Dedicated Corporate Fleet', desc: 'Contracted daily routes tailored for recurring B2B supply chains.' },
      { title: 'Live Dispatch Support Desk', desc: 'Direct phone tracking updates and proactive route coordination.' }
    ],
    projectsTitle: 'Operational Routes & Contracts',
    projects: [
      { tag: 'B2B Fleet', title: 'Daily Inter-District Retail Distribution', meta: '99.2% On-Time Rate', desc: 'Managed scheduled multi-stop store replenishment across 18 hubs.' },
      { tag: 'E-Commerce', title: 'Merchant Next-Day Delivery Network', meta: 'Same-Day Pickup', desc: 'Handled high-volume parcel sorting and rapid COD settlement.' },
      { tag: 'Freight', title: 'Industrial Machinery Relocation', meta: 'Insured Heavy Haulage', desc: 'Executed safe loading, transit, and unloading under strict timeline.' },
      { tag: 'Warehousing', title: 'Regional Hub Consolidation', meta: 'Barcode Tracked', desc: 'Reduced dispatch turnaround time by streamlining pallet staging.' }
    ],
    pillars: [
      { title: 'Zero-Tamper Cargo Care', desc: 'Strict handling protocols and sealed dispatch verification.' },
      { title: 'Predictable Transit Windows', desc: 'Route discipline that keeps your supply chain moving.' },
      { title: 'Transparent Rate Cards', desc: 'Clear weight and distance pricing with no surprise surcharges.' },
      { title: 'Direct Coordinator Access', desc: 'Speak directly to our dispatch desk whenever you need an update.' }
    ],
    testimonials: [
      { quote: 'Our daily deliveries arrive safely and on time. Their dispatch desk is super responsive.', author: 'Shafiqul Alam', role: 'Supply Lead, FreshMart' },
      { quote: 'Fast COD settlement and polite riders — made our online store operations effortless.', author: 'Farhana Kabir', role: 'Founder, CraftBox' },
      { quote: 'Dependable heavy freight partner for urgent factory shipments.', author: 'Jahangir Hossain', role: 'Plant Manager' }
    ],
    faqs: [
      { q: 'How do I book a pickup or shipment?', a: 'Call our dispatch phone number or submit pickup and drop-off details in the form below.' },
      { q: 'Do you support corporate monthly accounts?', a: 'Yes, we offer consolidated monthly invoicing for regular business shippers.' },
      { q: 'How are fragile or high-value items handled?', a: 'Fragile cargo receives priority cushioning, sealed handling, and verified sign-off.' },
      { q: 'Can we drop off packages at your hub?', a: 'Yes, walk-in drop-offs are accepted at our listed office address during working hours.' }
    ]
  },
  hospitality: {
    badge: 'Authentic Hospitality & Event Catering',
    defaultTagline: 'Serving fresh culinary experiences, attentive guest service, and memorable corporate & family events.',
    servicesTitle: 'Dining & Catering Services',
    services: [
      { title: 'Signature Dine-In & Takeaway', desc: 'Freshly prepared dishes crafted daily using quality local and imported ingredients.' },
      { title: 'Corporate Lunch & Event Catering', desc: 'Punctual buffet and boxed meal service for meetings, seminars, and office celebrations.' },
      { title: 'Private Family & Wedding Banquets', desc: 'Customized multi-course menus with full service staff and presentation.' },
      { title: 'Direct Phone & Bulk Pre-Orders', desc: 'Easy advance reservations and group platter ordering by phone.' },
      { title: 'Strict Kitchen Hygiene Standards', desc: 'Clean food prep zones, temperature control, and daily fresh sourcing.' },
      { title: 'Custom Dietary & Menu Planning', desc: 'Flexible menu selections tailored to guest preferences and budgets.' }
    ],
    projectsTitle: 'Recent Events & Highlights',
    projects: [
      { tag: 'Corporate', title: 'Annual Summit 400-Guest Buffet', meta: 'Full Service Catering', desc: 'Delivered hot, well-presented multi-course dining with zero wait lines.' },
      { tag: 'Banquet', title: 'Family Celebration Grand Platter', meta: 'Custom Menu', desc: 'Prepared traditional specialty dishes with dedicated table service.' },
      { tag: 'Daily Meal', title: 'Executive Office Lunch Subscription', meta: '5 Days/Week Delivery', desc: 'Nutritious rotating menus delivered fresh before noon.' },
      { tag: 'Hospitality', title: 'Private Dining Lounge Experience', meta: 'Warm Ambience', desc: 'Hosted VIP guest dinners with attentive personalized hospitality.' }
    ],
    pillars: [
      { title: 'Fresh Daily Ingredients', desc: 'Carefully sourced produce, spices, and meats prepared fresh.' },
      { title: 'Spotless Hygiene', desc: 'Food-safe kitchen practices maintained at every station.' },
      { title: 'On-Time Event Setup', desc: 'Catering arrives early and ready before guests take their seats.' },
      { title: 'Warm Guest Care', desc: 'Courteous staff focused on making every visit memorable.' }
    ],
    testimonials: [
      { quote: 'The food quality and presentation at our corporate seminar impressed every guest.', author: 'Rezaul Karim', role: 'Admin Head' },
      { quote: 'Warm hospitality, generous portions, and consistent taste every time we visit.', author: 'Nusrat Chowdhury', role: 'Guest' },
      { quote: 'On-time catering delivery for 150 people without a single hiccup.', author: 'Tarek Aziz', role: 'Event Coordinator' }
    ],
    faqs: [
      { q: 'How far in advance should we book catering?', a: 'We recommend booking 48 hours ahead for small events and 1 week ahead for large banquets.' },
      { q: 'Do you accept table reservations by phone?', a: 'Yes, call our phone number directly to reserve tables or group seating.' },
      { q: 'Can menus be customized for corporate budgets?', a: 'Yes, we offer flexible per-head packages for offices and institutions.' },
      { q: 'Where are you located?', a: 'Visit us at our listed address during open hours for dine-in or takeaway.' }
    ]
  },
  legal: {
    badge: 'Trusted Legal, Tax & Compliance Advisory',
    defaultTagline: 'Providing clear legal counsel, EIN/TIN tax filing, corporate registration, and regulatory representation.',
    servicesTitle: 'Legal, Tax & Advisory Services',
    services: [
      { title: 'Company Formation & Licensing', desc: 'Complete assistance with business registration, trade licenses, and corporate bylaws.' },
      { title: 'Tax, VAT & EIN / TIN Compliance', desc: 'Accurate return preparation, tax advisory, and audit-ready financial documentation.' },
      { title: 'Contract Drafting & Review', desc: 'Clear commercial agreements, vendor contracts, NDAs, and partnership deeds.' },
      { title: 'Regulatory & Compliance Audits', desc: 'Proactive compliance reviews to keep your business protected from penalties.' },
      { title: 'Intellectual Property & Trademarks', desc: 'Brand name registration, trademark filings, and infringement advisory.' },
      { title: 'Dispute Resolution & Representation', desc: 'Practical mediation and formal legal support tailored to protect your interests.' }
    ],
    projectsTitle: 'Representative Advisory Matters',
    projects: [
      { tag: 'Corporate', title: 'Multi-Entity Incorporation & Tax Setup', meta: 'Full Compliance Launch', desc: 'Completed registration, tax IDs, and shareholder agreements on schedule.' },
      { tag: 'Tax Advisory', title: 'Annual Corporate VAT & Audit Closure', meta: 'Zero Penalty Outcome', desc: 'Reconciled multi-quarter filings and represented client reviews smoothly.' },
      { tag: 'Contracts', title: 'Enterprise Vendor Agreement Suite', meta: 'Standardized SLAs', desc: 'Drafted balanced commercial contracts protecting IP and payment terms.' },
      { tag: 'Licensing', title: 'Trade & Import Permit Renewal', meta: 'Fast Turnaround', desc: 'Handled full documentation and regulatory follow-up for timely renewal.' }
    ],
    pillars: [
      { title: 'Strict Confidentiality', desc: 'All client files, tax records, and business plans are safeguarded.' },
      { title: 'Clear Plain-Language Advice', desc: 'Practical guidance without confusing legal jargon.' },
      { title: 'Deadline Discipline', desc: 'Proactive reminders so tax and renewal dates are never missed.' },
      { title: 'Transparent Retainers', desc: 'Upfront fee scopes agreed upon before any work begins.' }
    ],
    testimonials: [
      { quote: 'They handled our company registration and tax filings seamlessly from start to finish.', author: 'Anisur Rahman', role: 'Founder, CoreBuild' },
      { quote: 'Sharp contract reviews that saved us from costly commercial risks.', author: 'Samira Haque', role: 'Director, Vista Exports' },
      { quote: 'Always reachable by phone and clear about every regulatory requirement.', author: 'Mizanur Chowdhury', role: 'Managing Partner' }
    ],
    faqs: [
      { q: 'Do you help new businesses with registration and tax IDs?', a: 'Yes, we manage company setup, trade licenses, TIN/VAT, and EIN documentation.' },
      { q: 'How do we book a confidential consultation?', a: 'Call our office phone or submit a brief note in the inquiry form below.' },
      { q: 'Do you offer monthly tax and compliance retainers?', a: 'Yes, ongoing compliance packages are available for SMEs and corporate groups.' },
      { q: 'Are consultations available in person?', a: 'Yes, we welcome scheduled office appointments at our listed address.' }
    ]
  },
  manufacturing: {
    badge: 'Precision Manufacturing & Industrial Output',
    defaultTagline: 'Delivering high-volume production, strict quality inspection, and reliable export-grade manufacturing.',
    servicesTitle: 'Manufacturing & Production Capabilities',
    services: [
      { title: 'OEM & Custom Production Lines', desc: 'Scalable manufacturing tailored to exact buyer blueprints and material specs.' },
      { title: 'Quality Assurance & Lab Testing', desc: 'Multi-stage inline and final inspection ensuring zero-defect shipments.' },
      { title: 'Garments, Packaging & Industrial Goods', desc: 'Flexible production capacity for domestic brands and international buyers.' },
      { title: 'Raw Material Sourcing', desc: 'Certified suppliers vetted for consistency, durability, and compliance.' },
      { title: 'Compliance & Factory Safety', desc: 'Ethical, well-ventilated production floors meeting buyer audit standards.' },
      { title: 'Export & Container Dispatch', desc: 'Accurate packing lists, palletization, and on-schedule port handover.' }
    ],
    projectsTitle: 'Production Milestones',
    projects: [
      { tag: 'Export Order', title: '50,000-Unit Branded Apparel Run', meta: 'AQL 1.5 Passed', desc: 'Completed cutting, stitching, finishing, and export packing ahead of ETD.' },
      { tag: 'Industrial', title: 'Custom Corrugated & Retail Packaging', meta: 'High-Strength Grade', desc: 'Supplied automated FMCG packaging lines with consistent print accuracy.' },
      { tag: 'OEM', title: 'Private-Label Hardware Assembly', meta: 'ISO-Aligned QC', desc: 'Produced precision-tested components with serialized batch tracking.' },
      { tag: 'Sustainability', title: 'Energy & Waste Reduction Upgrade', meta: '20% Efficiency Gain', desc: 'Modernized machinery and floor workflow for cleaner production.' }
    ],
    pillars: [
      { title: 'Consistent Batch Quality', desc: 'Documented QC checkpoints at raw, inline, and finished stages.' },
      { title: 'Scalable Capacity', desc: 'Capable of handling both trial runs and high-volume recurring orders.' },
      { title: 'Lead-Time Reliability', desc: 'Disciplined production planning to meet strict buyer deadlines.' },
      { title: 'Compliant Workplace', desc: 'Safe, inspected facilities aligned with labor and safety codes.' }
    ],
    testimonials: [
      { quote: 'Consistent quality batch after batch and transparent communication from sample to shipment.', author: 'David Lin', role: 'Sourcing Director' },
      { quote: 'Very clean factory floor and reliable delivery even during peak season.', author: 'Kazi Noman', role: 'Brand Buyer' },
      { quote: 'Their QA team catches details early so our shipments clear inspection smoothly.', author: 'Ruhul Amin', role: 'Export Manager' }
    ],
    faqs: [
      { q: 'Do you accept custom samples and OEM specifications?', a: 'Yes, send your spec sheet or call our production desk to arrange prototyping.' },
      { q: 'What is your minimum order quantity?', a: 'MOQ varies by product line — contact us by phone or form for a quick quote.' },
      { q: 'Can buyers arrange factory visits and audits?', a: 'Yes, scheduled buyer visits and compliance inspections are always welcome.' },
      { q: 'Do you support export packaging and logistics?', a: 'Yes, we handle custom export cartons, labeling, and port dispatch coordination.' }
    ]
  },
  marketing: {
    badge: 'Performance Marketing, Media & Growth',
    defaultTagline: 'Scaling brands through Meta & Google ads, verified web assets, creative production, and conversion funnels.',
    servicesTitle: 'Growth & Digital Marketing Services',
    services: [
      { title: 'Meta & Google Paid Acquisition', desc: 'Data-driven ad campaigns engineered for lower CPA and measurable ROAS.' },
      { title: 'Domain Verification & Pixel Tracking', desc: 'Clean Business Manager setup, Conversions API, and verified web domains.' },
      { title: 'Brand Creative & Ad Design', desc: 'Scroll-stopping video reels, static creatives, and high-converting copywriting.' },
      { title: 'Landing Page & Funnel Optimization', desc: 'Fast-loading pages built to turn ad clicks into qualified phone calls and leads.' },
      { title: 'SEO & Local Search Growth', desc: 'On-page metadata, Google Business visibility, and organic traffic strategy.' },
      { title: 'Weekly Analytics & ROI Reporting', desc: 'Clear dashboards tracking leads, spend, and customer acquisition cost.' }
    ],
    projectsTitle: 'Featured Growth Campaigns',
    projects: [
      { tag: 'Paid Social', title: 'E-Commerce 4.2x ROAS Scale-Up', meta: 'Meta Ads + Funnel', desc: 'Restructured campaign creatives and verified domain tracking to double monthly orders.' },
      { tag: 'Lead Gen', title: 'B2B Service Lead Pipeline', meta: '3x Qualified Calls', desc: 'Launched targeted search + landing funnels generating daily inbound inquiries.' },
      { tag: 'Tracking', title: 'Full Business Manager & Domain Setup', meta: 'Verified & Compliant', desc: 'Configured domain meta tags, pixels, and server-side event accuracy.' },
      { tag: 'SEO', title: 'Regional Brand Search Dominance', meta: '+180% Organic Traffic', desc: 'Optimized site architecture, schema markup, and local directory presence.' }
    ],
    pillars: [
      { title: 'ROI-First Strategy', desc: 'Every campaign is measured by real leads, calls, and revenue — not vanity clicks.' },
      { title: 'Verified Ad Infrastructure', desc: 'Proper domain verification and clean tracking before scaling ad spend.' },
      { title: 'Rapid Creative Testing', desc: 'Fresh weekly ad angles to beat ad fatigue and sustain performance.' },
      { title: 'Full Account Transparency', desc: 'You own your ad accounts, domains, and data at all times.' }
    ],
    testimonials: [
      { quote: 'They fixed our domain verification, rebuilt our landing page, and cut our lead cost in half.', author: 'Nayeem Hasan', role: 'Founder, ShopWave' },
      { quote: 'Clear weekly reports and creatives that actually convert into phone inquiries.', author: 'Tania Sultana', role: 'Marketing Lead' },
      { quote: 'Fast execution and deep knowledge of Meta & Google tracking setups.', author: 'Arman Chowdhury', role: 'Director, PrimeGear' }
    ],
    faqs: [
      { q: 'Do you help verify domains for Facebook Business Manager?', a: 'Yes, we set up verified landing pages with proper HTML <head> meta tags and tracking.' },
      { q: 'How soon can campaigns go live?', a: 'Most ad accounts and landing funnels launch within 3 to 5 business days.' },
      { q: 'Do clients keep ownership of ad accounts and pages?', a: 'Yes, 100% ownership always stays in your business manager.' },
      { q: 'How do we discuss a campaign budget?', a: 'Call our team directly or send your goals via the contact form below.' }
    ]
  }
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizePhoneHref(phone) {
  const cleaned = String(phone ?? '').replace(/[^\d+]/g, '');
  return cleaned || '';
}

/**
 * If the user pastes a full `<meta name="..." content="xyz" />` string into
 * a verification code input, extract just `xyz`. Otherwise return trimmed value.
 */
function extractVerificationContent(value) {
  const str = String(value ?? '').trim();
  if (!str) return '';
  const match = str.match(/content\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
  if (match) {
    return (match[1] ?? match[2] ?? match[3] ?? '').trim();
  }
  return str;
}

/**
 * Parses raw HTML meta/link tag strings (e.g. `<meta name="foo" content="bar">`)
 * and returns normalized safe `<meta ...>` / `<link ...>` tag lines.
 */
function parseRawHeadTags(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') {
    return [];
  }

  const tags = [];
  const tagRegex = /<\s*(meta|link)\b([^>]*?)\/?\s*>/gi;
  let match;

  while ((match = tagRegex.exec(rawInput)) !== null) {
    const tagName = match[1].toLowerCase();
    const attrsRaw = match[2];
    const attrs = [];
    const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
    let attrMatch;

    while ((attrMatch = attrRegex.exec(attrsRaw)) !== null) {
      const attrName = attrMatch[1].toLowerCase();
      if (attrName.startsWith('on')) continue;
      const attrVal = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? '';
      attrs.push(`${attrName}="${escapeHtml(attrVal)}"`);
    }

    if (attrs.length > 0) {
      tags.push(`<${tagName} ${attrs.join(' ')}>`);
    }
  }

  if (tags.length === 0) {
    const lines = rawInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      if (line.startsWith('<')) continue;
      const colonIdx = line.indexOf(':');
      const eqIdx = line.indexOf('=');
      const sepIdx = colonIdx !== -1 ? colonIdx : eqIdx;
      if (sepIdx > 0) {
        const key = line.slice(0, sepIdx).trim();
        const val = line.slice(sepIdx + 1).trim();
        if (key && val) {
          tags.push(`<meta name="${escapeHtml(key)}" content="${escapeHtml(val)}">`);
        }
      }
    }
  }

  return tags;
}

/**
 * Builds the list of `<meta>` and `<link>` tags that will be injected into `<head>`.
 */
function buildMetaTagLines(input = {}) {
  const companyName = String(input.companyName || 'My Company').trim();
  const address = String(input.address || '').trim();
  const phone = String(input.phone || '').trim();
  const tagline = String(input.tagline || '').trim();
  const meta = input.meta || {};

  const defaultDesc = tagline
    ? `${companyName} — ${tagline}. Contact: ${phone}${address ? `, ${address}` : ''}.`
    : `${companyName}${address ? ` located at ${address}` : ''}.${phone ? ` Call us at ${phone}.` : ''}`;

  const lines = [];

  // Place user-submitted verification & custom meta tags immediately right below <head>
  const rawTags = parseRawHeadTags(input.rawHeadTags);
  for (const tag of rawTags) {
    lines.push(tag);
  }

  const fbCode = extractVerificationContent(meta.facebookVerification);
  if (fbCode) {
    lines.push(`<meta name="facebook-domain-verification" content="${escapeHtml(fbCode)}">`);
  }

  const googleCode = extractVerificationContent(meta.googleVerification);
  if (googleCode) {
    lines.push(`<meta name="google-site-verification" content="${escapeHtml(googleCode)}">`);
  }

  if (Array.isArray(input.customMetaTags)) {
    for (const item of input.customMetaTags) {
      if (!item) continue;
      const attrType = ['name', 'property', 'http-equiv'].includes(item.attrType)
        ? item.attrType
        : 'name';
      const key = String(item.key || '').trim();
      const content = String(item.content ?? '').trim();
      if (key) {
        lines.push(`<meta ${attrType}="${escapeHtml(key)}" content="${escapeHtml(content)}">`);
      }
    }
  }

  lines.push('<meta charset="UTF-8">');
  lines.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">');

  const description = String(meta.description || defaultDesc).trim();
  if (description) {
    lines.push(`<meta name="description" content="${escapeHtml(description)}">`);
  }

  if (meta.keywords && String(meta.keywords).trim()) {
    lines.push(`<meta name="keywords" content="${escapeHtml(String(meta.keywords).trim())}">`);
  }

  if (meta.author && String(meta.author).trim()) {
    lines.push(`<meta name="author" content="${escapeHtml(String(meta.author).trim())}">`);
  }

  if (meta.robots && String(meta.robots).trim()) {
    lines.push(`<meta name="robots" content="${escapeHtml(String(meta.robots).trim())}">`);
  }

  const ogTitle = String(meta.ogTitle || meta.title || companyName).trim();
  const ogDescription = String(meta.ogDescription || description).trim();
  const countryInfo = resolveCountry(input.country);
  lines.push(`<meta property="og:type" content="website">`);
  lines.push(`<meta property="og:locale" content="${escapeHtml(countryInfo.locale)}">`);
  lines.push(`<meta property="og:title" content="${escapeHtml(ogTitle)}">`);
  if (ogDescription) {
    lines.push(`<meta property="og:description" content="${escapeHtml(ogDescription)}">`);
  }
  if (countryInfo.code !== 'GLOBAL') {
    lines.push(`<meta name="geo.region" content="${escapeHtml(countryInfo.code)}">`);
    lines.push(`<meta name="geo.placename" content="${escapeHtml(countryInfo.name)}">`);
  }
  if (meta.ogImage && String(meta.ogImage).trim()) {
    lines.push(`<meta property="og:image" content="${escapeHtml(String(meta.ogImage).trim())}">`);
  }
  if (meta.canonicalUrl && String(meta.canonicalUrl).trim()) {
    lines.push(`<link rel="canonical" href="${escapeHtml(String(meta.canonicalUrl).trim())}">`);
  }

  return lines;
}

function getCompanyInitials(companyName) {
  const words = String(companyName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CO';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function resolveIndustryPreset(input) {
  if (input.industry && INDUSTRY_PRESETS[input.industry]) {
    return INDUSTRY_PRESETS[input.industry];
  }
  const lower = String(input.companyName || '').toLowerCase();
  if (/engineer|build|construct|architect|safe|civil|steel|safety/.test(lower)) {
    return INDUSTRY_PRESETS.engineering;
  }
  if (/estate|property|properties|homes|housing|developer|tower/.test(lower)) {
    return INDUSTRY_PRESETS.realestate;
  }
  if (/tech|soft|digital|web|cloud|cyber|media|agency|it\b/.test(lower)) {
    return INDUSTRY_PRESETS.it;
  }
  if (/clinic|hospital|med|health|care|pharma|diagnostic|dental/.test(lower)) {
    return INDUSTRY_PRESETS.healthcare;
  }
  if (/mart|shop|store|trade|enterprise|supply|traders/.test(lower)) {
    return INDUSTRY_PRESETS.commerce;
  }
  if (/school|academy|institute|college|edu|training|coaching|tutor/.test(lower)) {
    return INDUSTRY_PRESETS.education;
  }
  if (/logistic|cargo|courier|transport|express|freight|delivery|shipping/.test(lower)) {
    return INDUSTRY_PRESETS.logistics;
  }
  if (/food|cafe|restaurant|hotel|catering|kitchen|bakery|resort/.test(lower)) {
    return INDUSTRY_PRESETS.hospitality;
  }
  if (/law|legal|tax|account|audit|advocate|counsel|advisory/.test(lower)) {
    return INDUSTRY_PRESETS.legal;
  }
  if (/manufactur|factory|textile|garment|apparel|mill|industry|industries/.test(lower)) {
    return INDUSTRY_PRESETS.manufacturing;
  }
  if (/market|ads|studio|creative|brand|ecom|growth/.test(lower)) {
    return INDUSTRY_PRESETS.marketing;
  }
  return INDUSTRY_PRESETS.corporate;
}

function resolveVariant(variantKey) {
  if (variantKey && VARIANTS[variantKey]) {
    return variantKey;
  }
  return 'executive';
}

function resolveCountry(countryKey) {
  const code = String(countryKey || 'BD').trim().toUpperCase();
  return COUNTRIES[code] || COUNTRIES.BD;
}

function renderHeroSection({
  variant,
  companyName,
  address,
  phone,
  countryInfo,
  officeHours,
  einTaxId,
  regNumber,
  tagline,
  badge,
  telHref
}) {
  const callBtn = telHref
    ? `<a class="btn-hero-primary" href="tel:${escapeHtml(telHref)}">Call ${escapeHtml(phone)}</a>`
    : `<a class="btn-hero-primary" href="#contact">Contact Us</a>`;

  const taxLabel = countryInfo?.taxLabel || 'EIN / Tax ID';
  const countryDisplay = countryInfo?.name || '';

  const optionalHeroFacts = [
    countryDisplay
      ? `<div class="hero-meta-item"><div class="hero-meta-label">Country / Region</div><div class="hero-meta-val">${escapeHtml(countryDisplay)}</div></div>`
      : '',
    einTaxId
      ? `<div class="hero-meta-item"><div class="hero-meta-label">${escapeHtml(taxLabel)}</div><div class="hero-meta-val">${escapeHtml(einTaxId)}</div></div>`
      : '',
    regNumber
      ? `<div class="hero-meta-item"><div class="hero-meta-label">License / Reg. No.</div><div class="hero-meta-val">${escapeHtml(regNumber)}</div></div>`
      : ''
  ]
    .filter(Boolean)
    .join('\n        ');

  if (variant === 'editorial') {
    return `
  <header id="top" class="hero hero-editorial">
    <div class="container hero-centered">
      <div class="hero-badge">${escapeHtml(badge)}</div>
      <h1>${escapeHtml(companyName)}</h1>
      <p class="hero-lead">${escapeHtml(tagline)}</p>
      <div class="hero-actions center">
        ${callBtn}
        <a class="btn-hero-secondary" href="#projects">View Our Work</a>
        <a class="btn-hero-secondary" href="#contact">Request Proposal</a>
      </div>
      <div class="editorial-strip">
        <div><span>Office</span><strong>${escapeHtml(address)}</strong></div>
        <div><span>Direct Line</span><strong>${escapeHtml(phone)}</strong></div>
        <div><span>Hours</span><strong>${escapeHtml(officeHours)}</strong></div>${
          einTaxId ? `<div><span>EIN / Tax ID</span><strong>${escapeHtml(einTaxId)}</strong></div>` : ''
        }
      </div>
    </div>
  </header>`;
  }

  if (variant === 'minimal') {
    return `
  <header id="top" class="hero hero-minimal">
    <div class="container hero-grid">
      <div>
        <div class="hero-badge minimal-badge">${escapeHtml(badge)}</div>
        <h1>${escapeHtml(companyName)}</h1>
        <p class="hero-lead">${escapeHtml(tagline)}</p>
        <div class="hero-actions">
          ${callBtn}
          <a class="btn-hero-minimal" href="#services">Explore Services &rarr;</a>
        </div>
      </div>
      <aside class="hero-card minimal-card" aria-label="Company Quick Facts">
        <h2>Direct Office Desk</h2>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Organization</div>
          <div class="hero-meta-val">${escapeHtml(companyName)}</div>
        </div>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Location</div>
          <div class="hero-meta-val">${escapeHtml(address)}</div>
        </div>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Telephone</div>
          <div class="hero-meta-val">${
            telHref ? `<a href="tel:${escapeHtml(telHref)}">${escapeHtml(phone)}</a>` : escapeHtml(phone)
          }</div>
        </div>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Business Hours</div>
          <div class="hero-meta-val">${escapeHtml(officeHours)}</div>
        </div>
        ${optionalHeroFacts}
      </aside>
    </div>
  </header>`;
  }

  // 'executive' and 'industrial' both use a strong two-column layout with distinct visual styling via CSS classes
  return `
  <header id="top" class="hero hero-${escapeHtml(variant)}">
    <div class="container hero-grid">
      <div>
        <div class="hero-badge">${escapeHtml(badge)}</div>
        <h1>${escapeHtml(companyName)}</h1>
        <p class="hero-lead">${escapeHtml(tagline)}</p>
        <div class="hero-actions">
          ${callBtn}
          <a class="btn-hero-secondary" href="#services">Explore Services</a>
          <a class="btn-hero-secondary" href="#contact">Get Free Consultation</a>
        </div>
      </div>

      <aside class="hero-card" aria-label="Company Quick Facts">
        <h2>Official Office Details</h2>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Company</div>
          <div class="hero-meta-val">${escapeHtml(companyName)}</div>
        </div>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Head Office</div>
          <div class="hero-meta-val">${escapeHtml(address)}</div>
        </div>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Phone</div>
          <div class="hero-meta-val">${
            telHref ? `<a href="tel:${escapeHtml(telHref)}">${escapeHtml(phone)}</a>` : escapeHtml(phone)
          }</div>
        </div>
        <div class="hero-meta-item">
          <div class="hero-meta-label">Working Hours</div>
          <div class="hero-meta-val">${escapeHtml(officeHours)}</div>
        </div>
        ${optionalHeroFacts}
      </aside>
    </div>
  </header>`;
}

/**
 * Generates a rich, multi-section responsive HTML5 company website with variant support.
 */
function generateCompanySiteHtml(input = {}) {
  const companyName = String(input.companyName || '').trim();
  const address = String(input.address || '').trim();
  const phone = String(input.phone || '').trim();

  if (!companyName) {
    throw new Error('Company name is required.');
  }
  if (!address) {
    throw new Error('Company address is required.');
  }
  if (!phone) {
    throw new Error('Company phone number is required.');
  }

  const preset = resolveIndustryPreset(input);
  const variant = resolveVariant(input.variant);
  const countryInfo = resolveCountry(input.country);
  const tagline = String(input.tagline || preset.defaultTagline).trim();
  const email = String(input.email || '').trim();
  const einTaxId = String(input.einTaxId || '').trim();
  const regNumber = String(input.regNumber || '').trim();
  const officeHours = String(input.officeHours || countryInfo.defaultHours).trim();
  const theme = THEMES[input.theme] || THEMES.amber;
  const pageTitle = String(input.meta?.title || `${companyName} — Official Website`).trim();
  const metaLines = buildMetaTagLines({ ...input, tagline });
  const telHref = sanitizePhoneHref(phone);
  const initials = getCompanyInitials(companyName);
  const year = new Date().getFullYear();

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: companyName,
    description: tagline,
    telephone: phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address,
      ...(countryInfo.code !== 'GLOBAL' ? { addressCountry: countryInfo.code } : {})
    },
    ...(email ? { email } : {}),
    ...(einTaxId ? { taxID: einTaxId } : {})
  }).replace(/</g, '\\u003c');

  const headInner = [
    ...metaLines.map((line) => `  ${line}`),
    `  <title>${escapeHtml(pageTitle)}</title>`,
    `  <script type="application/ld+json">${jsonLd}</script>`
  ].join('\n');

  const serviceCardsHtml = preset.services
    .map(
      (svc, idx) => `
        <article class="service-card">
          <div class="service-num">0${idx + 1}</div>
          <h3>${escapeHtml(svc.title)}</h3>
          <p>${escapeHtml(svc.desc)}</p>
        </article>`
    )
    .join('');

  const projectsHtml = preset.projects
    .map(
      (proj) => `
        <article class="project-card">
          <div class="project-top">
            <span class="project-tag">${escapeHtml(proj.tag)}</span>
            <span class="project-meta">${escapeHtml(proj.meta)}</span>
          </div>
          <h3>${escapeHtml(proj.title)}</h3>
          <p>${escapeHtml(proj.desc)}</p>
        </article>`
    )
    .join('');

  const pillarsHtml = preset.pillars
    .map(
      (pillar, idx) => `
        <div class="pillar-card">
          <div class="pillar-index">0${idx + 1}</div>
          <div>
            <h3>${escapeHtml(pillar.title)}</h3>
            <p>${escapeHtml(pillar.desc)}</p>
          </div>
        </div>`
    )
    .join('');

  const testimonialsHtml = preset.testimonials
    .map(
      (rev) => `
        <blockquote class="review-card">
          <p class="review-quote">&ldquo;${escapeHtml(rev.quote)}&rdquo;</p>
          <footer>
            <strong>${escapeHtml(rev.author)}</strong>
            <span>${escapeHtml(rev.role)}</span>
          </footer>
        </blockquote>`
    )
    .join('');

  const faqsHtml = preset.faqs
    .map(
      (item, idx) => `
        <details class="faq-item" ${idx === 0 ? 'open' : ''}>
          <summary>${escapeHtml(item.q)}</summary>
          <p>${escapeHtml(item.a)}</p>
        </details>`
    )
    .join('');

  const heroHtml = renderHeroSection({
    variant,
    companyName,
    address,
    phone,
    countryInfo,
    officeHours,
    einTaxId,
    regNumber,
    tagline,
    badge: preset.badge,
    telHref
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
${headInner}
  <style>
    :root {
      --primary: ${theme.primary};
      --primary-dark: ${theme.primaryDark};
      --primary-soft: ${theme.primarySoft};
      --accent: ${theme.accent};
      --bg: ${theme.bg};
      --surface: ${theme.surface};
      --surface-alt: ${theme.surfaceAlt};
      --text: ${theme.text};
      --muted: ${theme.muted};
      --border: ${theme.border};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
    }
    .container {
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1.5rem;
    }
    /* Top Info Strip */
    .top-strip {
      background: var(--primary-dark);
      color: rgba(255, 255, 255, 0.92);
      font-size: 0.82rem;
      padding: 0.52rem 0;
    }
    .top-strip-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .top-strip a {
      color: #ffffff;
      font-weight: 700;
      text-decoration: none;
    }
    /* Navbar */
    .navbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.85rem 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: var(--text);
    }
    .brand-mark {
      width: 42px;
      height: 42px;
      border-radius: 11px;
      background: ${theme.heroGradient};
      color: #ffffff;
      font-weight: 800;
      font-size: 1rem;
      display: grid;
      place-items: center;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }
    .brand-name { font-weight: 800; font-size: 1.06rem; line-height: 1.2; }
    .brand-sub { font-size: 0.74rem; color: var(--muted); }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.3rem;
    }
    .nav-links a {
      color: var(--muted);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      transition: color 0.15s ease;
    }
    .nav-links a:hover { color: var(--primary); }
    .nav-cta {
      background: var(--primary);
      color: #ffffff !important;
      padding: 0.58rem 1.1rem;
      border-radius: 10px;
      font-weight: 700;
      text-decoration: none;
      font-size: 0.88rem;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
    }
    .nav-cta:hover { background: var(--primary-dark); }
    @media (max-width: 860px) {
      .nav-links a:not(.nav-cta) { display: none; }
    }
    /* Hero Variants */
    .hero {
      background: ${theme.heroGradient};
      color: #ffffff;
      padding: 5rem 0 5.5rem;
      position: relative;
      overflow: hidden;
    }
    .hero-industrial {
      background: linear-gradient(125deg, #090d16 0%, var(--primary-dark) 58%, var(--primary) 100%);
      border-bottom: 5px solid var(--accent);
    }
    .hero-minimal {
      background: linear-gradient(180deg, var(--surface) 0%, var(--surface-alt) 100%);
      color: var(--text);
      border-bottom: 1px solid var(--border);
      padding: 4.5rem 0 4.75rem;
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.25fr 0.95fr;
      gap: 2.5rem;
      align-items: center;
    }
    @media (max-width: 900px) {
      .hero-grid { grid-template-columns: 1fr; }
    }
    .hero-centered {
      text-align: center;
      max-width: 860px;
      margin: 0 auto;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.28);
      padding: 0.4rem 1rem;
      border-radius: 999px;
      font-size: 0.84rem;
      font-weight: 600;
      margin-bottom: 1.2rem;
    }
    .minimal-badge {
      background: var(--primary-soft);
      color: var(--primary-dark);
      border-color: var(--border);
    }
    .hero h1 {
      font-size: clamp(2.2rem, 4.8vw, 3.65rem);
      font-weight: 850;
      line-height: 1.12;
      letter-spacing: -0.025em;
      margin-bottom: 1.1rem;
    }
    .hero-lead {
      font-size: 1.12rem;
      opacity: 0.92;
      max-width: 620px;
      margin-bottom: 2rem;
    }
    .hero-centered .hero-lead {
      margin-left: auto;
      margin-right: auto;
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.85rem;
    }
    .hero-actions.center { justify-content: center; }
    .btn-hero-primary {
      background: #ffffff;
      color: var(--primary-dark);
      padding: 0.92rem 1.65rem;
      border-radius: 12px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 12px 26px rgba(0, 0, 0, 0.2);
    }
    .hero-minimal .btn-hero-primary {
      background: var(--primary);
      color: #ffffff;
    }
    .btn-hero-secondary {
      background: rgba(255, 255, 255, 0.13);
      border: 1px solid rgba(255, 255, 255, 0.42);
      color: #ffffff;
      padding: 0.92rem 1.4rem;
      border-radius: 12px;
      font-weight: 600;
      text-decoration: none;
    }
    .btn-hero-minimal {
      background: var(--surface);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 0.92rem 1.4rem;
      border-radius: 12px;
      font-weight: 600;
      text-decoration: none;
    }
    .editorial-strip {
      margin-top: 2.5rem;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 16px;
      padding: 1.15rem;
      text-align: left;
    }
    @media (max-width: 720px) {
      .editorial-strip { grid-template-columns: 1fr; }
    }
    .editorial-strip span {
      display: block;
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      opacity: 0.8;
    }
    .editorial-strip strong { font-size: 0.95rem; }
    .hero-card {
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.24);
      backdrop-filter: blur(12px);
      border-radius: 20px;
      padding: 1.75rem;
    }
    .hero-card.minimal-card {
      background: var(--surface);
      border: 1px solid var(--border);
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
      color: var(--text);
    }
    .hero-card h2 {
      font-size: 1.12rem;
      margin-bottom: 1.1rem;
      padding-bottom: 0.7rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }
    .hero-card.minimal-card h2 { border-bottom-color: var(--border); }
    .hero-meta-item { margin-bottom: 0.95rem; }
    .hero-meta-item:last-child { margin-bottom: 0; }
    .hero-meta-label {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      opacity: 0.78;
      margin-bottom: 0.18rem;
    }
    .hero-meta-val { font-size: 0.98rem; font-weight: 600; }
    .hero-meta-val a { color: inherit; text-decoration: none; }
    /* Stats Strip */
    .stats-wrap { margin-top: -2.25rem; position: relative; z-index: 5; }
    .hero-minimal + .stats-wrap { margin-top: 1.5rem; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1rem;
    }
    @media (max-width: 820px) {
      .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .stat-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1.35rem 1.2rem;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.07);
      text-align: center;
    }
    .stat-num { font-size: 1.55rem; font-weight: 800; color: var(--primary); line-height: 1.2; }
    .stat-label { font-size: 0.84rem; color: var(--muted); margin-top: 0.25rem; font-weight: 600; }
    /* Sections */
    .section { padding: 4.5rem 0; }
    .section-alt {
      background: var(--surface-alt);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }
    .section-head { max-width: 700px; margin-bottom: 2.5rem; }
    .eyebrow {
      display: inline-block;
      color: var(--primary-dark);
      background: var(--primary-soft);
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      margin-bottom: 0.7rem;
    }
    .section-head h2 {
      font-size: clamp(1.65rem, 3vw, 2.3rem);
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 0.6rem;
    }
    .section-head p { color: var(--muted); font-size: 1.02rem; }
    /* Services Grid */
    .services-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.35rem;
    }
    @media (max-width: 920px) { .services-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 600px) { .services-grid { grid-template-columns: 1fr; } }
    .service-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 1.75rem;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .service-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 34px rgba(15, 23, 42, 0.09);
    }
    .service-num {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--primary-soft);
      color: var(--primary-dark);
      font-weight: 800;
      display: grid;
      place-items: center;
      margin-bottom: 1rem;
    }
    .service-card h3 { font-size: 1.1rem; margin-bottom: 0.55rem; }
    .service-card p { color: var(--muted); font-size: 0.94rem; }
    /* Projects Grid */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.35rem;
    }
    @media (max-width: 760px) { .projects-grid { grid-template-columns: 1fr; } }
    .project-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 1.75rem;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
    }
    .project-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-bottom: 0.85rem;
    }
    .project-tag {
      background: var(--primary-soft);
      color: var(--primary-dark);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
    }
    .project-meta { font-size: 0.8rem; color: var(--muted); font-weight: 600; }
    .project-card h3 { font-size: 1.15rem; margin-bottom: 0.5rem; }
    .project-card p { color: var(--muted); font-size: 0.94rem; }
    /* Why Choose Us Pillars */
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.25rem;
    }
    @media (max-width: 760px) { .pillars-grid { grid-template-columns: 1fr; } }
    .pillar-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }
    .pillar-index {
      flex-shrink: 0;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--primary);
      color: #ffffff;
      font-weight: 800;
      display: grid;
      place-items: center;
    }
    .pillar-card h3 { font-size: 1.04rem; margin-bottom: 0.35rem; }
    .pillar-card p { font-size: 0.92rem; color: var(--muted); }
    /* About + Process */
    .about-grid {
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 2.5rem;
      align-items: center;
    }
    @media (max-width: 860px) { .about-grid { grid-template-columns: 1fr; } }
    .process-list { display: flex; flex-direction: column; gap: 1rem; }
    .process-item {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.25rem;
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }
    .process-badge {
      flex-shrink: 0;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: var(--primary);
      color: #ffffff;
      font-weight: 700;
      display: grid;
      place-items: center;
      font-size: 0.85rem;
    }
    .process-item h4 { font-size: 1rem; margin-bottom: 0.2rem; }
    .process-item p { font-size: 0.9rem; color: var(--muted); }
    /* Testimonials */
    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.35rem;
    }
    @media (max-width: 880px) { .reviews-grid { grid-template-columns: 1fr; } }
    .review-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.25rem;
    }
    .review-quote { font-size: 0.98rem; color: var(--text); }
    .review-card footer {
      background: transparent;
      color: inherit;
      padding: 0;
      border-top: 1px solid var(--border);
      padding-top: 0.85rem;
    }
    .review-card footer strong { display: block; font-size: 0.94rem; }
    .review-card footer span { font-size: 0.82rem; color: var(--muted); }
    /* FAQ Accordion */
    .faq-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      max-width: 880px;
    }
    .faq-item {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.1rem 1.35rem;
    }
    .faq-item summary {
      font-weight: 700;
      cursor: pointer;
      list-style: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
    .faq-item summary::after {
      content: "+";
      font-size: 1.25rem;
      color: var(--primary);
      font-weight: 700;
    }
    .faq-item[open] summary::after { content: "−"; }
    .faq-item p {
      margin-top: 0.75rem;
      color: var(--muted);
      font-size: 0.94rem;
    }
    /* CTA Banner */
    .cta-banner {
      background: ${theme.heroGradient};
      color: #ffffff;
      border-radius: 22px;
      padding: 2.75rem 2.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .cta-banner h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); margin-bottom: 0.45rem; }
    .cta-banner p { opacity: 0.9; max-width: 600px; }
    /* Contact Section */
    .contact-grid {
      display: grid;
      grid-template-columns: 0.95fr 1.05fr;
      gap: 1.75rem;
    }
    @media (max-width: 860px) { .contact-grid { grid-template-columns: 1fr; } }
    .contact-panel, .form-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
    }
    .contact-row { padding: 0.95rem 0; border-bottom: 1px solid var(--border); }
    .contact-row:last-child { border-bottom: none; }
    .contact-row small {
      display: block;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--primary);
      font-weight: 700;
      font-size: 0.74rem;
      margin-bottom: 0.25rem;
    }
    .contact-row strong, .contact-row a { font-size: 1.04rem; color: var(--text); text-decoration: none; }
    .contact-row a:hover { color: var(--primary); }
    .form-field { margin-bottom: 1rem; }
    .form-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem; }
    .form-field input, .form-field textarea {
      width: 100%;
      padding: 0.75rem 0.9rem;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-family: inherit;
      font-size: 0.95rem;
    }
    .submit-btn {
      width: 100%;
      background: var(--primary);
      color: #ffffff;
      border: none;
      border-radius: 10px;
      padding: 0.9rem 1.25rem;
      font-size: 0.98rem;
      font-weight: 700;
      cursor: pointer;
    }
    .submit-btn:hover { background: var(--primary-dark); }
    .form-note {
      margin-top: 0.75rem;
      font-size: 0.88rem;
      color: var(--primary-dark);
      font-weight: 600;
      display: none;
    }
    /* Footer */
    .site-footer {
      background: #0f172a;
      color: #cbd5e1;
      padding: 3.5rem 0 1.85rem;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1.2fr;
      gap: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    @media (max-width: 780px) { .footer-grid { grid-template-columns: 1fr; } }
    .site-footer h3, .site-footer h4 { color: #ffffff; margin-bottom: 0.75rem; }
    .site-footer p, .site-footer li, .site-footer a {
      font-size: 0.9rem;
      color: #94a3b8;
      text-decoration: none;
      list-style: none;
      margin-bottom: 0.45rem;
    }
    .site-footer a:hover { color: #ffffff; }
    .footer-bottom {
      padding-top: 1.35rem;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.82rem;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="top-strip">
    <div class="container top-strip-inner">
      <span>${escapeHtml(address)}</span>
      <span>Direct Helpline: ${
        telHref ? `<a href="tel:${escapeHtml(telHref)}">${escapeHtml(phone)}</a>` : escapeHtml(phone)
      }</span>
    </div>
  </div>

  <nav class="navbar">
    <div class="container nav-inner">
      <a class="brand" href="#top">
        <span class="brand-mark">${escapeHtml(initials)}</span>
        <div>
          <div class="brand-name">${escapeHtml(companyName)}</div>
          <div class="brand-sub">${escapeHtml(preset.badge)}</div>
        </div>
      </a>
      <div class="nav-links">
        <a href="#services">Services</a>
        <a href="#projects">Projects</a>
        <a href="#about">About</a>
        <a href="#reviews">Reviews</a>
        <a href="#faq">FAQ</a>
        <a href="#contact">Contact</a>
        ${
          telHref
            ? `<a class="nav-cta" href="tel:${escapeHtml(telHref)}">Call ${escapeHtml(phone)}</a>`
            : `<a class="nav-cta" href="#contact">Contact Us</a>`
        }
      </div>
    </div>
  </nav>

  ${heroHtml}

  <div class="container stats-wrap">
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-num">100%</div>
        <div class="stat-label">Quality &amp; Safety Focus</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">On-Time</div>
        <div class="stat-label">Reliable Project Delivery</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">Direct</div>
        <div class="stat-label">Dedicated Client Support</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">Verified</div>
        <div class="stat-label">Trusted Business Presence</div>
      </div>
    </div>
  </div>

  <section id="services" class="section">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Core Capabilities</span>
        <h2>${escapeHtml(preset.servicesTitle)}</h2>
        <p>${escapeHtml(companyName)} delivers dependable solutions tailored to your goals, backed by clear communication and strict quality standards.</p>
      </div>
      <div class="services-grid">
        ${serviceCardsHtml}
      </div>
    </div>
  </section>

  <section id="projects" class="section section-alt">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Case Highlights</span>
        <h2>${escapeHtml(preset.projectsTitle)}</h2>
        <p>Representative work delivered with precision, compliance, and client satisfaction.</p>
      </div>
      <div class="projects-grid">
        ${projectsHtml}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Why Choose Us</span>
        <h2>Why Clients Trust ${escapeHtml(companyName)}</h2>
        <p>Practical expertise, transparent pricing, and reliable execution on every assignment.</p>
      </div>
      <div class="pillars-grid">
        ${pillarsHtml}
      </div>
    </div>
  </section>

  <section id="about" class="section section-alt">
    <div class="container about-grid">
      <div>
        <span class="eyebrow">About Our Company</span>
        <h2>Committed to Excellence at Every Step</h2>
        <p style="color: var(--muted); margin-bottom: 1rem;">
          Operating from ${escapeHtml(address)}, <strong>${escapeHtml(companyName)}</strong> serves clients with integrity, technical precision, and responsive customer care.
        </p>
        <p style="color: var(--muted);">
          Whether you are planning a new initiative or need ongoing professional support, our dedicated specialists are ready to assist at ${escapeHtml(phone)}.
        </p>
      </div>
      <div class="process-list">
        <div class="process-item">
          <div class="process-badge">1</div>
          <div>
            <h4>Consultation &amp; Assessment</h4>
            <p>We review your exact requirements and propose a practical, transparent roadmap.</p>
          </div>
        </div>
        <div class="process-item">
          <div class="process-badge">2</div>
          <div>
            <h4>Execution &amp; Quality Control</h4>
            <p>Every milestone is closely supervised to maintain safety, accuracy, and speed.</p>
          </div>
        </div>
        <div class="process-item">
          <div class="process-badge">3</div>
          <div>
            <h4>Handover &amp; Ongoing Support</h4>
            <p>Full documentation and responsive post-delivery support whenever you need us.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="reviews" class="section">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Client Feedback</span>
        <h2>What Our Clients Say</h2>
        <p>Trusted by businesses, project owners, and partners across the region.</p>
      </div>
      <div class="reviews-grid">
        ${testimonialsHtml}
      </div>
    </div>
  </section>

  <section id="faq" class="section section-alt">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Common Questions</span>
        <h2>Frequently Asked Questions</h2>
        <p>Quick answers about working with ${escapeHtml(companyName)}.</p>
      </div>
      <div class="faq-list">
        ${faqsHtml}
      </div>
    </div>
  </section>

  <section class="section" style="padding-bottom: 1rem;">
    <div class="container">
      <div class="cta-banner">
        <div>
          <h2>Ready to Discuss Your Project?</h2>
          <p>Speak directly with ${escapeHtml(companyName)} at ${escapeHtml(phone)} or visit our office at ${escapeHtml(address)}.</p>
        </div>
        ${
          telHref
            ? `<a class="btn-hero-primary" href="tel:${escapeHtml(telHref)}">Call ${escapeHtml(phone)}</a>`
            : `<a class="btn-hero-primary" href="#contact">Contact Now</a>`
        }
      </div>
    </div>
  </section>

  <section id="contact" class="section">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Get In Touch</span>
        <h2>Contact ${escapeHtml(companyName)}</h2>
        <p>Visit our office, call us directly, or send an inquiry using the form below.</p>
      </div>
      <div class="contact-grid">
        <div class="contact-panel">
          <div class="contact-row">
            <small>Company Name</small>
            <strong>${escapeHtml(companyName)}</strong>
          </div>
          <div class="contact-row">
            <small>Office Address</small>
            <strong>${escapeHtml(address)}</strong>
          </div>
          <div class="contact-row">
            <small>Phone Number</small>
            <strong>${
              telHref ? `<a href="tel:${escapeHtml(telHref)}">${escapeHtml(phone)}</a>` : escapeHtml(phone)
            }</strong>
          </div>${
            email
              ? `
          <div class="contact-row">
            <small>Email Address</small>
            <strong><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></strong>
          </div>`
              : ''
          }
          <div class="contact-row">
            <small>Country / Region</small>
            <strong>${escapeHtml(countryInfo.name)}</strong>
          </div>
          <div class="contact-row">
            <small>Office Hours</small>
            <strong>${escapeHtml(officeHours)}</strong>
          </div>${
            einTaxId
              ? `
          <div class="contact-row">
            <small>${escapeHtml(countryInfo.taxLabel)}</small>
            <strong>${escapeHtml(einTaxId)}</strong>
          </div>`
              : ''
          }${
            regNumber
              ? `
          <div class="contact-row">
            <small>Business License / Reg. No.</small>
            <strong>${escapeHtml(regNumber)}</strong>
          </div>`
              : ''
          }
        </div>

        <form class="form-panel" name="contact" method="POST" data-netlify="true" onsubmit="event.preventDefault(); document.getElementById('inquiryAck').style.display='block'; this.reset();">
          <input type="hidden" name="form-name" value="contact">
          <div class="form-field">
            <label for="inqName">Your Name</label>
            <input id="inqName" name="name" type="text" required placeholder="Enter your full name">
          </div>
          <div class="form-field">
            <label for="inqPhone">Phone Number</label>
            <input id="inqPhone" name="phone" type="tel" required placeholder="Your contact number">
          </div>
          <div class="form-field">
            <label for="inqMsg">Project / Inquiry Details</label>
            <textarea id="inqMsg" name="message" rows="4" required placeholder="Tell us how we can help..."></textarea>
          </div>
          <button type="submit" class="submit-btn">Send Inquiry</button>
          <p id="inquiryAck" class="form-note">Thank you! Your message has been received. You can also call ${escapeHtml(phone)} directly.</p>
        </form>
      </div>
    </div>
  </section>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3>${escapeHtml(companyName)}</h3>
          <p>${escapeHtml(tagline)}</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#top">Home</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#projects">Projects</a></li>
            <li><a href="#about">About Us</a></li>
            <li><a href="#faq">FAQ</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4>Contact Office</h4>
          <p>${escapeHtml(address)} (${escapeHtml(countryInfo.name)})</p>
          <p>Phone: ${
            telHref ? `<a href="tel:${escapeHtml(telHref)}">${escapeHtml(phone)}</a>` : escapeHtml(phone)
          }</p>
          ${email ? `<p>Email: <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>` : ''}
          ${einTaxId ? `<p>${escapeHtml(countryInfo.taxLabel)}: ${escapeHtml(einTaxId)}</p>` : ''}
          ${regNumber ? `<p>Reg / License: ${escapeHtml(regNumber)}</p>` : ''}
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${year} ${escapeHtml(companyName)}. All rights reserved.</span>
        <span>Official Business Profile</span>
      </div>
    </div>
  </footer>
</body>
</html>
`;

  const sha1 = crypto.createHash('sha1').update(html, 'utf8').digest('hex');

  return {
    html,
    headSection: `<head>\n${headInner}\n</head>`,
    metaLines,
    sha1
  };
}

module.exports = {
  COUNTRIES,
  THEMES,
  VARIANTS,
  INDUSTRY_PRESETS,
  escapeHtml,
  extractVerificationContent,
  parseRawHeadTags,
  buildMetaTagLines,
  generateCompanySiteHtml
};
