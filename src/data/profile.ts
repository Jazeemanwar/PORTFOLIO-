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

// TODO: Personalize bio, location, institution, study period, and goals with your exact details.
export const PROFILE: ProfileData = {
  name: 'Jazeem Anwar V.P.',
  initials: 'JA',
  shortName: 'Data Desk',
  role: 'Aspiring Data Scientist & Software Engineer',
  tagline: 'Exploring machine learning systems, data analysis, and interactive web engineering.',
  location: '', // TODO: Add City, Country
  availability: 'Seeking Software & Data Science Internships',
  bio: [
    'Computer Science & Engineering (Data Science) undergraduate building machine learning workflows and interactive web experiences.',
    'Focused on predictive modeling, data visualization, and clean full-stack software tooling.',
  ],
  education: {
    degree: 'B.Tech in Computer Science & Engineering (Data Science)',
    institution: '', // TODO: Add your university / institute name
    period: '', // TODO: Add your graduation years (e.g., 2023 – 2027)
    highlights: [
      'Machine Learning, Statistics & Data Visualization',
      'Database Management Systems & Data Structures',
    ],
  },
  goals: [
    'Build and deploy end-to-end ML pipelines with clean web interfaces.',
    'Contribute to open-source data tooling and join an engineering team.',
  ],
};
