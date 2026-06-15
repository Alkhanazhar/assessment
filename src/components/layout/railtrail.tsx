import {
  Home,
  Database,
  Settings,
  Workflow,
} from "lucide-react";

const LeftRail = () => {
  return (
    <aside className="w-16 border-r flex flex-col items-center py-4 gap-6">
      <Home size={20} />

      <Workflow size={20} />

      <Database size={20} />

      <Settings size={20} />
    </aside>
  );
};

export default LeftRail;