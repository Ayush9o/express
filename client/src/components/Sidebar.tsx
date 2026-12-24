import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="w-60 min-h-screen bg-gray-900 text-white p-5">
      <h2 className="text-lg font-semibold mb-8">Menu</h2>

      <nav className="flex flex-col gap-3">
        <Link to="/projects" className="p-3 rounded-lg hover:bg-gray-700">
          Projects
        </Link>
      </nav>

      <nav className="flex flex-col gap-3">
        <Link to="/live" className="p-3 rounded-lg hover:bg-gray-700">
          Live
        </Link>
      </nav>
    </aside>
  );
}

export default Sidebar;
