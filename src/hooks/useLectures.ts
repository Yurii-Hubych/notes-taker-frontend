import { useQuery } from '@tanstack/react-query';
import lecturesAPI from '@/api/lectures.api';
import type { Lecture } from '@/types/lecture.types';

export function useLecture(lectureId: string, enabled = true) {
  return useQuery({
    queryKey: ['lecture', lectureId],
    queryFn: () => lecturesAPI.getLecture(lectureId),
    enabled,
  });
}

export function useLectures(limit = 50, offset = 0) {
  return useQuery({
    queryKey: ['lectures', limit, offset],
    queryFn: () => lecturesAPI.listLectures(limit, offset),
  });
}

export function usePollingLecture(lectureId: string, enabled = true) {
  return useQuery<Lecture>({
    queryKey: ['lecture', lectureId],
    queryFn: () => lecturesAPI.getLecture(lectureId),
    enabled,
    refetchInterval: (query) => {
      const data = query.state.data;
      // Poll every 5 seconds if processing, stop if completed or failed
      if (data?.status === 'processing' || data?.status === 'uploaded') {
        return 5000;
      }
      return false;
    },
  });
}

// New: Check if PDF is ready (use separately after content is ready)
export function usePdfAvailability(lectureId: string, enabled = true) {
  return useQuery({
    queryKey: ['lecture-pdf', lectureId],
    queryFn: async () => {
      try {
        await lecturesAPI.getPDFDownloadURL(lectureId);
        return true; // PDF is ready
      } catch (error) {
        return false; // PDF not ready yet
      }
    },
    enabled,
    retry: false,
    refetchInterval: (query) => {
      // If PDF not ready yet, poll every 5 seconds
      return query.state.data === false ? 5000 : false;
    },
  });
}
