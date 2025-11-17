export type LectureStatus = 'created' | 'uploaded' | 'processing' | 'completed' | 'failed';

export interface Lecture {
  id: string;
  title: string;
  status: LectureStatus;
  strictCoverage: boolean;
  filePath: string;
  fileSizeBytes: number;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export interface CreateLectureRequest {
  title?: string;
  strictCoverage?: boolean;
}

export interface CreateLectureResponse {
  lectureId: string;
  status: 'created';
  uploadUrl: string;
  filePath: string;
  acceptedFormats: string[];
}

export interface ConfirmUploadRequest {
  filePath: string;
  fileSizeBytes: number;
}

export interface ConfirmUploadResponse {
  lectureId: string;
  status: 'uploaded';
  filePath: string;
}

export interface ProcessLectureResponse {
  lectureId: string;
  status: 'processing';
  jobId: string;
}

export interface LectureListResponse {
  lectures: Lecture[];
  limit: number;
  offset: number;
}

export interface PDFDownloadResponse {
  url: string;
  lectureId: string;
  title: string;
}

export interface DeleteLectureResponse {
  success: boolean;
}

// WebSocket event types
export interface LectureStatusChangedEvent {
  lectureId: string;
  status: LectureStatus;
  progress: number;
  timestamp: string;
}

export interface LectureArtifactReadyEvent {
  lectureId: string;
  artifactKind: 'notes_pdf';
  url: string;
  timestamp: string;
}
