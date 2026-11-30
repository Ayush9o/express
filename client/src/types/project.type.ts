export interface Project {
  _id: string;
  name: string;
  description?: string;
  owner: string | { _id: string };
  member?: string[];
}