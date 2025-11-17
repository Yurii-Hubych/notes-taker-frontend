import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';

interface UploadProgressProps {
  status: 'idle' | 'creating' | 'uploading' | 'confirming' | 'processing' | 'success' | 'error';
  progress: number;
  error?: string | null;
}

export function UploadProgress({ status, progress, error }: UploadProgressProps) {
  const steps = [
    { id: 'creating', label: 'Creating lecture', value: 10 },
    { id: 'uploading', label: 'Uploading file', value: 65 },
    { id: 'confirming', label: 'Confirming upload', value: 70 },
    { id: 'processing', label: 'Starting AI processing', value: 85 },
    { id: 'success', label: 'Complete', value: 100 },
  ];

  const getStatusMessage = () => {
    switch (status) {
      case 'creating':
        return 'Creating lecture...';
      case 'uploading':
        return 'Uploading file to storage...';
      case 'confirming':
        return 'Confirming upload...';
      case 'processing':
        return 'Starting AI processing...';
      case 'success':
        return 'Upload successful! Processing in background.';
      case 'error':
        return error || 'Upload failed';
      default:
        return 'Ready to upload';
    }
  };

  if (status === 'idle') {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Upload Progress</CardTitle>
        <CardDescription>{getStatusMessage()}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={progress} className="w-full" />
        
        <div className="space-y-2">
          {steps.map((step) => {
            const isCompleted = progress >= step.value;
            const isCurrent = status === step.id;
            const isFailed = status === 'error';

            return (
              <div
                key={step.id}
                className="flex items-center gap-2 text-sm"
              >
                {isCompleted && !isFailed ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : isFailed ? (
                  <XCircle className="h-4 w-4 text-destructive" />
                ) : (
                  <div className="h-4 w-4 rounded-full border-2 border-muted" />
                )}
                <span className={isCompleted ? 'text-foreground' : 'text-muted-foreground'}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {status === 'error' && error && (
          <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

