import { useState } from "react";
import Login from "./components/LoginPage";
import Logo from "./components/Logo";
import AddTask from "./components/AddTask";

import TaskCard, { type Task, type TaskColors } from "./components/TaskCard";
import { Topbar } from "./components/TopBar";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const colors: TaskColors = {
    priority: "text-rose-700",
    status: "text-emerald-700",
    assign: "text-indigo-700",
  };

  const sampleTask = {
    priority: "high",
    status: "todo",
    assign: "Ayush",
  } as const;


  const [task, setTask] = useState<Task[]>([]);

  const addTask = (title: string) => {
    if (!title.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: title,
      ...sampleTask,
    };

    setTask((prevTask) => [...prevTask, newTask]);
  };
  const deleteTask = (id: string) => {
    setTask((previousTask) => previousTask.filter((item) => item.id !== id));
  };
 if (!isLoggedIn) {
    return (
      <Login onLogin={() => setIsLoggedIn(true)} />
    );
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Logo />
      <Topbar />

      <AddTask onAddTask={addTask} />

      {task.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2">
          {task.map((item) => (
            <div key={item.id}>
              <TaskCard task={item} colors={colors} onDelete={deleteTask} />
            </div>
          ))}
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center sm:py-20">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
              />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Nothing on your list yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add your first task above and it will show up here.
          </p>
        </section>
      )}
    </div>
  );
}

export default App;
