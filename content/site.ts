/**
 * All the words on the site live here. Change this file and the site updates.
 * Leave a value as '' to hide its button. Only add things that are true.
 */
export type Project = {
  slug: 'oracy' | 'teamup' | 'sipora';
  name: string;
  line: string;
  year: string;
  role: string;
  team: string;
  tags: string[];
  image: string;
  alt: string;
  screens: string[];   // more pictures that fly past around the project
  live: string;
  code: string;
  problem: string;
  decisions: { title: string; text: string }[];
  screen?: { src: string; alt: string; caption: string; width: number; height: number };
  numbers: { value: string; label: string }[];
  note: string;
  next: string;
};

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://portfolio-k5bi.vercel.app',
  name: 'Shivendra Pratap Singh',
  role: 'Designer and full stack developer',
  line: 'I design interfaces and build the code behind them.',
  intro: 'Third-year computer science student at GLA University. Looking for a product, UI or frontend internship.',
  location: 'Uttar Pradesh, India',
  availability: 'Open to remote work and relocation',
  email: 'pratapshivendra111@gmail.com',
  resume: 'resume.pdf',
  github: 'https://github.com/Shivendrapratapsingh306',
  linkedin: '',
  behance: '',
  booking: '',      // paste a Calendly or Cal.com link to show "Book a call"
  about: [
    'I work on both sides of a product: how a screen looks and behaves, and the code that makes it real.',
    'So far I have led the frontend of a five-person project, built the interview flow of an AI product, and made a 3D bottle in code. I use Claude Code while building, including on this site.',
  ],
  education: 'B.Tech (Hons.) Computer Science, GLA University, 2024 to 2028',
  tools: ['Figma', 'React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Three.js', 'Node.js', 'MongoDB', 'FastAPI', 'Claude Code'],
  capabilities: [
    { title: 'Interface design', text: 'Layouts, states and flows, drawn in Figma or straight in code.', proof: '19 pages in TeamUp' },
    { title: 'Frontend engineering', text: 'React and Next.js pages that work on phones and laptops.', proof: 'TeamUp and Oracy' },
    { title: 'AI features', text: 'LLM output that has to show its evidence before a user sees it.', proof: 'The Oracy report' },
    { title: '3D on the web', text: 'Objects made in code with Three.js, light enough for a phone.', proof: 'Sipora and this site' },
  ],
  recognition: { big: 'Top 5', of: 'of 100 teams', where: 'National Hackathon, Chandigarh University' },
  certificates: ['Artificial Intelligence, TechGyaan (IIT Delhi), 2025', 'Database and SQL, Infosys Springboard, 2025', 'Introduction to Python, Infosys Springboard, 2024', 'Python (Basics), HackerRank, 2024'],
};

