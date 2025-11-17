import apiClient from './client';
import type { User, UpdateUserRequest, UpdateUserResponse } from '@/types/user.types';

const BASE_PATH = '/v1/users';

export const usersAPI = {
  // Get current user profile
  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>(`${BASE_PATH}/me`);
    return response.data;
  },

  // Update user profile
  async updateProfile(data: UpdateUserRequest): Promise<UpdateUserResponse> {
    const response = await apiClient.patch<UpdateUserResponse>(`${BASE_PATH}/me`, data);
    return response.data;
  },
};

export default usersAPI;

