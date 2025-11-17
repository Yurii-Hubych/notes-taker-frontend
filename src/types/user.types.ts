export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface UpdateUserRequest {
  name: string;
}

export interface UpdateUserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

