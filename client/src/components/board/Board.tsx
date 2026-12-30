import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { Column } from "./Column";
import { TaskCard } from "../TaskCard";
import { TASK_STATUSES, isTaskStatus } from "../../types/task";
import type { Task, TaskStatus } from "../../types/task";

type BoardProps = {
  tasks: Task[];
  onMove: (id: string, status: TaskStatus) => void;
};

export function Board({ tasks, onMove }: BoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // A drag starts only after the pointer moves 5px — so clicks still work.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  function handleDragStart(e: DragStartEvent) {
    setActiveTask(tasks.find((t) => t._id === e.active.id) ?? null);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = e;
    if (!over) return; // dropped outside every column

    const newStatus = String(over.id);
    const task = tasks.find((t) => t._id === active.id);
    if (!task || !isTaskStatus(newStatus) || task.status === newStatus) return;

    onMove(task._id, newStatus);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TASK_STATUSES.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status)}
            onMove={onMove}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask && <TaskCard task={activeTask} onMove={onMove} />}
      </DragOverlay>
    </DndContext>
  );
}
