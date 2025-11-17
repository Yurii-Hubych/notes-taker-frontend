import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/features/lectures/StatusBadge';
import { usePollingLecture, usePdfAvailability } from '@/hooks/useLectures';
import { useLectureRealtime } from '@/hooks/useLectureRealtime';
import { useDownloadPDF, useDeleteLecture } from '@/hooks/useLectureActions';
import { formatDate, formatFileSize } from '@/utils/formatters';
import { ArrowLeft, Download, Trash2, Loader2, CheckCircle2, Clock, FileText, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function LectureDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: lecture, isLoading } = usePollingLecture(id!, !!id);
  
  // WebSocket real-time updates
  const { contentReady, pdfReady, isWebSocketConnected, status: wsStatus } = useLectureRealtime(
    id!,
    lecture?.status
  );

  // Fallback: Poll PDF availability if lecture is completed and we don't know PDF is ready yet
  // This catches PDFs that were generated before the page loaded
  const { data: isPdfAvailable } = usePdfAvailability(
    id!,
    lecture?.status === 'completed' && !pdfReady
  );

  const downloadPDF = useDownloadPDF();
  const deleteLecture = useDeleteLecture();

  // Determine actual PDF readiness (WebSocket OR polling - either source works)
  const isPdfReady = pdfReady || isPdfAvailable;

  // Use WebSocket status if connected, otherwise use polling data
  const currentStatus = isWebSocketConnected && wsStatus ? wsStatus : lecture?.status;

  useEffect(() => {
    if (lecture?.status === 'completed' && !contentReady) {
      // Update content ready state when polling detects completion
      // (in case WebSocket missed it)
    }
  }, [lecture?.status, contentReady]);

  if (isLoading || !lecture) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const isProcessing = currentStatus === 'processing' || currentStatus === 'uploaded';
  const isContentReady = currentStatus === 'completed';
  const isFailed = currentStatus === 'failed';

  // Simplified processing steps based on actual backend statuses
  // Note: Backend only reports 3 states (uploaded, processing, completed)
  // Cannot distinguish between transcribing vs summarizing
  const processingSteps = [
    { 
      label: 'File Uploaded', 
      completed: ['uploaded', 'processing', 'completed'].includes(currentStatus || '')
    },
    { 
      label: 'AI Processing (Transcription & Analysis)', 
      completed: ['processing', 'completed'].includes(currentStatus || ''),
      inProgress: currentStatus === 'processing'
    },
    { 
      label: 'Notes Complete', 
      completed: currentStatus === 'completed'
    },
    { 
      label: 'PDF Generated', 
      completed: isPdfReady || false,
      inProgress: currentStatus === 'completed' && !isPdfReady
    },
  ];

  const completedSteps = processingSteps.filter((s) => s.completed).length;
  const progressPercentage = (completedSteps / processingSteps.length) * 100;

  const handleDownload = async () => {
    if (!isPdfReady) {
      return;
    }
    
    setIsDownloading(true);
    try {
      await downloadPDF.mutateAsync(lecture.id);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this lecture? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteLecture.mutateAsync(lecture.id);
      window.location.href = '/lectures';
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm" className="mb-4">
          <Link to="/lectures">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lectures
          </Link>
        </Button>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{lecture.title}</h1>
            <p className="text-muted-foreground mt-2">Created {formatDate(lecture.createdAt)}</p>
            {isWebSocketConnected ? (
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Real-time updates active
              </p>
            ) : (
              <p className="text-xs text-muted-foreground mt-1">
                Using polling updates (every 5s)
              </p>
            )}
          </div>
          <StatusBadge status={lecture.status} />
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Details Card */}
        <Card>
          <CardHeader>
            <CardTitle>Lecture Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">File Size</p>
                <p className="font-medium">{formatFileSize(lecture.fileSizeBytes)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Coverage Mode</p>
                <p className="font-medium">{lecture.strictCoverage ? 'High Coverage' : 'Standard'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(lecture.createdAt)}</p>
              </div>
              {lecture.completedAt && (
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="font-medium">{formatDate(lecture.completedAt)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Processing Status */}
        {isProcessing && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                Processing in Progress
              </CardTitle>
              <CardDescription>
                AI is transcribing and analyzing your lecture. This usually takes 10-15 minutes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={progressPercentage} />
              <div className="space-y-2">
                {processingSteps.map((step, index) => (
                  <div key={index} className="flex items-center gap-2">
                    {step.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : step.inProgress ? (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    ) : (
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className={step.completed || step.inProgress ? 'text-foreground' : 'text-muted-foreground'}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">
                ℹ️ Note: The AI processes transcription and summarization together, so we can't show individual sub-steps.
              </div>
            </CardContent>
          </Card>
        )}

        {/* Content Ready, PDF Generating */}
        {isContentReady && !isPdfReady && (
          <Card className="border-green-500/50 bg-green-50/50 dark:bg-green-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-5 w-5" />
                Your Notes Are Ready!
              </CardTitle>
              <CardDescription className="text-green-600 dark:text-green-400">
                Transcript and AI summary are complete
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium">Transcript</p>
                    <p className="text-sm text-muted-foreground">✅ Available</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium">AI Summary</p>
                    <p className="text-sm text-muted-foreground">✅ Available</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 text-yellow-600 animate-spin" />
                  <div>
                    <p className="font-medium">PDF Document</p>
                    <p className="text-sm text-muted-foreground">⏳ Generating... (~30-60 seconds)</p>
                  </div>
                </div>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  📄 Your PDF is being generated and will be ready to download shortly.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Everything Ready */}
        {isContentReady && isPdfReady && (
          <Card className="border-green-500/50 bg-green-50/50 dark:bg-green-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-5 w-5" />
                Everything is Ready!
              </CardTitle>
              <CardDescription className="text-green-600 dark:text-green-400">
                Your lecture notes and PDF are ready to download
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <p className="font-medium">Transcript</p>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <p className="font-medium">AI Summary</p>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <p className="font-medium">PDF Document</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error Status */}
        {isFailed && lecture.errorMessage && (
          <Card className="border-destructive bg-destructive/5">
            <CardHeader>
              <CardTitle className="text-destructive">Processing Failed</CardTitle>
              <CardDescription className="text-destructive">
                {lecture.errorMessage}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            {isContentReady && (
              <Button 
                onClick={handleDownload} 
                disabled={!isPdfReady || isDownloading} 
                className="flex-1"
                variant={isPdfReady ? 'default' : 'outline'}
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Downloading...
                  </>
                ) : !isPdfReady ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    PDF Generating...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </>
                )}
              </Button>
            )}
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Delete
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
