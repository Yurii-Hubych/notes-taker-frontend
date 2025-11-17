import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from './StatusBadge';
import { Download, Eye, Trash2, Loader2 } from 'lucide-react';
import { formatDate, formatFileSize } from '@/utils/formatters';
import type { Lecture } from '@/types/lecture.types';
import { Link } from 'react-router-dom';

interface LectureCardProps {
  lecture: Lecture;
  onDownload?: (id: string) => void;
  onDelete?: (id: string) => void;
  isDownloading?: boolean;
  isDeleting?: boolean;
  isPdfReady?: boolean; // New prop to indicate PDF availability
}

export function LectureCard({ 
  lecture, 
  onDownload, 
  onDelete, 
  isDownloading, 
  isDeleting,
  isPdfReady = false // Default to false for safety
}: LectureCardProps) {
  const canDownload = lecture.status === 'completed' && isPdfReady;
  const isProcessing = lecture.status === 'processing' || lecture.status === 'uploaded';
  const isPdfGenerating = lecture.status === 'completed' && !isPdfReady;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg line-clamp-1">{lecture.title}</CardTitle>
          <StatusBadge status={lecture.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-sm text-muted-foreground space-y-1">
          <p>Created: {formatDate(lecture.createdAt)}</p>
          {lecture.completedAt && (
            <p>Completed: {formatDate(lecture.completedAt)}</p>
          )}
          <p>Size: {formatFileSize(lecture.fileSizeBytes)}</p>
          {lecture.strictCoverage && (
            <p className="text-primary font-medium">High Coverage Mode</p>
          )}
        </div>

        {lecture.errorMessage && (
          <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
            {lecture.errorMessage}
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center gap-2 text-sm text-primary">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Processing in progress...</span>
          </div>
        )}

        {isPdfGenerating && (
          <div className="flex items-center gap-2 text-sm text-yellow-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Generating PDF...</span>
          </div>
        )}

        {canDownload && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
            <span>PDF ready to download</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link to={`/lectures/${lecture.id}`}>
            <Eye className="h-4 w-4" />
            View
          </Link>
        </Button>
        
        {lecture.status === 'completed' && (
          <Button
            variant="default"
            size="sm"
            onClick={() => onDownload?.(lecture.id)}
            disabled={isDownloading || !isPdfReady}
            className="flex-1"
          >
            {isDownloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : !isPdfReady ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                PDF...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                PDF
              </>
            )}
          </Button>
        )}

        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete?.(lecture.id)}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
