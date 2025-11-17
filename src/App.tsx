import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { Layout } from '@/components/layout/Layout';
import { Toaster } from '@/components/ui/toaster';
import HomePage from '@/pages/HomePage';
import UploadPage from '@/pages/UploadPage';
import LecturesPage from '@/pages/LecturesPage';
import LectureDetailPage from '@/pages/LectureDetailPage';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="lectures" element={<LecturesPage />} />
            <Route path="lectures/:id" element={<LectureDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
