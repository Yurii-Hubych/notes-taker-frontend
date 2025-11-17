import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Zap, Download } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center py-12 space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold">
          Notes-Taker AI
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Transform your lecture recordings into comprehensive study notes with AI-powered transcription and summarization
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Button asChild size="lg">
            <Link to="/upload">
              <Upload className="mr-2 h-5 w-5" />
              Upload Lecture
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/lectures">
              View My Lectures
            </Link>
          </Button>
        </div>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6 py-12">
        <Card>
          <CardHeader>
            <Upload className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Easy Upload</CardTitle>
            <CardDescription>
              Drag and drop your audio or video files. Supports MP3, MP4, WAV, and more.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Zap className="h-10 w-10 text-primary mb-2" />
            <CardTitle>AI Processing</CardTitle>
            <CardDescription>
              Powered by OpenAI Whisper for transcription and GPT for intelligent summarization.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Download className="h-10 w-10 text-primary mb-2" />
            <CardTitle>PDF Export</CardTitle>
            <CardDescription>
              Get professionally formatted PDF notes ready for studying and sharing.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* How It Works */}
      <div className="py-12">
        <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  1
                </span>
                Upload Your Lecture
              </CardTitle>
              <CardDescription>
                Upload your audio or video lecture file. Files up to 500 MB are supported.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  2
                </span>
                AI Processing
              </CardTitle>
              <CardDescription>
                Our AI transcribes your lecture and generates comprehensive notes with key concepts, summaries, and more.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  3
                </span>
                Download Your Notes
              </CardTitle>
              <CardDescription>
                Receive a beautifully formatted PDF with your lecture notes, ready to study!
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center py-12">
        <Card className="max-w-2xl mx-auto bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
            <CardContent className="pt-4">
              <Button asChild size="lg">
                <Link to="/upload">
                  <Upload className="mr-2 h-5 w-5" />
                  Upload Your First Lecture
                </Link>
              </Button>
            </CardContent>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}

