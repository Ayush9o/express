import { memo, useState } from 'react';
import { Attachments } from './Attachments';
import { Badge } from './Badge';
import type { Task, TaskStatus } from '../types/task';

const statusLabel = {
  todo: 'To do',
  in_progress: 'In progress',
  review: 'Review',
  done: 'Done',
};

const statusTone = {
  todo: 'gray',
  in_progress: 'blue',
  review: 'amber',
  done: 'green',
} as const;

type TaskCardProps = {
  task: Task;
  onMove: (id: string, status: TaskStatus) => void;
};

// memo: skip re-rendering a card whose props didn't change (Day 17).
export const TaskCard = memo(function TaskCard({ task, onMove }: TaskCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const isDone = task.status === 'done';

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isDone}
          onChange={() => onMove(task._id, isDone ? 'todo' : 'done')}
          className="mt-1 h-4 w-4 accent-teal-600"
        />
        <h3 className={isDone ? 'font-medium text-gray-400 line-through' : 'font-medium text-gray-900'}>
          {task.title}
        </h3>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Badge label={statusLabel[task.status]} tone={statusTone[task.status]} />
        <span className="text-xs capitalize text-gray-500">{task.priority}</span>
        {task.attachments && task.attachments.length > 0 && (
          <span className="text-xs text-gray-500">📎 {task.attachments.length}</span>
        )}
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="ml-auto text-xs font-medium text-teal-700 hover:underline"
        >
          {showDetails ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {showDetails && (
        <dl className="mt-3 space-y-1 border-t border-gray-100 pt-3 text-xs text-gray-600">
          <div>
            <dt className="inline font-medium">Assignee: </dt>
            <dd className="inline">{task.assignee ? task.assignee.name : 'Unassigned'}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Due: </dt>
            <dd className="inline">
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
            </dd>
          </div>
        </dl>
      )}

      {showDetails && <Attachments task={task} />}
    </div>
  );
});