export const projects: Project[] = [
  {
    slug: 'oracy', name: 'Oracy', year: '2026',
    line: 'AI interview practice with feedback you can check.',
    role: 'Video interview, from questions to report',
    team: 'Four people. Teammates took the quiz, resume analysis, and the admin panel and backend.',
    tags: ['Next.js', 'FastAPI', 'Gemini', 'MediaPipe'],
    image: 'images/oracy.webp', alt: 'Oracy coaching report with practice, speech and camera scores',
    screens: ['images/fly-oracy-1.webp', 'images/fly-oracy-2.webp', 'images/fly-oracy-3.webp', 'images/fly-oracy-4.webp'],
    live: 'https://oracy-novfinal.vercel.app', code: 'https://github.com/Shivendrapratapsingh306/oracy_novfinal',
    problem: 'AI feedback sounds confident even when it is wrong. If a practice tool praises something you never said, you stop trusting the whole report.',
    decisions: [
      { title: 'Every comment needs evidence', text: 'The AI must point each comment to something in the interview. If a reference does not exist, the AI report is thrown away and measured results are shown instead.' },
      { title: 'Marks that work without an AI key', text: 'Answers are marked out of 10 by a small model that compares them with an ideal answer, so scoring works even when the AI service is down.' },
      { title: 'Video is checked in the browser', text: 'The interview video is not uploaded. The server gets the audio and number summaries, plus a small picture with each rule warning, which the candidate agrees to first.' },
    ],
    screen: { src: 'images/oracy-report.webp', alt: 'The full Oracy coaching report', caption: 'The report screen, shown with sample data', width: 1632, height: 1776 },
    numbers: [{ value: '0.83', label: 'marks off on average, out of 10' }, { value: '2.83', label: 'marks off if you always guess the average' }, { value: '810', label: 'unseen test answers' }],
    note: 'The test answers were generated from the question bank, so real spoken answers will score less accurately.',
    next: 'Test the scoring with real interviews. Posture and gaze are still only estimates.',
  },
  {
    slug: 'teamup', name: 'TeamUp', year: '2026',
    line: 'Finds hackathon teammates who fill your gaps.',
    role: 'Frontend lead',
    team: 'Five people. Teammates worked on matching, teams and safety, and the chat server.',
    tags: ['React', 'Tailwind CSS', 'Socket.io', 'MongoDB'],
    image: 'images/teamup.webp', alt: 'TeamUp chat between two matched teammates',
    screens: ['images/fly-teamup-1.webp', 'images/fly-teamup-2.webp', 'images/fly-teamup-3.webp', 'images/fly-teamup-4.webp'],
    live: 'https://teamup-sigma-rouge.vercel.app/', code: 'https://github.com/Shivendrapratapsingh306/fullstack_9dec',
    problem: 'Most matching tools pair people who are alike. In a hackathon that gives you two frontend developers and no backend.',
    decisions: [
      { title: 'Show why, not just how much', text: 'Each match explains its score, so people can see which gap the other person fills before they decide.' },
      { title: 'No duplicate messages', text: 'A message can arrive twice, from the server reply and from the live connection. Each one carries its own ID, so the chat shows it once.' },
      { title: 'Your words are never lost', text: 'If sending fails, the message goes back into the box so you can try again.' },
    ],
    screen: { src: 'images/teamup-chat.webp', alt: 'TeamUp chat screen with matches, read receipts and a typing message', caption: 'The chat screen, shown with sample people', width: 1770, height: 1200 },
    numbers: [{ value: '19', label: 'React pages' }, { value: '3', label: 'kinds of user: participants, organisers, admins' }, { value: '40%', label: 'of the match score is about filling gaps' }],
    note: 'These numbers describe what was built. The app has not been tested with a large group of users yet.',
    next: 'Watch a few real teams use it, and fix the steps where they get stuck.',
  },
  {
    slug: 'sipora', name: 'Sipora', year: '2026',
    line: 'A 3D bottle built entirely in code.',
    role: 'Frontend developer',
    team: 'Solo project for a made-up brand.',
    tags: ['Three.js', 'JavaScript', 'Vite'],
    image: 'images/sipora.webp', alt: 'Five Sipora bottles in blue, silver, black, green and pink',
    screens: ['images/fly-sipora-1.webp', 'images/fly-sipora-2.webp', 'images/fly-sipora-3.webp', 'images/fly-sipora-4.webp'],
    live: 'https://sipora-bottle-1d1249.netlify.app/', code: 'https://github.com/Shivendrapratapsingh306/Sipora',
    problem: 'Product photos are flat, and a ready-made 3D model can be heavy to load. Sipora shows a bottle you can turn and customise without downloading a model file.',
    decisions: [
      { title: 'The bottle is drawn by code', text: 'The shape, cap and surface are generated in the browser with Three.js, so there is no model file to download.' },
      { title: 'Options change the real object', text: 'Picking a colour or size updates the 3D bottle itself, not a separate picture.' },
      { title: 'A way past the intro', text: 'The opening animation has a skip button, so nobody has to wait to see the product.' },
    ],
    numbers: [{ value: '5', label: 'colour finishes' }, { value: '3', label: 'sizes' }, { value: '0', label: 'model files to download' }],
    note: 'Sipora is a concept. The brand is not real and nothing is for sale.',
    next: 'Add a flat picture for browsers that cannot show 3D. This site already has that fallback.',
  },
];
