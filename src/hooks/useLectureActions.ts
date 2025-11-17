import { useMutation, useQueryClient } from '@tanstack/react-query';
import lecturesAPI from '@/api/lectures.api';
import { useToast } from '@/hooks/useToast';

export function useDeleteLecture() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (lectureId: string) => lecturesAPI.deleteLecture(lectureId),
    onSuccess: () => {
      toast({
        title: 'Lecture deleted',
        description: 'The lecture has been successfully deleted.',
      });
      queryClient.invalidateQueries({ queryKey: ['lectures'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Delete failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useDownloadPDF() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (lectureId: string) => {
      const { url, title } = await lecturesAPI.getPDFDownloadURL(lectureId);
      
      // Trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title}.pdf`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      return { url, title };
    },
    onSuccess: () => {
      toast({
        title: 'Download started',
        description: 'Your PDF is being downloaded.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Download failed',
        description: error.message || 'PDF not ready yet. Please wait for processing to complete.',
        variant: 'destructive',
      });
    },
  });
}

