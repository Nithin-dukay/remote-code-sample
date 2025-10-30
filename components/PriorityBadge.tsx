import { PriorityLevel } from '@/lib/types';
import { getPriorityColor } from '@/lib/priorityEngine';

interface PriorityBadgeProps {
  priority: PriorityLevel;
  score?: number;
}

export default function PriorityBadge({ priority, score }: PriorityBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(priority)}`}>
        {priority.toUpperCase()}
      </span>
      {score !== undefined && (
        <span className="text-xs text-gray-500">
          Score: {score}
        </span>
      )}
    </div>
  );
}
