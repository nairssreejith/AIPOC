export type UserStatus = "Pending" | "Approved" | "Rejected";

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  role: string;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: UserResponse;
}
