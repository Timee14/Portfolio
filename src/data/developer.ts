export interface DeveloperProfile {
  name: string;
  title: string;
  roles: string[];
  education: {
    degree: string;
    college: string;
    graduationYear: number;
  };
  dsaSolved: string;
  interests: string[];
  status: string;
}

/**
 * Verified developer details provided directly by Shreyansh Gupta.
 * Resume-dependent fields (experience, projects, links, certifications)
 * remain intentionally omitted until the source resume is provided.
 */
export const DEVELOPER_PROFILE: DeveloperProfile = {
  name: 'Shreyansh Gupta',
  title: 'Backend Engineer | Software Developer | AI/ML Developer',
  roles: ['Backend Engineer', 'Software Developer', 'AI/ML Developer'],
  education: {
    degree: 'B.Tech Computer Science and Engineering (Data Science)',
    college: 'JSS Academy of Technical Education, Noida',
    graduationYear: 2027,
  },
  dsaSolved: '500+',
  interests: [
    'Backend Engineering',
    'Distributed Systems',
    'Generative AI',
    'System Design',
    'Scalable Applications',
  ],
  status: 'Open to internships and full-time software engineering opportunities',
};
