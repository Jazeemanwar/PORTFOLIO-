export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  highlights: readonly string[];
}

export interface ProfileData {
  name: string;
  initials: string;
  shortName: string;
  role: string;
  tagline: string;
  location: string;
  availability: string;
  bio: readonly string[];
  education: EducationEntry;
  goals: readonly string[];
}

// TODO: Replace remaining placeholder values below with your real bio, education, and goals.
export const PROFILE: ProfileData = {
  name: 'Jazeem Anwar V.P.',
  initials: 'JA',
  shortName: 'Data Desk',
  role: 'TODO: Aspiring Data Scientist & Software Engineer',
  tagline:
    'TODO: Add a one-line headline describing your focus across ML systems, data analysis, and web engineering.',
  location: 'TODO: City, Country',
  availability: 'TODO: Seeking Software / Data Science Internships',
  bio: [
    'TODO: Write 2–3 concise sentences about yourself — what drew you to computer science and data science, what kinds of problems you enjoy solving, and what you are building right now.',
    'TODO: Optionally highlight a key area of curiosity such as predictive modelling, data visualization, or full-stack tooling.',
  ],
  education: {
    degree: 'TODO: B.Tech in Computer Science & Engineering (Data Science)',
    institution: 'TODO: Your University / Institute Name',
    period: 'TODO: 2023 – 2027',
    highlights: [
      'TODO: Relevant coursework (e.g., Machine Learning, DBMS, Data Structures, Statistics)',
      'TODO: Clubs, hackathons, or academic honors (verifiable items only)',
    ],
  },
  goals: [
    'TODO: Goal 1 — e.g., Build and deploy end-to-end ML pipelines with clean web interfaces.',
    'TODO: Goal 2 — e.g., Contribute to open-source data tooling and join an engineering team.',
  ],
};
