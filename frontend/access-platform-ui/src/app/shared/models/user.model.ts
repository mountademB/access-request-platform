export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string | null;
  managerId: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}
