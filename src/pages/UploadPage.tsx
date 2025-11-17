import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileUploader } from '@/components/features/upload/FileUploader';
import { UploadProgress } from '@/components/features/upload/UploadProgress';
import { useUpload } from '@/hooks/useUpload';

const uploadSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  strictCoverage: z.boolean(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const navigate = useNavigate();
  const { upload, status, progress, error } = useUpload();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: '',
      strictCoverage: false,
    },
  });

  const onSubmit = (data: UploadFormData) => {
    if (!selectedFile) {
      return;
    }

    upload(
      {
        file: selectedFile,
        title: data.title,
        strictCoverage: data.strictCoverage,
      },
      {
        onSuccess: (lectureId) => {
          // Navigate to lecture detail page after successful upload
          setTimeout(() => {
            navigate(`/lectures/${lectureId}`);
          }, 2000);
        },
      }
    );
  };

  const isUploading = status !== 'idle' && status !== 'success' && status !== 'error';

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Upload Lecture</h1>
        <p className="text-muted-foreground mt-2">
          Upload your audio or video lecture file to generate AI-powered notes
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Lecture Information</CardTitle>
            <CardDescription>
              Provide details about your lecture
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Title Input */}
              <div className="space-y-2">
                <Label htmlFor="title">Lecture Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Machine Learning Basics - Lecture 1"
                  {...register('title')}
                  disabled={isUploading}
                />
                {errors.title && (
                  <p className="text-sm text-destructive">{errors.title.message}</p>
                )}
              </div>

              {/* Strict Coverage Checkbox */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="strictCoverage"
                  className="h-4 w-4 rounded border-gray-300"
                  {...register('strictCoverage')}
                  disabled={isUploading}
                />
                <Label htmlFor="strictCoverage" className="font-normal cursor-pointer">
                  High Coverage Mode (ensures all topics are thoroughly covered)
                </Label>
              </div>

              {/* File Uploader */}
              <FileUploader
                onFileSelect={setSelectedFile}
                selectedFile={selectedFile}
                onClearFile={() => setSelectedFile(null)}
                disabled={isUploading}
              />

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={!selectedFile || isUploading}
              >
                {isUploading ? 'Uploading...' : 'Upload & Process'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Upload Progress */}
        {status !== 'idle' && (
          <UploadProgress status={status} progress={progress} error={error} />
        )}
      </div>
    </div>
  );
}

