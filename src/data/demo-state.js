import { ASSETS } from './assets.js';

export function getDefaultState() {
  return {
    activeNav: 'inbox',
    selectedEmailId: 'mail-alana',
    userStatus: 'online',
    searchQuery: '',
    globalCategory: 'all',
    globalStatus: 'all',
    chartTimeframe: '7d',
    chartCrossFilter: null,
    widgetPages: { webinars: 0, events: 0, tasks: 0 },
    tableState: {
      search: '',
      filter: 'all',
      sortBy: 'date',
      sortDir: 'desc',
      page: 1,
      perPage: 5,
      selectedIds: []
    },
    notifications: [
      { id: 'n1', title: 'Alana Coleton mengirim lampiran baru', desc: 'Video Presentation (8.5 mb) & Reel Showcase', time: '5 mnt lalu', read: false },
      { id: 'n2', title: 'Pengingat: Morning Projects Meeting', desc: 'Mulai pukul 09:00 AM bersama 6 anggota tim', time: '22 mnt lalu', read: false },
      { id: 'n3', title: 'Tugas Mendesak: Heroes Design Concept', desc: 'Tenggat hari ini pukul 14:00 WIB', time: '1 jam lalu', read: false },
      { id: 'n4', title: 'Brendan Walsh memperbarui rute kantor', desc: 'Heroes HQ Residences — 2.3 km dari lokasi Anda', time: '3 jam lalu', read: true }
    ],
    emails: [
      {
        id: 'mail-brendan',
        sender: 'Brendan Walsh',
        role: 'Principal Architect at Heroes',
        email: 'brendan.walsh@heroes.studio',
        avatar: ASSETS.brendan,
        subject: 'Potential Office Review',
        timeRange: '09:45 AM - 10:15 PM',
        date: '2026-11-21',
        dateDisplay: '21 November, 2026',
        preview: 'Site visit summary for Heroes HQ Residences on Market St with updated commute route.',
        body: [
          'Hey David,',
          'I just wrapped up the architectural walkthrough for Heroes HQ Residences on Market St. The natural light across the north studio wing is remarkable, and the collaborative floor plan fits our Q1 expansion effortlessly.',
          'I attached the route card with estimated drive time (45 min from current hub, 2.3 km from downtown transit). Let me know if you want to lock in the executive inspection slot tomorrow morning.'
        ],
        category: 'Work',
        status: 'Unread',
        folder: 'inbox',
        starred: true,
        spam: false,
        featuredLocation: {
          distance: '2.3 km',
          name: 'Heroes HQ Residences',
          address: 'Market St, San Francisco, CA',
          duration: '45 min',
          mode: 'by car',
          image: ASSETS.office
        },
        attachments: [
          { name: 'Floorplan Blueprint', size: '14.2 mb', type: 'pdf' },
          { name: 'Exterior Daylight Reel', size: '64.0 mb', type: 'video' }
        ],
        replies: []
      },
      {
        id: 'mail-alana',
        sender: 'Alana Coleton',
        role: 'Product Manager at Heroes',
        email: 'alana.coleton@heroes.studio',
        avatar: ASSETS.alana,
        subject: 'Q4 Product Launch & Media Assets',
        timeRange: '11:20 AM - 12:00 PM',
        date: '2026-11-21',
        dateDisplay: '21 November, 2026',
        preview: 'Finalized keynote video presentation and reel showcase ready for executive sign-off.',
        body: [
          'Hey David,',
          'We have finalized all motion cuts and interactive prototypes for the Heroes 3.0 release. Every visual module has been calibrated for our new Royal Indigo and Amber Gold identity, ensuring high readability across desktop and tablet displays.',
          'Below you will find both the compressed Video Presentation for the partner deck and the high-bitrate Reel Showcase for tomorrow’s main stage stream. Reply directly here if you want any final timing tweaks before we publish.'
        ],
        category: 'Work',
        status: 'Read',
        folder: 'inbox',
        starred: true,
        spam: false,
        attachments: [
          { name: 'Video Presentation', size: '8.5 mb', type: 'video' },
          { name: 'Reel Showcase', size: '250.4 mb', type: 'video' }
        ],
        replies: []
      },
      {
        id: 'mail-adriana',
        sender: 'Adriana Livingston',
        role: 'VP Partnerships at NovaMedia',
        email: 'adriana@novamedia.co',
        avatar: ASSETS.adriana,
        subject: 'Business Offer',
        timeRange: '10:15 AM',
        date: '2026-11-20',
        dateDisplay: '20 November, 2026',
        preview: 'Need some help in growing your social media? We have got you covered with our Q1 creator plan.',
        body: [
          'Hey David,',
          'Following our conversation last week, we prepared a tailored multi-channel growth partnership for Heroes. Our creator studio can amplify your product launch across YouTube, LinkedIn, and interactive livestreams.',
          'We included flexible quarterly milestones and transparent attribution dashboards. Would love to jump on a quick 15-minute call this Thursday.'
        ],
        category: 'Offer',
        status: 'Unread',
        folder: 'inbox',
        starred: false,
        spam: false,
        attachments: [
          { name: 'Partnership Proposal 2026', size: '4.1 mb', type: 'pdf' }
        ],
        replies: []
      },
      {
        id: 'mail-donny',
        sender: 'Donny Richards',
        role: 'Engineering Lead at Heroes',
        email: 'donny.richards@heroes.studio',
        avatar: ASSETS.donny,
        subject: 'Team Stand Up',
        timeRange: '09:45 AM - 10:15 PM',
        date: '2026-11-20',
        dateDisplay: '20 November, 2026',
        preview: 'Sprint velocity reached 86% completion across frontend analytics and design tokens.',
        body: [
          'Hey David,',
          'Quick sync before our daily stand-up: the engineering team closed 14 of 16 story points for the Heroes Workspace release. Performance benchmarks show sub-50ms chart updates and zero console warnings.',
          'Remaining two items are QA polish on mobile navigation and final localization review.'
        ],
        category: 'Meeting',
        status: 'Replied',
        folder: 'inbox',
        starred: true,
        spam: false,
        progressBar: 86,
        attachments: [],
        replies: [
          { author: 'David Kovington', time: '09:52 AM', text: 'Awesome progress Donny! Let us review the mobile drawer right after stand-up.' }
        ]
      },
      {
        id: 'mail-diana',
        sender: 'Diana from Heroes Studio',
        role: 'Content Director',
        email: 'diana@heroes.studio',
        avatar: '',
        brandBadge: 'H',
        subject: 'Hot Upcoming Shows',
        timeRange: 'Yesterday',
        date: '2026-11-19',
        dateDisplay: '19 November, 2026',
        preview: 'Curated lineup of upcoming design documentaries, live product teardowns, and creator showcases.',
        body: [
          'Hey David,',
          'Our December editorial calendar is officially locked! Highlights include a behind-the-scenes documentary on minimalist interface craft and three live AMA sessions with leading product architects.',
          'Check the attached preview reel and let us know which session you would like to host.'
        ],
        category: 'Release',
        status: 'Read',
        folder: 'inbox',
        starred: false,
        spam: false,
        attachments: [
          { name: 'December Show Lineup', size: '19.8 mb', type: 'video' }
        ],
        replies: []
      },
      {
        id: 'mail-sent-1',
        sender: 'Marcus Vance',
        role: 'Finance Director at Heroes',
        email: 'marcus.vance@heroes.studio',
        avatar: ASSETS.brendan,
        subject: 'Q4 Budget Sign-off & Cloud Credits',
        timeRange: '14:30 PM',
        date: '2026-11-18',
        dateDisplay: '18 November, 2026',
        preview: 'Approved Q4 infrastructure allocation and design tooling budget for all squads.',
        body: [
          'Hi Marcus,',
          'Sharing the finalized Q4 allocation sheet for the Heroes design and engineering teams. All vendor renewals are consolidated under our annual tier.'
        ],
        category: 'Work',
        status: 'Replied',
        folder: 'sent',
        starred: false,
        spam: false,
        attachments: [],
        replies: []
      },
      {
        id: 'mail-sent-2',
        sender: 'Elena Rostova',
        role: 'Head of Design Systems',
        email: 'elena@heroes.studio',
        avatar: ASSETS.adriana,
        subject: 'Royal Indigo Token Specification v2.4',
        timeRange: '11:05 AM',
        date: '2026-11-17',
        dateDisplay: '17 November, 2026',
        preview: 'Updated contrast ratios and spacing tokens for the unified Heroes web suite.',
        body: [
          'Hi Elena,',
          'Attached is the verified Royal Indigo and Amber Gold token map. Every surface passes WCAG AA contrast.'
        ],
        category: 'Release',
        status: 'Read',
        folder: 'sent',
        starred: true,
        spam: false,
        attachments: [],
        replies: []
      },
      {
        id: 'mail-draft-1',
        sender: 'Board Advisory Group',
        role: 'Executive Stakeholders',
        email: 'advisors@heroes.studio',
        avatar: ASSETS.alana,
        subject: '2027 Roadmap & International Expansion Draft',
        timeRange: 'Draft',
        date: '2026-11-21',
        dateDisplay: '21 November, 2026',
        preview: 'Working draft covering APAC launch milestones, enterprise SLA tiers, and hiring plan.',
        body: [
          'Dear Advisors,',
          'Here is our preliminary roadmap for 2027 focusing on enterprise collaboration and AI-assisted workflows.'
        ],
        category: 'Work',
        status: 'Urgent',
        folder: 'drafts',
        starred: false,
        spam: false,
        attachments: [],
        replies: []
      }
    ],
    webinars: [
      { id: 'web-1', time: '10:30', dateShort: '21 NOV', date: '2026-11-21', title: 'Brainstorm and how to use it', host: 'David Kovington', avatar: ASSETS.david, attendees: 148, category: 'Workshop', status: 'Live Soon' },
      { id: 'web-2', time: '12:45', dateShort: '21 NOV', date: '2026-11-21', title: 'Social media promo and commercials', host: 'Alana Coleton', avatar: ASSETS.alana, attendees: 215, category: 'Marketing', status: 'Scheduled' },
      { id: 'web-3', time: '15:00', dateShort: '22 NOV', date: '2026-11-22', title: 'Design Systems at Scale in Heroes', host: 'Brendan Walsh', avatar: ASSETS.brendan, attendees: 310, category: 'Design', status: 'Scheduled' },
      { id: 'web-4', time: '16:30', dateShort: '23 NOV', date: '2026-11-23', title: 'Zero-Latency Frontend Architecture', host: 'Donny Richards', avatar: ASSETS.donny, attendees: 184, category: 'Engineering', status: 'Completed' }
    ],
    events: [
      { id: 'evt-1', organizer: 'David Kovington', title: 'Morning Projects Meeting', timeRange: '09:00 AM - 10:00 AM', date: '2026-11-21', extraCount: 5, location: 'Heroes HQ Room A', status: 'Confirmed', avatars: [ASSETS.brendan, ASSETS.adriana] },
      { id: 'evt-2', organizer: 'Alana Coleton', title: 'Heroes 3.0 Keynote Rehearsal', timeRange: '01:30 PM - 02:30 PM', date: '2026-11-21', extraCount: 3, location: 'Studio Stage 2', status: 'Confirmed', avatars: [ASSETS.alana, ASSETS.donny] },
      { id: 'evt-3', organizer: 'Brendan Walsh', title: 'Office Architecture Site Tour', timeRange: '04:00 PM - 05:15 PM', date: '2026-11-22', extraCount: 4, location: 'Market St, SF', status: 'Pending', avatars: [ASSETS.brendan, ASSETS.david] }
    ],
    tasks: [
      { id: 'tsk-1', title: 'Heroes Design Concept', time: '2:00 PM', date: '2026-11-21', priority: 'Urgent', done: true, assignee: 'Alana Coleton', category: 'Design' },
      { id: 'tsk-2', title: 'Heroes Dashboard Task', time: '16:00 PM', date: '2026-11-21', priority: 'To-do', done: false, assignee: 'David Kovington', category: 'Frontend' },
      { id: 'tsk-3', title: 'Audit Chart.js Responsiveness', time: '17:30 PM', date: '2026-11-22', priority: 'In Progress', done: false, assignee: 'Donny Richards', category: 'Engineering' },
      { id: 'tsk-4', title: 'Finalize Partner Press Kit', time: '10:00 AM', date: '2026-11-23', priority: 'To-do', done: false, assignee: 'Adriana Livingston', category: 'Marketing' },
      { id: 'tsk-5', title: 'Review Market St Lease Terms', time: '11:30 AM', date: '2026-11-23', priority: 'Urgent', done: false, assignee: 'Brendan Walsh', category: 'Operations' }
    ],
    labels: [
      { id: 'lbl-1', name: 'Work', color: '#4F46E5', description: 'Komunikasi inti proyek & operasional tim Heroes', count: 14, status: 'Active' },
      { id: 'lbl-2', name: 'Offer', color: '#F59E0B', description: 'Proposal kemitraan, sponsor, dan penawaran bisnis', count: 6, status: 'Active' },
      { id: 'lbl-3', name: 'Meeting', color: '#10B981', description: 'Undangan stand-up, review sprint, dan notulen rapat', count: 9, status: 'Active' },
      { id: 'lbl-4', name: 'Release', color: '#7C3AED', description: 'Peluncuran fitur baru, aset media, dan rilis publik', count: 8, status: 'Active' }
    ]
  };
}
