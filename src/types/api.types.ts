export interface APIError {
  message: string;
  statusCode: number;
  error?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export type RequestConfig = {
  onUploadProgress?: (progressEvent: ProgressEvent) => void;
};

