export type Project = {
  _id: string;
  name: string;
  description?: string;
  owner: string;
  members: string[];
};

export type ProjectInput = Pick<Project, 'name' | 'description' | 'members'>;
