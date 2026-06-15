
import { Maximize2, PanelRight, GitBranch } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { Button } from '../ui/button';

interface TopBarProps {
  onFitView?: () => void;
}

export function TopBar({ onFitView }: TopBarProps) {
  const { isMobilePanelOpen, setMobilePanel } = useAppStore();

  return (
    <header className="h-12 border-b border-zinc-800 bg-zinc-950 flex items-center px-4 gap-3 shrink-0 z-10">
      {/* Brand */}
      <div className="flex items-center gap-2 mr-4">
        <GitBranch className="w-4 h-4 text-indigo-400" />
        <span className="text-sm font-semibold text-white tracking-tight">
          AppGraph
        </span>
      </div>

      <div className="h-4 w-px bg-zinc-800" />

      {/* Actions */}
      <div className="flex items-center gap-2 ml-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={onFitView}
          className="text-zinc-400 hover:text-white hover:bg-zinc-800 h-8 px-3 text-xs gap-1.5"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          Fit View
        </Button>

        {/* Mobile panel toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMobilePanel(!isMobilePanelOpen)}
          className="text-zinc-400 hover:text-white hover:bg-zinc-800 h-8 px-3 md:hidden"
        >
          <PanelRight className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}