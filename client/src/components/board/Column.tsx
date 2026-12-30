import { useDroppable } from "@dnd-kit/core";
import { DraggableCard } from "./DraggableCard";
import type { Task, TaskStatus } from "../../types/task";

const columnTitle: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  review: "Review",
  done: "Done",
};

type ColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  onMove: (id: string, status: TaskStatus) => void;
};

export function Column({ status, tasks, onMove }: ColumnProps) {
  // The column's id IS its status — so "dropped on X" means "move to X".
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`flex min-h-64 flex-col gap-3 rounded-lg p-3 ${
        isOver ? "bg-teal-50 ring-2 ring-teal-300" : "bg-gray-100"
      }`}
    >
      <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {columnTitle[status]} · {tasks.length}
      </h2>
      {tasks.map((task) => (
        <DraggableCard key={task._id} task={task} onMove={onMove} />
      ))}
    </section>
  );
}
