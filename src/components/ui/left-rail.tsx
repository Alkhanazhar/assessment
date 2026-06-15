import { LayoutGrid, GitBranch, Settings, Activity } from "lucide-react";
import { useState } from "react";
import { cn } from "../../lib/utils";

const navItems = [
  { icon: LayoutGrid, label: "Apps", active: true },
  { icon: GitBranch, label: "Graph" },
  { icon: Activity, label: "Monitor" },
  { icon: Settings, label: "Settings" },
];

export function LeftRail() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <aside className="w-12 border-r border-zinc-800 bg-zinc-950 flex flex-col items-center py-3 gap-1 shrink-0">
      {navItems.map((item, i) => (
        <button
          key={item.label}
          onClick={() => setActiveIndex(i)}
          title={item.label}
          className={cn(
            "w-8 h-8 rounded-md flex items-center justify-center transition-colors",
            activeIndex === i
              ? "bg-indigo-500/20 text-indigo-400"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800",
          )}
        >
          <item.icon className="w-4 h-4" />
        </button>
      ))}
    </aside>
  );
}
