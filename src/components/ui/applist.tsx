
import { AlertCircle, Layers } from 'lucide-react';
import { useApps } from '../../hooks/useApp';
import { useAppStore } from '../../store/appStore';
import { Skeleton } from './skeleton';
import { cn } from '../../lib/utils';

export function AppsList() {
  const { data: apps, isLoading, isError } = useApps();
  const { selectedAppId, setSelectedApp } = useAppStore();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-2">
        <Layers className="w-3.5 h-3.5 text-zinc-400" />
        <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
          Applications
        </span>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2">
        {isLoading && (
          <div className="flex flex-col gap-1.5 p-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full rounded-md bg-zinc-800" />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-2 p-4 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Failed to load apps. Please retry.</span>
          </div>
        )}

        {apps?.map((app: { id: string; name: string; description: string }) => (
          <button
            key={app.id}
            onClick={() => setSelectedApp(app.id)}
            className={cn(
              'w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors',
              selectedAppId === app.id
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'text-zinc-300 hover:bg-zinc-800/80 border border-transparent'
            )}
          >
            <div className="font-medium truncate">{app.name}</div>
            {app.description && (
              <div className="text-xs text-zinc-500 truncate mt-0.5">
                {app.description}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}