export type ApiSuccess<T> = {
  success: true;
  data: T;
  message?: string;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};