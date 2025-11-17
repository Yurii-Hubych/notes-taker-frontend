import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import lecturesAPI from '@/api/lectures.api';
import { useToast } from '@/hooks/useToast';
import { validateFile } from '@/utils/fileValidation';
import type { CreateLectureRequest } from '@/types/lecture.types';

interface UploadState {
  status: 'idle' | 'creating' | 'uploading' | 'confirming' | 'processing' | 'success' | 'error';
  progress: number;
  lectureId: string | null;
  error: string | null;
}

export function useUpload() {
  const [state, setState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
    lectureId: null,
    error: null,
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async ({
      file,
      title,
      strictCoverage,
    }: {
      file: File;
      title?: string;
      strictCoverage?: boolean;
    }) => {
      // Validate file
      const validation = validateFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // Step 1: Create lecture
      setState({ status: 'creating', progress: 10, lectureId: null, error: null });
      const createData: CreateLectureRequest = {
        title: title || file.name,
        strictCoverage: strictCoverage || false,
      };
      const { lectureId, uploadUrl, filePath } = await lecturesAPI.createLecture(createData);

      setState({ status: 'uploading', progress: 25, lectureId, error: null });

      // Step 2: Upload file to Supabase
      await lecturesAPI.uploadFile(uploadUrl, file, (percentage) => {
        setState((prev) => ({
          ...prev,
          progress: 25 + Math.floor(percentage * 0.4), // 25-65%
        }));
      });

      setState({ status: 'confirming', progress: 70, lectureId, error: null });

      // Step 3: Confirm upload
      await lecturesAPI.confirmUpload(lectureId, {
        filePath,
        fileSizeBytes: file.size,
      });

      setState({ status: 'processing', progress: 85, lectureId, error: null });

      // Step 4: Start processing
      await lecturesAPI.processLecture(lectureId);

      setState({ status: 'success', progress: 100, lectureId, error: null });

      return lectureId;
    },
    onSuccess: () => {
      toast({
        title: 'Upload successful!',
        description: 'Your lecture is now being processed.',
      });
      // Invalidate lectures list
      queryClient.invalidateQueries({ queryKey: ['lectures'] });
    },
    onError: (error: Error) => {
      setState((prev) => ({
        ...prev,
        status: 'error',
        error: error.message,
      }));
      toast({
        title: 'Upload failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const reset = () => {
    setState({
      status: 'idle',
      progress: 0,
      lectureId: null,
      error: null,
    });
  };

  return {
    upload: uploadMutation.mutate,
    uploadAsync: uploadMutation.mutateAsync,
    ...state,
    isLoading: uploadMutation.isPending,
    reset,
  };
}

