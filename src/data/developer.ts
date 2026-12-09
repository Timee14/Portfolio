import { PORTFOLIO_DATA } from './portfolioData';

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
  githubUrl: string;
  resumeAvailable: boolean;
  resumePdfUrl: string;
}

/**
 * Compatibility facade derived strictly from PORTFOLIO_DATA so existing Phase 2/3
 * components stay synchronized with the centralized resume source of truth.
 */
export const DEVELOPER_PROFILE: DeveloperProfile = {
  name: PORTFOLIO_DATA.profile.name,
  title: PORTFOLIO_DATA.profile.title,
  roles: ['Backend Engineer', 'Software Developer', 'AI/ML Developer'],
  education: {
    degree: PORTFOLIO_DATA.education[0].degree,
    college: PORTFOLIO_DATA.education[0].institution,
    graduationYear: 2027,
  },
  dsaSolved: PORTFOLIO_DATA.profile.dsaSolved,
  interests: PORTFOLIO_DATA.profile.careerGoals,
  status: PORTFOLIO_DATA.profile.availability,
  githubUrl: PORTFOLIO_DATA.profile.githubUrl,
  resumeAvailable: true,
  resumePdfUrl: PORTFOLIO_DATA.profile.resumePdfUrl,
};
