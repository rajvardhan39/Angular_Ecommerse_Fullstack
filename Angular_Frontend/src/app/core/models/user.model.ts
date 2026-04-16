export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER'
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isLocked: boolean;
  

  password?: string; 
  resetCode?: string | null;
  resetCodeExpiry?: string | Date | null; 
}