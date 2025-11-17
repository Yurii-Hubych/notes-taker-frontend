import { LectureCard } from './LectureCard';
import { Loader2 } from 'lucide-react';
import type { Lecture } from '@/types/lecture.types';

interface LectureListProps {
  lectures: Lecture[];
  isLoading?: boolean;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
  downloadingId?: string | null;
  deletingId?: string | null;
  pdfReadyMap?: Record<string, boolean>; // New: Map of lectureId -> isPdfReady
}

export function LectureList({
  lectures,
  isLoading,
  onDownload,
  onDelete,
  downloadingId,
  deletingId,
  pdfReadyMap = {},
}: LectureListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (lectures.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg font-medium text-muted-foreground">No lectures yet</p>
        <p className="text-sm text-muted-foreground mt-2">
          Upload your first lecture to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {lectures.map((lecture) => (
        <LectureCard
          key={lecture.id}
          lecture={lecture}
          onDownload={onDownload}
          onDelete={onDelete}
          isDownloading={downloadingId === lecture.id}
          isDeleting={deletingId === lecture.id}
          isPdfReady={pdfReadyMap[lecture.id] || false}
        />
      ))}
    </div>
  );
}
