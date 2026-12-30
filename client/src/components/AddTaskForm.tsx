import { useState } from 'react';
import type { FormEvent } from 'react';

type AddTaskFormProps = {
  onAdd: (title: string) => Promise<boolean>;
};

export function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [title, setTitle] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) return;

    // Only clear the box if the server saved it (Day 13, Step 7).
    const saved = await onAdd(trimmed);
    if (saved) setTitle('');
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs doing?"
        className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
      />
      <button
        type="submit"
        disabled={!title.trim()}
        className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        Add
      </button>
    </form>
  );
}
