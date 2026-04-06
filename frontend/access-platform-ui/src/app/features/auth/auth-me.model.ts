export interface AuthMeResponse {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string | null;
}
