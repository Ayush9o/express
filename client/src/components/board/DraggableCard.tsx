import { useDraggable } from "@dnd-kit/core";
import { TaskCard } from "../TaskCard";
import type { Task, TaskStatus } from "../../types/task";

type DraggableCardProps = {
  task: Task;
  onMove: (id: string, status: TaskStatus) => void;
};

export function DraggableCard({ task, onMove }: DraggableCardProps) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: task._id,
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={isDragging ? "opacity-40" : "cursor-grab"}
    >
      <TaskCard task={task} onMove={onMove} />
    </div>
  );
}
