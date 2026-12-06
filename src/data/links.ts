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

// TODO: Replace all placeholder contact links, handles, and resume PDF file.
export const LINKS: LinksData = {
  email: 'TODO: you@example.com',
  emailHref: 'mailto:you@example.com',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'TODO: @your-username',
      url: 'https://github.com/your-username',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'TODO: in/your-profile',
      url: 'https://www.linkedin.com/in/your-profile',
    },
  ],
  resumeUrl: '/resume.pdf',
  resumeFileName: 'Resume.pdf',
  resumeSummary:
    'TODO: Replace public/resume.pdf with your up-to-date resume PDF before deploying.',
  copyrightName: 'Jazeem Anwar V.P.',
};
