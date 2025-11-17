import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
const ENABLE_AUTH = import.meta.env.VITE_ENABLE_AUTH === 'true';

class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (ENABLE_AUTH) {
          const token = this.getAuthToken();
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response) {
          // Server responded with error
          const status = error.response.status;
          const message = error.response.data?.message || error.message;

          if (status === 401 && ENABLE_AUTH) {
            // Unauthorized - redirect to login
            this.clearAuthToken();
            window.location.href = '/login';
          }

          return Promise.reject({
            message,
            statusCode: status,
            error: error.response.data?.error,
          });
        } else if (error.request) {
          // Request made but no response
          return Promise.reject({
            message: 'No response from server. Please check your connection.',
            statusCode: 0,
          });
        } else {
          // Something else happened
          return Promise.reject({
            message: error.message || 'An unexpected error occurred',
            statusCode: 0,
          });
        }
      }
    );
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private clearAuthToken(): void {
    localStorage.removeItem('auth_token');
  }

  public setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  public getClient(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new APIClient();
export default apiClient.getClient();

