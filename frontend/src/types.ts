export interface ProfileFact {
  value: string;
  label: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface Profile {
  name: string;
  role: string;
  availability: string;
  location: string;
  focus: string;
  facts: ProfileFact[];
  skills: SkillGroup[];
}

export type ProjectType = 'Web App' | 'Security Research' | 'Forensics' | 'Systems';

export interface Project {
  slug: string;
  title: string;
  type: ProjectType;
  headline: string;
  summary: string;
  problem: string;
  approach: string;
  result: string;
  stack: string[];
  role: string;
  timeline: string;
  year: string;
  link?: string;
}

export interface ProjectGroup {
  id: string;
  name: string;
  meta: string;
  projects: Project[];
}

export interface ProjectsResponse {
  filters: string[];
  groups: ProjectGroup[];
  total: number;
}

export interface ProjectSelection {
  project: Project;
  groupName: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

export interface ContactResponse {
  ok: true;
  reference: string;
  name: string;
  message: string;
}
