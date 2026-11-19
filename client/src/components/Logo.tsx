function Logo() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4 sm:px-8">
        <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm shadow-indigo-200">
          Task List
        </span>
        <span className="text-base font-bold tracking-tight text-slate-900">
          TaskList
        </span>
      </div>
    </header>
  );
}

export default Logo;
