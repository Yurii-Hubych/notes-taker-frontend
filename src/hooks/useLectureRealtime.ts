import { useEffect, useState } from 'react';
import { useWebSocket } from './useWebSocket';
import type { LectureStatusChangedEvent, LectureArtifactReadyEvent } from '@/types/lecture.types';

interface LectureRealtimeState {
  contentReady: boolean;
  pdfReady: boolean;
  status: string;
}

export function useLectureRealtime(lectureId: string, initialStatus?: string) {
  const { socket, isConnected } = useWebSocket();
  const [state, setState] = useState<LectureRealtimeState>({
    contentReady: initialStatus === 'completed',
    pdfReady: false,
    status: initialStatus || 'processing',
  });

  useEffect(() => {
    if (initialStatus && initialStatus !== state.status) {
      console.log(`🔄 Syncing status from polling: ${state.status} → ${initialStatus}`);
      setState((prev) => ({
        ...prev,
        status: initialStatus,
        contentReady: initialStatus === 'completed',
      }));
    }
  }, [initialStatus, state.status]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // **CRITICAL FIX: Subscribe to lecture-specific room**
    socket.emit('subscribe', lectureId);
    console.log(`📡 Subscribed to lecture room: lecture:${lectureId}`);

    // Event 1: Content ready (status changed to completed)
    const handleStatusChanged = (data: LectureStatusChangedEvent) => {
      if (data.lectureId === lectureId) {
        console.log(`✅ Received status update for ${lectureId}:`, data.status, `(progress: ${data.progress}%)`);
        setState((prev) => ({
          ...prev,
          status: data.status,
          contentReady: data.status === 'completed',
        }));
      }
    };

    // Event 2: PDF ready
    const handleArtifactReady = (data: LectureArtifactReadyEvent) => {
      if (data.lectureId === lectureId && data.artifactKind === 'notes_pdf') {
        console.log(`📄 PDF ready for ${lectureId}`);
        setState((prev) => ({
          ...prev,
          pdfReady: true,
        }));
      }
    };

    socket.on('lecture.status_changed', handleStatusChanged);
    socket.on('lecture.artifact_ready', handleArtifactReady);

    // Debug: Log all incoming events
    socket.onAny((eventName, ...args) => {
      console.log(`📨 WebSocket event: ${eventName}`, args);
    });

    return () => {
      socket.off('lecture.status_changed', handleStatusChanged);
      socket.off('lecture.artifact_ready', handleArtifactReady);
      socket.offAny();
      console.log(`📡 Unsubscribed from lecture:${lectureId}`);
    };
  }, [socket, isConnected, lectureId]);

  return {
    ...state,
    isWebSocketConnected: isConnected,
  };
}
