import { useState } from "react";

type Props = {
  onAddTask: (title: string) => void;
};

function AddTask({ onAddTask }: Props) {
  const [title, setTitle] = useState("");

  const handleAddTask = () => {
    if (!title.trim()) return;

    onAddTask(title);
    setTitle("");
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleAddTask();
      }}
      className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-200/60 sm:mb-10 sm:flex-row"
    >
      <input
        type="text"
        aria-label="Task name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="min-w-0 flex-1 rounded-xl border border-transparent bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
      />

      <button
        type="submit"
        disabled={!title.trim()}
        className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        Add Task
      </button>
    </form>
  );
}

export default AddTask;
