import apiClient from './client';
import type {
  CreateLectureRequest,
  CreateLectureResponse,
  ConfirmUploadRequest,
  ConfirmUploadResponse,
  ProcessLectureResponse,
  Lecture,
  LectureListResponse,
  PDFDownloadResponse,
  DeleteLectureResponse,
} from '@/types/lecture.types';

const BASE_PATH = '/v1/lectures';

export const lecturesAPI = {
  // 1. Create lecture (get upload URL)
  async createLecture(data: CreateLectureRequest): Promise<CreateLectureResponse> {
    const response = await apiClient.post<CreateLectureResponse>(BASE_PATH, data);
    return response.data;
  },

  // 2. Upload file to Supabase (using signed URL)
  async uploadFile(
    url: string,
    file: File,
    onProgress?: (percentage: number) => void
  ): Promise<void> {
    await apiClient.put(url, file, {
      headers: {
        'Content-Type': file.type || 'audio/mpeg',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentage);
        }
      },
    });
  },

  // 3. Confirm upload to backend
  async confirmUpload(
    lectureId: string,
    data: ConfirmUploadRequest
  ): Promise<ConfirmUploadResponse> {
    const response = await apiClient.post<ConfirmUploadResponse>(
      `${BASE_PATH}/${lectureId}/confirm-upload`,
      data
    );
    return response.data;
  },

  // 4. Start AI processing
  async processLecture(lectureId: string): Promise<ProcessLectureResponse> {
    const response = await apiClient.post<ProcessLectureResponse>(
      `${BASE_PATH}/${lectureId}/process`
    );
    return response.data;
  },

  // 5. Get lecture details
  async getLecture(lectureId: string): Promise<Lecture> {
    const response = await apiClient.get<Lecture>(`${BASE_PATH}/${lectureId}`);
    return response.data;
  },

  // 6. List all lectures (paginated)
  async listLectures(limit = 50, offset = 0): Promise<LectureListResponse> {
    const response = await apiClient.get<LectureListResponse>(BASE_PATH, {
      params: { limit, offset },
    });
    return response.data;
  },

  // 7. Get PDF download URL
  async getPDFDownloadURL(lectureId: string): Promise<PDFDownloadResponse> {
    const response = await apiClient.get<PDFDownloadResponse>(
      `${BASE_PATH}/${lectureId}/pdf`
    );
    return response.data;
  },

  // 8. Delete lecture
  async deleteLecture(lectureId: string): Promise<DeleteLectureResponse> {
    const response = await apiClient.delete<DeleteLectureResponse>(`${BASE_PATH}/${lectureId}`);
    return response.data;
  },
};

export default lecturesAPI;

