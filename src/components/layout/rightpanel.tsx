import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import { useAppStore } from "../../store/appStore";
import { AppsList } from "../ui/applist";
import { Button } from "../ui/button";
import NodeInspector from "../ui/node-inspector";


export function RightPanel() {
  const { isMobilePanelOpen, setMobilePanel, selectedNodeId } = useAppStore();

  return (
    <>
      {/* Mobile backdrop */}
      {isMobilePanelOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setMobilePanel(false)}
        />
      )}

      {/* Panel */}
      <aside
        className={cn(
          // Base styles
          'w-72 shrink-0 border-l border-zinc-800 bg-zinc-950 flex flex-col overflow-hidden',
          'hidden md:flex',
          'md:relative fixed right-0 top-0 bottom-0 z-30',
          isMobilePanelOpen && '!flex'
        )}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 md:hidden">
          <span className="text-sm font-medium text-white">Panel</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobilePanel(false)}
            className="h-7 w-7 text-zinc-400"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Apps list — always visible */}
          <div className={cn(
            'flex flex-col transition-all duration-200',
            selectedNodeId ? 'h-[40%]' : 'flex-1'
          )}>
            <AppsList />
          </div>

          {/* Node inspector — visible only when node selected */}
          {selectedNodeId && (
            <div className="flex-1 border-t border-zinc-800 overflow-auto">
              <NodeInspector />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}