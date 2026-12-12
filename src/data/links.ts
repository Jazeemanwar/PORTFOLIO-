export interface SocialLink {
  id: 'github' | 'linkedin';
  label: string;
  handle: string;
  url: string;
}

export interface LinksData {
  email: string;
  emailHref: string;
  socials: readonly SocialLink[];
  resumeUrl: string;
  resumeFileName: string;
  resumeSummary: string;
  copyrightName: string;
}

// TODO: Replace remaining placeholder email and resume PDF file.
export const LINKS: LinksData = {
  email: 'TODO: you@example.com',
  emailHref: 'mailto:you@example.com',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: '@Jazeemanwar',
      url: 'https://github.com/Jazeemanwar',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/jazeem-anwar-61abb8429',
      url: 'https://www.linkedin.com/in/jazeem-anwar-61abb8429',
    },
  ],
  resumeUrl: '/resume.pdf',
  resumeFileName: 'Resume.pdf',
  resumeSummary:
    'TODO: Replace public/resume.pdf with your up-to-date resume PDF before deploying.',
  copyrightName: 'Jazeem Anwar V.P.',
};
