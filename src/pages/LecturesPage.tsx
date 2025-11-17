import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LectureList } from '@/components/features/lectures/LectureList';
import { useLectures } from '@/hooks/useLectures';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useDownloadPDF, useDeleteLecture } from '@/hooks/useLectureActions';
import { Upload, RefreshCw } from 'lucide-react';
import type { LectureArtifactReadyEvent } from '@/types/lecture.types';

export default function LecturesPage() {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pdfReadyMap, setPdfReadyMap] = useState<Record<string, boolean>>({});

  const { data, isLoading, refetch } = useLectures();
  const { socket, isConnected } = useWebSocket();
  const downloadPDF = useDownloadPDF();
  const deleteLecture = useDeleteLecture();

  // Listen for PDF ready events via WebSocket
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleArtifactReady = (data: LectureArtifactReadyEvent) => {
      if (data.artifactKind === 'notes_pdf') {
        setPdfReadyMap((prev) => ({
          ...prev,
          [data.lectureId]: true,
        }));
      }
    };

    socket.on('lecture.artifact_ready', handleArtifactReady);

    return () => {
      socket.off('lecture.artifact_ready', handleArtifactReady);
    };
  }, [socket, isConnected]);

  const handleDownload = async (lectureId: string) => {
    setDownloadingId(lectureId);
    try {
      await downloadPDF.mutateAsync(lectureId);
    } catch (error) {
      // Error already handled by mutation
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (lectureId: string) => {
    if (!confirm('Are you sure you want to delete this lecture? This action cannot be undone.')) {
      return;
    }
    
    setDeletingId(lectureId);
    try {
      await deleteLecture.mutateAsync(lectureId);
      // Remove from PDF ready map
      setPdfReadyMap((prev) => {
        const newMap = { ...prev };
        delete newMap[lectureId];
        return newMap;
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Lectures</h1>
          <p className="text-muted-foreground mt-2">
            View and manage your uploaded lectures
          </p>
          {isConnected && (
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Real-time updates enabled
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button asChild>
            <Link to="/upload">
              <Upload className="mr-2 h-4 w-4" />
              Upload New
            </Link>
          </Button>
        </div>
      </div>

      <LectureList
        lectures={data?.lectures || []}
        isLoading={isLoading}
        onDownload={handleDownload}
        onDelete={handleDelete}
        downloadingId={downloadingId}
        deletingId={deletingId}
        pdfReadyMap={pdfReadyMap}
      />
    </div>
  );
}
