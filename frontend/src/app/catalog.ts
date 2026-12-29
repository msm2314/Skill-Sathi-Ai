export type ResourceLink = {
  title: string;
  url: string;
};

export type ProjectTemplate = {
  title: string;
  brief: string;
  description?: string;
  techStack?: string[];
  milestones: string[];
};

export type Track = {
  id: string;
  title: string;
  icon: string;
  focus: string;
  skills: string[];
  resources?: ResourceLink[][];
  projects: ProjectTemplate[];
};

export type Catalog = {
  tracks: Track[];
  durations: number[];
  levels: string[];
  phases: [string, string][];
};
