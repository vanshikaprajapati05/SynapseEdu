export type UserRole = 'teacher' | 'student';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  courseCode: string;
  courseTitle: string;
  // Student-specific fields
  studentId?: string;
  riskScore?: number;
  predictedExamScore?: number;
}
