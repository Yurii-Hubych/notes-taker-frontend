# Notes-Taker AI - Frontend

A modern React application for uploading lecture recordings and generating AI-powered study notes with automatic transcription, summarization, and PDF export.

## 🚀 Features

- **Easy File Upload**: Drag & drop interface for audio/video files
- **Real-time Progress Tracking**: Monitor upload and processing status
- **AI-Powered Processing**: Automatic transcription (Whisper) and summarization (GPT)
- **PDF Export**: Download beautifully formatted study notes
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Modern UI**: Built with Tailwind CSS and Radix UI components

## 🛠️ Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **React Router v7** - Client-side routing
- **TanStack Query** - Server state management
- **Axios** - HTTP client
- **React Hook Form + Zod** - Form handling & validation
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible UI primitives
- **Lucide React** - Icons

## 📋 Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:3001` (Notes-Taker Business Service)

## 🔧 Installation

1. **Clone the repository**
```bash
cd notes-taker-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

The `.env` file should already exist with default values:
```env
VITE_API_BASE_URL=http://localhost:3001/api
VITE_ENABLE_AUTH=false
```

For production or if you need to customize:
```bash
cp .env.example .env
```

Then edit `.env` with your settings.

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── api/                      # API client & endpoints
│   ├── client.ts            # Axios configuration
│   ├── lectures.api.ts      # Lecture API functions
│   └── users.api.ts         # User API functions
│
├── components/              
│   ├── ui/                  # Base UI components (Button, Card, etc.)
│   ├── layout/              # Layout components (Navbar, Layout)
│   └── features/            # Feature-specific components
│       ├── upload/          # File upload components
│       └── lectures/        # Lecture list & detail components
│
├── hooks/                   # Custom React hooks
│   ├── useLectures.ts       # Lecture data fetching
│   ├── useUpload.ts         # Upload logic with progress
│   ├── useLectureActions.ts # Download & delete actions
│   └── useToast.ts          # Toast notifications
│
├── pages/                   # Page components
│   ├── HomePage.tsx
│   ├── UploadPage.tsx
│   ├── LecturesPage.tsx
│   └── LectureDetailPage.tsx
│
├── types/                   # TypeScript types
│   ├── lecture.types.ts
│   ├── api.types.ts
│   └── user.types.ts
│
├── utils/                   # Utility functions
│   ├── cn.ts               # className utility
│   ├── fileValidation.ts   # File validation
│   └── formatters.ts       # Date, size formatters
│
├── lib/                    # External library configs
│   └── queryClient.ts      # React Query config
│
├── App.tsx                 # Main app with router
├── main.tsx                # Entry point
└── index.css               # Global styles (Tailwind)
```

## 🔄 Upload Flow

The application implements a 4-step upload process:

1. **Create Lecture** - Get signed upload URL from backend
2. **Upload File** - Upload to Supabase storage with progress tracking
3. **Confirm Upload** - Notify backend of successful upload
4. **Start Processing** - Trigger AI processing (transcription + summarization)

After upload, the lecture detail page automatically polls the backend every 5 seconds until processing is complete.

## 🎨 Key Features

### File Upload
- Drag & drop interface
- File type validation (MP3, MP4, M4A, WAV, WebM, MKV)
- File size validation (max 500 MB)
- Real-time upload progress
- Error handling with user feedback

### Lecture Management
- List all lectures with status indicators
- Real-time status polling for processing lectures
- Download PDF when complete
- Delete lectures with confirmation
- Responsive card grid layout

### Status Tracking
- Visual progress indicators
- Processing step breakdown
- Auto-refresh for in-progress lectures
- Error messages and retry options

## 🔐 Authentication (Optional)

By default, authentication is disabled. To enable:

1. Set `VITE_ENABLE_AUTH=true` in `.env`
2. Add Supabase credentials:
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
3. Install Supabase client (already included):
```bash
npm install @supabase/supabase-js
```

The API client will automatically include JWT tokens in requests when auth is enabled.

## 🧪 Testing the Application

1. **Start the backend services** (MBS + AI Processing)
2. **Start the frontend**: `npm run dev`
3. **Upload a test file**:
   - Go to Upload page
   - Enter a title
   - Upload a small audio/video file
   - Watch the progress indicators
4. **View lecture details**:
   - You'll be redirected to the lecture detail page
   - Status will auto-update every 5 seconds
5. **Download PDF**:
   - Wait for processing to complete
   - Click "Download PDF" button

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:3001/api` |
| `VITE_ENABLE_AUTH` | Enable authentication | `false` |
| `VITE_SUPABASE_URL` | Supabase project URL | - |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | - |

## 🐛 Troubleshooting

### Backend Connection Issues
- Ensure backend is running on port 3001
- Check `VITE_API_BASE_URL` in `.env`
- Look for CORS errors in browser console

### Upload Failures
- Check file size (max 500 MB)
- Verify file format is supported
- Ensure backend has Supabase credentials configured
- Check backend logs for errors

### Processing Not Starting
- Verify AI Processing Service is running (port 3000)
- Check backend Redis connection
- Look for errors in backend logs

### PDF Download Not Working
- Ensure lecture status is "completed"
- Check backend has access to Supabase storage
- Verify PDF was generated successfully (check backend logs)

## 📚 API Endpoints Used

- `POST /v1/lectures` - Create lecture & get upload URL
- `POST /v1/lectures/:id/confirm-upload` - Confirm file upload
- `POST /v1/lectures/:id/process` - Start AI processing
- `GET /v1/lectures` - List all lectures
- `GET /v1/lectures/:id` - Get lecture details
- `GET /v1/lectures/:id/pdf` - Get PDF download URL
- `DELETE /v1/lectures/:id` - Delete lecture

## ✨ Recent Updates

### Two-Phase Completion & WebSocket Support ✅
- **Real-time updates** via WebSocket for instant notifications
- **Two-phase completion**: Content ready → PDF ready
- **Hybrid approach**: WebSocket + polling fallback
- **Clear UI states** for each processing phase
- **PDF availability tracking** with visual indicators

See `WEBSOCKET_IMPLEMENTATION.md` for details!

## 🎯 Future Enhancements

- [x] Real-time WebSocket updates ✅ **IMPLEMENTED**
- [ ] PDF preview before download
- [ ] Edit generated notes
- [ ] Search and filter lectures
- [ ] Batch upload multiple files
- [ ] Share lectures with others
- [ ] User settings page
- [ ] Dark mode toggle
- [ ] Analytics dashboard

## 📄 License

This project is part of the Notes-Taker AI system.

## 🤝 Contributing

This is a course project. Please refer to the main repository for contribution guidelines.

## 📞 Support

For issues related to:
- **Frontend**: Check browser console for errors
- **Backend API**: Check backend logs
- **File uploads**: Verify Supabase configuration
- **AI Processing**: Check AI service logs

---

**Built with ❤️ using React, TypeScript, and Tailwind CSS**
