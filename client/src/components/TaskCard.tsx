export type Task = {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  status: "todo" | "in-progress" | "completed";
  assign: string;
};

export type TaskColors = {
  priority: string;
  status: string;
  assign: string;
};

type Props = {
  task: Task;
  colors: TaskColors;
  onDelete: (id: string) => void;
};

function TaskCard({ task, colors, onDelete }: Props) {
  return (
    <article className="group h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/60 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <h2 className="break-words text-lg font-semibold leading-snug text-slate-900">
          {task.title}
        </h2>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
          Task
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <span
          className={`rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold capitalize ${colors.priority}`}
        >
          {task.priority} priority
        </span>
        <span
          className={`rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold capitalize ${colors.status}`}
        >
          {task.status.replace("-", " ")}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-400">Assigned to</span>
        <span
          className={`flex items-center gap-2 text-sm font-medium ${colors.assign}`}
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
            {task.assign.charAt(0).toUpperCase()}
          </span>
          {task.assign}
        </span>
      </div>
      <button
        onClick={() => onDelete(task.id)}
        className="text-red-500 border border-red-500 rounded-lg px-3 py-1"
      >
        Delete
      </button>
      <p
        className="mt-3 truncate font-mono text-[10px] text-slate-400"
        title={task.id}
      >
        ID: {task.id}
      </p>
    </article>
  );
}

export default TaskCard;
