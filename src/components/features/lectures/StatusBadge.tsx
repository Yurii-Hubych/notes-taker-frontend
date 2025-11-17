import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';
import type { LectureStatus } from '@/types/lecture.types';

interface StatusBadgeProps {
  status: LectureStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig: Record<
    LectureStatus,
    { label: string; variant: 'default' | 'secondary' | 'warning' | 'success' | 'destructive'; icon: string }
  > = {
    created: { label: 'Draft', variant: 'secondary', icon: '○' },
    uploaded: { label: 'Queued', variant: 'warning', icon: '◐' },
    processing: { label: 'Processing', variant: 'warning', icon: '◐' },
    completed: { label: 'Completed', variant: 'success', icon: '●' },
    failed: { label: 'Failed', variant: 'destructive', icon: '✕' },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={cn('gap-1', className)}>
      <span>{config.icon}</span>
      {config.label}
    </Badge>
  );
}

