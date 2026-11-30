export type User = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "member";
  avatarUrl?: string;
};
