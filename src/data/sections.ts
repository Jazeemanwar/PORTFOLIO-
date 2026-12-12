export type SectionId = 'hub' | 'about' | 'projects' | 'skills' | 'resume' | 'contact';

export type InteractiveObjectName = 'monitor' | 'notebook' | 'shelf' | 'folder' | 'phone';

export interface SectionMeta {
  id: SectionId;
  label: string;
  objectName?: InteractiveObjectName;
  objectLabel?: string;
  description: string;
  shortcut: string;
}

export const SECTION_IDS: readonly SectionId[] = [
  'hub',
  'about',
  'projects',
  'skills',
  'resume',
  'contact',
];

export const SECTIONS: readonly SectionMeta[] = [
  {
    id: 'hub',
    label: 'Desk',
    description: 'Overview of the interactive Data Desk workspace.',
    shortcut: 'Esc',
  },
  {
    id: 'about',
    label: 'About',
    objectName: 'notebook',
    objectLabel: 'Notebook & Pen',
    description: 'Background, B.Tech CSE (Data Science) studies, and goals.',
    shortcut: '1',
  },
  {
    id: 'projects',
    label: 'Projects',
    objectName: 'monitor',
    objectLabel: 'Desktop Monitor',
    description: 'Selected data science and software engineering builds.',
    shortcut: '2',
  },
  {
    id: 'skills',
    label: 'Skills',
    objectName: 'shelf',
    objectLabel: 'Corner Bookcase',
    description: 'Languages, Data/ML frameworks, web stack, and tooling.',
    shortcut: '3',
  },
  {
    id: 'resume',
    label: 'Resume',
    objectName: 'folder',
    objectLabel: 'Desk File Rack',
    description: 'View or download a PDF copy of my resume.',
    shortcut: '4',
  },
  {
    id: 'contact',
    label: 'Contact',
    objectName: 'phone',
    objectLabel: 'Desk Comm Unit',
    description: 'Email, GitHub, and LinkedIn links.',
    shortcut: '5',
  },
];

export const PANEL_SECTIONS: readonly SectionMeta[] = SECTIONS.filter((s) => s.id !== 'hub');

export type ComputerSectionId = 'skills';

export function isComputerSection(section: SectionId): section is ComputerSectionId {
  return section === 'skills';
}

export const UI_COPY = {
  brandFallbackTitle: 'The Data Desk',
  skipToContent: 'Skip to main content',
  loader: {
    heading: 'Preparing The Data Desk',
    subheading: 'Setting up interactive 3D workspace…',
    switchTo2D: 'Open fast 2D view instead',
  },
  nav: {
    menuOpenLabel: 'Open navigation menu',
    menuCloseLabel: 'Close navigation menu',
    mode3D: '3D',
    mode2D: '2D',
    modeToggleAria: 'Switch between 3D desk and 2D layout',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    muteAria: 'Mute ambient audio',
    unmuteAria: 'Enable ambient audio',
    lampTooltip: 'Toggle Theme',
    lampAria: 'Desk Lamp — Toggle Light or Dark Theme',
  },
  hero: {
    kicker: 'THE DATA DESK',
    exploreHint: 'Scroll down to open items · Drag to look around · Click pins',
    primaryCta: 'View Projects',
    secondaryCta: 'About Me',
    hideCardAria: 'Minimize intro card to view room',
    showCardLabel: 'Show Intro',
    scrollPrompt: 'Scroll to explore',
  },
  intro: {
    kicker: 'THE DATA DESK',
    badge: 'INTERACTIVE 3D PORTFOLIO',
    statusPreparing: 'Calibrating 3D workspace…',
    statusEntering: 'Entering workspace…',
    skipButton: 'Skip Intro',
    skipAria: 'Skip intro animation and enter the 3D desk',
    replayLabel: 'Replay Intro',
    replayAria: 'Replay website intro sequence',
    startedAnnouncement: 'Playing portfolio intro.',
    completedAnnouncement: 'Entered The Data Desk workspace.',
  },
  scrollRail: {
    ariaLabel: 'Section scroll progress',
  },
  panel: {
    backToDesk: 'Back to Desk',
    closePanelAria: 'Close panel and return to desk',
    openedAnnouncementPrefix: 'Opened section:',
    returnedToDeskAnnouncement: 'Returned to desk overview.',
  },
  about: {
    educationTitle: 'Education',
    goalsTitle: 'Current Focus & Goals',
  },
  projects: {
    codeLabel: 'Source Code',
    demoLabel: 'Live Demo',
    emptyMessage: 'TODO: Add your featured projects in src/data/projects.ts.',
  },
  projectsGalaxy: {
    projectLabelPrefix: 'Project:',
    overviewButton: 'Solar System',
    backToDeskButton: 'Back to Desk',
    closeProjectAria: 'Zoom back to Solar System overview',
    exploreHint: 'Drag to orbit · Scroll to zoom · Click a planet to inspect',
  },
  projectsVideo: {
    dialogLabel: 'Projects Video Showcase',
    terminalTitle: 'PROJECTS.REEL // INSIDE MONITOR',
    playingBadge: 'PLAYING',
    pausedBadge: 'PAUSED',
    clipPrefix: 'CLIP',
    playAria: 'Play project video reel',
    pauseAria: 'Pause project video reel',
    prevAria: 'Previous project clip',
    nextAria: 'Next project clip',
    exitLabel: 'Exit Monitor',
    exitAria: 'Exit computer monitor and return to desk',
    controlsHint: 'Space Play/Pause · ←/→ Switch Clip · Esc Exit',
    chapterPrefix: 'Jump to project:',
  },
  skillsVideo: {
    dialogLabel: 'Skills Video Showcase',
    terminalTitle: 'SKILLS.REEL // INSIDE MONITOR',
    playingBadge: 'PLAYING',
    pausedBadge: 'PAUSED',
    clipPrefix: 'MODULE',
    countUnit: 'SKILLS',
    playAria: 'Play skills video reel',
    pauseAria: 'Pause skills video reel',
    prevAria: 'Previous skill group',
    nextAria: 'Next skill group',
    exitLabel: 'Exit Monitor',
    exitAria: 'Exit computer monitor and return to desk',
    controlsHint: 'Space Play/Pause · ←/→ Switch Module · Esc Exit',
    chapterPrefix: 'Jump to skill group:',
    emptyMessage: 'Add skill groups in src/data/skills.ts.',
  },
  skills: {
    subtitle: 'Grouped across programming, ML/data workflows, web development, and tools.',
  },
  resume: {
    cardTitle: 'Curriculum Vitae / Resume',
    previewHint: 'Preview or download the PDF file stored in public/resume.pdf.',
    viewButton: 'Open PDF',
    downloadButton: 'Download PDF',
  },
  contact: {
    emailLabel: 'Email',
    copyEmail: 'Copy email',
    copiedEmail: 'Copied!',
    profilesLabel: 'Profiles',
  },
  fallback: {
    badge: '2D Accessible View',
    switchTo3D: 'Launch 3D Desk',
    autoNoticeReducedMotion: 'Showing 2D mode because reduced motion is enabled.',
    autoNoticeNoWebGL: 'Showing 2D mode because WebGL is unavailable on this browser.',
    autoNoticeLowTier: 'Showing fast 2D mode for this device tier.',
  },
  footer: {
    keyboardHint: 'Keyboard: Tab to navigate · Enter to open · Esc to return',
    builtWith: 'Built with React, Three.js & TypeScript',
  },
} as const;
