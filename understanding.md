# Understanding the ReactFlow Canvas Codebase

> A complete line-by-line, file-by-file guide to the project — designed so you can confidently explain any line in an interview.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Technology Stack & Why Each Choice](#2-technology-stack--why-each-choice)
3. [Project Structure](#3-project-structure)
4. [Entry Point: `main.tsx`](#4-entry-point-maintsx)
5. [App Root: `App.tsx`](#5-app-root-apptsx)
6. [State Management: Zustand Store](#6-state-management-zustand-store)
7. [Mock Service Worker (MSW)](#7-mock-service-worker-msw)
8. [API Layer](#8-api-layer)
9. [Custom Hooks (React Query)](#9-custom-hooks-react-query)
10. [TypeScript Types](#10-typescript-types)
11. [Page Components](#11-page-components)
12. [Layout Components](#12-layout-components)
13. [Core UI Components](#13-core-ui-components)
14. [Shadcn/ui Components](#14-shadcnui-components)
15. [Styling System](#15-styling-system)
16. [Build & Config Files](#16-build--config-files)
17. [Data Flow Diagram](#17-data-flow-diagram)
18. [Key Concepts to Be Ready For](#18-key-concepts-to-be-ready-for)

---

## 1. Architecture Overview

This is a **single-page React application** that visualises application dependency graphs using React Flow. The architecture follows a clean separation:

```
User clicks app in sidebar
       ↓
Zustand store updates selectedAppId
       ↓
React Query (useGraph) fires fetch to /api/apps/:id/graph
       ↓
MSW intercepts the request (no real backend)
       ↓
Returns mock node/edge data
       ↓
React Flow renders the interactive graph
       ↓
User clicks a node → Zustand updates selectedNodeId → Inspector panel appears
```

**Key architectural decisions:**
- **No router** — single-page dashboard, no multi-page navigation needed
- **No prop-drilling** — Zustand provides global state, components read from it directly
- **No real API** — MSW intercepts all `fetch()` calls at the Service Worker level, making mocks indistinguishable from a real backend
- **React Query for server state** — separates server-state (async data from API) from client-state (UI state in Zustand)

---

## 2. Technology Stack & Why Each Choice

| Technology | Version | Purpose | Why this choice? |
|---|---|---|---|
| **React 19** | ^19.2.6 | UI framework | Latest stable, supports concurrent features |
| **Vite 8** | ^8.0.12 | Build tool & dev server | Near-instant HMR, fast cold starts, native ESM |
| **TypeScript 6** | ~6.0.2 | Type safety | Catches bugs at compile time; TS6 deprecates `baseUrl` |
| **@xyflow/react 12** | ^12.11.0 | Graph/flow visualization | De facto standard for node-graph UIs in React |
| **Zustand 5** | ^5.0.14 | Client-state management | Minimal boilerplate, no providers needed, tiny bundle |
| **TanStack React Query 5** | ^5.101.0 | Server-state management | Automatic caching, retries, stale-while-revalidate |
| **MSW 2** | ^2.14.6 | API mocking | Intercepts at network level, realistic testing |
| **Tailwind CSS 4** | ^4.3.0 | Utility-first styling | Rapid prototyping, consistent design tokens |
| **Shadcn/ui (radix-nova)** | via `radix-ui` | Accessible UI primitives | Copy-paste components, fully customizable, not a dependency |
| **Lucide React** | ^1.17.0 | Icons | Tree-shakable SVG icons, consistent style |
| **class-variance-authority** | ^0.7.1 | Variant management | Type-safe CSS class variants for components |

---

## 3. Project Structure

```
reactflow-canvas/
├── public/
│   ├── favicon.svg              # App icon
│   ├── icons.svg                # SVG sprite
│   └── mockServiceWorker.js     # MSW service worker (auto-generated, don't edit)
├── src/
│   ├── main.tsx                 # Entry point — mocking + React root
│   ├── App.tsx                  # Root component
│   ├── index.css                # Global styles & Tailwind config
│   ├── App.css                  # Unused (leftover from Vite scaffold)
│   ├── api/
│   │   └── graphApi.ts          # Fetch functions (thin API layer)
│   ├── hooks/
│   │   ├── useApp.ts            # React Query hook for apps list
│   │   └── usegraph.ts          # React Query hook for graph data
│   ├── mocks/
│   │   ├── browser.ts           # MSW browser worker setup
│   │   ├── handler.ts           # Request handlers (mock endpoints)
│   │   └── data.ts              # Static mock data (unused, handlers have inline data)
│   ├── store/
│   │   └── appStore.ts          # Zustand global store
│   ├── types/
│   │   └── app.ts               # TypeScript interfaces
│   ├── lib/
│   │   └── utils.ts             # cn() utility for class merging
│   └── components/
│       ├── pages/
│       │   └── Dashboard.tsx    # Main page layout
│       ├── layout/
│       │   ├── topbar.tsx       # Top navigation bar
│       │   ├── railtrail.tsx    # Left icon rail (simple version)
│       │   └── rightpanel.tsx   # Right sidebar (apps list + inspector)
│       ├── ui/                  # Reusable UI components
│       │   ├── graphCanvas.tsx  # React Flow canvas
│       │   ├── applist.tsx      # Applications list
│       │   ├── node-inspector.tsx # Node detail inspector
│       │   ├── left-rail.tsx    # Left rail (enhanced version, unused)
│       │   ├── button.tsx       # Shadcn Button
│       │   ├── badge.tsx        # Shadcn Badge
│       │   ├── tabs.tsx         # Shadcn Tabs
│       │   ├── slider.tsx       # Shadcn Slider
│       │   ├── input.tsx        # Shadcn Input
│       │   ├── textarea.tsx     # Shadcn Textarea
│       │   ├── sheet.tsx        # Shadcn Sheet (slide-over panel)
│       │   ├── skeleton.tsx     # Loading skeleton
│       │   └── ...
│       └── provider/
│           └── provider.tsx     # Empty (placeholder for future providers)
├── index.html                   # HTML shell
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # Root TypeScript config
├── tsconfig.app.json            # App TypeScript config (used by tsc -b)
├── tsconfig.node.json           # Node/Vite config TypeScript config
├── components.json              # Shadcn CLI configuration
├── package.json                 # Dependencies & scripts
└── eslint.config.js             # Linting rules
```

---

## 4. Entry Point: `main.tsx`

```tsx
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@xyflow/react/dist/style.css";
```

**Line-by-line:**
- `createRoot` — React 19's root API (replaced `ReactDOM.render`). Creates a concurrent root.
- `import "./index.css"` — Side-effect import. Loads Tailwind, custom properties, and base styles.
- `import App` — The root component tree.
- `QueryClient, QueryClientProvider` — React Query's cache manager and React context provider.
- `@xyflow/react/dist/style.css` — React Flow's required base styles (controls, minimap, nodes, edges).

```tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});
```

**What each option does:**
- `retry: 1` — If a query fails, retry it once (default is 3). We set 1 because MSW mocks are deterministic, no point retrying many times.
- `staleTime: 30_000` — Data is considered "fresh" for 30 seconds. During this window, navigating back to a component won't re-fetch. After 30s, the next mount triggers a background refetch (stale-while-revalidate pattern).

**Why not `cacheTime`?** `staleTime` controls freshness. `gcTime` (formerly `cacheTime`) controls how long inactive cache entries are kept in memory (defaults to 5 minutes, which is fine).

```tsx
async function enableMocking() {
  if (import.meta.env.DEV) {
    const { worker } = await import("./mocks/browser");
    return worker.start({
      onUnhandledRequest: "bypass",
    });
  }
}
```

**Key concepts:**
- `import.meta.env.DEV` — Vite compile-time constant. `true` during `npm run dev`, tree-shaken away in production builds. This means **MSW is never bundled in production**.
- `await import(...)` — Dynamic import (code-splitting). MSW code is lazily loaded only in dev mode.
- `worker.start()` — Registers the Service Worker (`mockServiceWorker.js` from `/public`). All `fetch()` calls now pass through MSW first.
- `onUnhandledRequest: "bypass"` — Requests not matched by any handler (e.g., Vite HMR websocket, CSS assets) pass through to the real network silently. Without this, you'd get console warnings for every non-mocked request.

```tsx
enableMocking().then(() => {
  createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
});
```

**Why `.then()` instead of top-level await?**
- We need MSW to be fully registered **before** React renders, otherwise the first API calls would hit the real network (and fail, since there's no backend).
- The `!` after `getElementById("root")` is a TypeScript non-null assertion — we know the element exists in `index.html`.
- `QueryClientProvider` wraps the app, making the query cache available to all `useQuery` hooks via React context.

---

## 5. App Root: `App.tsx`

```tsx
import Dashboard from "./components/pages/Dashboard";

const App = () => {
  return (
    <div>
      <Dashboard />
    </div>
  );
};

export default App;
```

**Simple, and intentionally so.** This is the right place to add:
- A router (if needed later)
- Global error boundaries
- Theme providers
- Toast containers

Right now it's just a pass-through to `Dashboard`.

---

## 6. State Management: Zustand Store

### File: `src/store/appStore.ts`

```tsx
import { create } from "zustand";

interface AppStore {
  selectedAppId: string | null;
  selectedNodeId: string | null;
  isMobilePanelOpen: boolean;
  activeInspectorTab: "config" | "runtime";

  setSelectedApp: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  setMobilePanel: (open: boolean) => void;
  setInspectorTab: (tab: "config" | "runtime") => void;
}

export const useAppStore = create<AppStore>((set) => ({
  selectedAppId: null,
  selectedNodeId: null,
  isMobilePanelOpen: false,
  activeInspectorTab: "config",

  setSelectedApp: (id) => set({ selectedAppId: id }),
  setSelectedNode: (id) => set({ selectedNodeId: id }),
  setMobilePanel: (open) => set({ isMobilePanelOpen: open }),
  setInspectorTab: (tab) => set({ activeInspectorTab: tab }),
}));
```

### Why Zustand over Redux/Context?

1. **No Provider needed** — Zustand stores are just exported hooks. No wrapping the app tree.
2. **No boilerplate** — No action types, reducers, or dispatchers. Compare this to the equivalent Redux code.
3. **Selective subscriptions** — `useAppStore((s) => s.selectedAppId)` re-renders the component **only when `selectedAppId` changes**, not when other state changes. This is the selector pattern.
4. **Tiny bundle** — ~1KB gzipped.

### The `create<AppStore>((set) => ({...}))` pattern:

- `create` is a function that takes a "store creator" function.
- `set` is how you update state. It shallow-merges by default: `set({ selectedAppId: id })` only updates `selectedAppId`, leaves everything else untouched.
- The returned object is both the **initial state** and the **actions**.

### Why `string | null` for IDs?

- `null` means "nothing selected" — it's a clear sentinel value.
- Alternatives: `undefined` (ambiguous — could mean "not yet loaded") or empty string `""` (truthy-ish in some checks). `null` is the cleanest.

### How components use it:

```tsx
// Selector pattern — only re-renders when selectedAppId changes
const selectedAppId = useAppStore((state) => state.selectedAppId);

// Action — doesn't cause re-render in the calling component (unless it reads the value)
const setSelectedApp = useAppStore((state) => state.setSelectedApp);
```

---

## 7. Mock Service Worker (MSW)

### File: `src/mocks/browser.ts`

```tsx
import { setupWorker } from 'msw/browser';
import { handlers } from './handler';
export const worker = setupWorker(...handlers);
```

- `setupWorker` creates a worker instance for browser environments.
- `...handlers` spread the array of request handlers. Each handler describes one mock endpoint.
- The returned `worker` has `.start()` / `.stop()` methods.

### File: `src/mocks/handler.ts`

```tsx
import { http, HttpResponse } from 'msw';
import type { App, AppGraph } from '../types/app';
```

- `http` — MSW's namespace for HTTP request handlers. Also has `graphql` for GraphQL.
- `HttpResponse` — Helper to construct Response objects with correct headers.

```tsx
const apps: App[] = [
  { id: 'app-1', name: 'Payment Service', description: 'Handles all payments' },
  { id: 'app-2', name: 'Auth Service', description: 'Authentication flows' },
  { id: 'app-3', name: 'Notification Service', description: 'Email & SMS alerts' },
];
```

This is the in-memory mock database. In a real app, this would be in a real database.

```tsx
const graphs: Record<string, AppGraph> = {
  'app-1': {
    nodes: [
      {
        id: 'n1',
        type: 'service',
        position: { x: 100, y: 150 },
        data: { label: 'API Gateway', status: 'Healthy', sliderValue: 80 },
      },
      // ...
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e1-3', source: 'n1', target: 'n3' },
    ],
  },
  // ...
};
```

**`Record<string, AppGraph>`** — TypeScript utility type. Means "an object where keys are strings and values are `AppGraph`". Used instead of `{ [key: string]: AppGraph }` for readability.

**Node structure** (matches React Flow's `Node` type):
- `id` — Unique identifier
- `type` — `'service'` (matches a registered custom node type, though currently using the default)
- `position` — `{ x, y }` coordinates on the canvas
- `data` — Custom payload passed to the node component: label, status indicator, and a slider value

**Edge structure** (matches React Flow's `Edge` type):
- `id` — Unique identifier
- `source` — ID of the node where the edge starts
- `target` — ID of the node where the edge ends

```tsx
export const handlers = [
  http.get('/api/apps', async () => {
    await delay(600);
    return HttpResponse.json(apps);
  }),
```

- `http.get('/api/apps', handler)` — Intercepts GET requests to `/api/apps`.
- `await delay(600)` — Artificial 600ms delay to simulate real network latency. This also lets you test loading states in the UI.
- `HttpResponse.json(apps)` — Returns a JSON response with `Content-Type: application/json` and status 200.

```tsx
  http.get('/api/apps/:appId/graph', async ({ params }) => {
    await delay(800);
    const appId = params.appId as string;
    const graph = graphs[appId];

    if (!graph) {
      return HttpResponse.json(
        { error: 'Graph not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json(graph);
  }),
];
```

- `:appId` — URL parameter syntax (like Express.js). MSW extracts it into `params.appId`.
- `as string` — Type assertion. `params.appId` is `string | readonly string[]`, but we know it's always a single string.
- Returns 404 if the graph doesn't exist — simulates real API error handling.

### Why MSW instead of just mocking in code?

1. **Network-level interception** — Your actual `fetch()` calls work exactly as they would with a real API. No conditional logic in your app code.
2. **Realistic** — You can test loading states, error states, and network delays.
3. **Portable** — Same handlers can be used in unit tests with `setupServer` (Node.js environment).

### File: `public/mockServiceWorker.js`

**Never edit this file manually.** It's auto-generated by `npx msw init ./public`. It's a standard Service Worker that MSW uses to intercept network requests.

---

## 8. API Layer

### File: `src/api/graphApi.ts`

```tsx
export const getApps = async () => {
  const res = await fetch("/api/apps");
  return res.json();
};

export const getGraph = async (appId: string) => {
  const res = await fetch(`/api/apps/${appId}/graph`);
  return res.json();
};
```

**Why a separate API layer?**
- **Single source of truth** for endpoints — if the URL changes, you change it in one place.
- **Easy to swap** — if you move from REST to GraphQL, only this file changes.
- **Testable** — you can mock these functions in unit tests.

**Why no error handling here?**
- React Query handles errors globally. If `res.ok` is false, `.json()` still works (returns the error body), and React Query's `isError` won't trigger because the fetch itself didn't throw.
- In production, you'd add: `if (!res.ok) throw new Error(res.statusText);`

---

## 9. Custom Hooks (React Query)

### File: `src/hooks/useApp.ts`

```tsx
import { useQuery } from "@tanstack/react-query";
import { getApps } from "../api/graphApi";

export const useApps = () =>
  useQuery({
    queryKey: ["apps"],
    queryFn: getApps,
  });
```

**`useQuery` explained:**
- `queryKey: ["apps"]` — A unique identifier for this cache entry. React Query uses this to:
  - Deduplicate: if 3 components call `useApps()`, only 1 fetch fires.
  - Cache: subsequent renders get cached data instantly.
  - Invalidate: `queryClient.invalidateQueries(["apps"])` refetches this.
- `queryFn: getApps` — The async function that fetches data.

**Returns:** `{ data, isLoading, isError, error, refetch, ... }`
- `isLoading` — `true` on first fetch (no cached data yet)
- `isFetching` — `true` whenever a request is in-flight (including background refetches)

### File: `src/hooks/usegraph.ts`

```tsx
import { useQuery } from "@tanstack/react-query";
import { getGraph } from "../api/graphApi";

export const useGraph = (appId: string) =>
  useQuery({
    queryKey: ["graph", appId],
    queryFn: () => getGraph(appId),
    enabled: !!appId,
  });
```

**Key differences from `useApps`:**
- `queryKey: ["graph", appId]` — Includes `appId` in the key. This means:
  - Each app gets its own cache entry: `["graph", "app-1"]`, `["graph", "app-2"]`, etc.
  - Switching apps = different cache key = automatic refetch (or cache hit).
- `queryFn: () => getGraph(appId)` — Arrow function wrapper because we need to pass `appId` as an argument. If we wrote `queryFn: getGraph`, it would receive the `QueryFunctionContext` object, not `appId`.
- `enabled: !!appId` — **Conditional fetching.** The query won't run if `appId` is falsy (empty string, null, undefined). `!!appId` double-negates to get a boolean:
  - `!!""` → `false` (don't fetch)
  - `!!"app-1"` → `true` (do fetch)

**Why `enabled` matters:**
Without it, the query would immediately try to fetch `/api/apps//graph` (empty appId) on mount, which would fail.

---

## 10. TypeScript Types

### File: `src/types/app.ts`

```tsx
import type { Node, Edge } from '@xyflow/react';
```

- `import type` — TypeScript-only import. Erased at compile time, no runtime impact. Enforced by `verbatimModuleSyntax: true` in tsconfig.

```tsx
export type NodeStatus = 'Healthy' | 'Degraded' | 'Down';
```

- **String literal union type.** Only these 3 values are allowed. If you try `status: 'Offline'`, TypeScript gives a compile error.

```tsx
export interface ServiceNodeData extends Record<string, unknown> {
  label: string;
  status: NodeStatus;
  description?: string;
  sliderValue: number;
}
```

- `extends Record<string, unknown>` — **Required by React Flow.** The `Node<TData>` generic constrains `TData` to extend `Record<string, unknown>`. This ensures the data object is indexable by string keys. Without this, TypeScript would error when passing `ServiceNodeData` to `Node<ServiceNodeData>`.
- `description?: string` — Optional field (the `?`). The mock data doesn't always include it.

```tsx
export type ServiceNode = Node<ServiceNodeData, 'service'>;
```

- `Node` is a generic from `@xyflow/react`: `Node<TData, TType>`.
- This says: "A ServiceNode is a React Flow node whose `data` is `ServiceNodeData` and whose `type` is the literal string `'service'`."

```tsx
export interface App {
  id: string;
  name: string;
  description?: string;
}

export interface AppGraph {
  nodes: ServiceNode[];
  edges: Edge[];
}
```

- `App` — Shape of items in the apps list.
- `AppGraph` — Shape of the graph response. An array of typed nodes and generic edges.

---

## 11. Page Components

### File: `src/components/pages/Dashboard.tsx`

```tsx
import GraphCanvas from "../ui/graphCanvas";
import LeftRail from "../layout/railtrail";
import { TopBar } from "../layout/topbar";
import { RightPanel } from "../layout/rightpanel";

const Dashboard = () => {
  return (
    <div className="h-screen flex flex-col">
      <TopBar />
      <div className="flex flex-1">
        <LeftRail />
        <GraphCanvas />
        <RightPanel />
      </div>
    </div>
  );
};

export default Dashboard;
```

**Layout explanation:**
```
┌──────────────────────────────────────────┐
│                 TopBar                    │  ← h-12, fixed height
├────┬──────────────────────────────┬──────┤
│    │                              │      │
│Left│       GraphCanvas            │Right │  ← flex-1 (takes remaining height)
│Rail│    (React Flow canvas)       │Panel │
│    │                              │      │
│w-16│       (flexible width)       │ w-72 │
└────┴──────────────────────────────┴──────┘
```

- `h-screen` — Full viewport height.
- `flex flex-col` — Vertical flex: TopBar on top, content below.
- `flex-1` — The content row takes all remaining space after TopBar.
- Inner `flex` — Horizontal layout: LeftRail | GraphCanvas | RightPanel.

---

## 12. Layout Components

### File: `src/components/layout/topbar.tsx`

```tsx
import { Maximize2, PanelRight, GitBranch } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { Button } from '../ui/button';

interface TopBarProps {
  onFitView?: () => void;
}
```

- Lucide icons are individually imported (tree-shaking — only these 3 icons are bundled).
- `onFitView?: () => void` — Optional callback prop. The `?` means the parent doesn't have to provide it.

```tsx
export function TopBar({ onFitView }: TopBarProps) {
  const { isMobilePanelOpen, setMobilePanel } = useAppStore();
```

- **Object destructuring** from Zustand store — subscribes to `isMobilePanelOpen` state.
- **⚠️ Interview gotcha:** This destructuring subscribes to ALL store changes because it doesn't use a selector. Proper selector usage would be: `const isMobilePanelOpen = useAppStore(s => s.isMobilePanelOpen)`. This works fine here since TopBar is lightweight.

```tsx
  return (
    <header className="h-12 border-b border-zinc-800 bg-zinc-950 flex items-center px-4 gap-3 shrink-0 z-10">
```

- `shrink-0` — Prevents the header from shrinking when the flex container overflows.
- `z-10` — Stacking context, ensures header stays above canvas content.

```tsx
      {/* Mobile panel toggle */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setMobilePanel(!isMobilePanelOpen)}
        className="text-zinc-400 hover:text-white hover:bg-zinc-800 h-8 px-3 md:hidden"
      >
```

- `md:hidden` — Responsive: this button only appears on mobile (hidden on `md:` and larger screens, which is ≥768px).

### File: `src/components/layout/railtrail.tsx`

```tsx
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
```

- Simple icon rail. `w-16` = 64px fixed width.
- `<aside>` — Semantic HTML. Screen readers know this is secondary/supplementary content.
- Icons are just decorative here — no click handlers. This is a static navigation indicator.

### File: `src/components/layout/rightpanel.tsx`

```tsx
export function RightPanel() {
  const { isMobilePanelOpen, setMobilePanel, selectedNodeId } = useAppStore();
```

This reads 3 pieces of state from the Zustand store.

```tsx
      {/* Mobile backdrop */}
      {isMobilePanelOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setMobilePanel(false)}
        />
      )}
```

- **Conditional rendering** — Only renders the backdrop overlay when mobile panel is open.
- `fixed inset-0` — Covers entire viewport.
- `bg-black/50` — Semi-transparent black overlay (Tailwind opacity shorthand).
- `md:hidden` — Only on mobile.
- Clicking the backdrop closes the panel.

```tsx
      <aside
        className={cn(
          'w-72 shrink-0 border-l border-zinc-800 bg-zinc-950 flex flex-col overflow-hidden',
          'hidden md:flex',
          'md:relative fixed right-0 top-0 bottom-0 z-30',
          isMobilePanelOpen && '!flex'
        )}
      >
```

**`cn()` function** — Combines `clsx` + `tailwind-merge`:
- `clsx` — Conditionally joins class names. Handles arrays, objects, falsy values.
- `tailwind-merge` — Resolves Tailwind conflicts. E.g., if you pass both `hidden` and `!flex`, it knows `!flex` (with `!important`) should win.
- `hidden md:flex` — Hidden on mobile, visible on desktop.
- `isMobilePanelOpen && '!flex'` — When mobile panel is toggled open, force flex display with `!important`.

```tsx
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className={cn(
            'flex flex-col transition-all duration-200',
            selectedNodeId ? 'h-[40%]' : 'flex-1'
          )}>
            <AppsList />
          </div>

          {selectedNodeId && (
            <div className="flex-1 border-t border-zinc-800 overflow-auto">
              <NodeInspector />
            </div>
          )}
        </div>
```

**Adaptive layout:**
- When no node is selected: `AppsList` takes full height (`flex-1`)
- When a node is selected: `AppsList` shrinks to 40% (`h-[40%]`), `NodeInspector` gets the rest
- `transition-all duration-200` — Smooth 200ms animation when the height changes

---

## 13. Core UI Components

### File: `src/components/ui/graphCanvas.tsx`

```tsx
import {
  Background, BackgroundVariant, Controls, MiniMap,
  ReactFlow, useEdgesState, useNodesState,
  type Edge, type Node,
} from "@xyflow/react";
```

**React Flow imports:**
- `ReactFlow` — The main canvas component
- `Background` — Renders the dot/grid background pattern
- `Controls` — Zoom in/out/fit-view buttons overlay
- `MiniMap` — Bird's-eye view minimap overlay
- `useNodesState` / `useEdgesState` — Convenience hooks that wrap `useState` with React Flow's change handler logic
- `type Edge, type Node` — TypeScript-only imports for type checking

```tsx
const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];
```

- Initial empty arrays. Defined **outside** the component to avoid creating new array references on every render (referential stability).

```tsx
export default function GraphCanvas() {
  const selectedAppId = useAppStore((state) => state.selectedAppId);
  const setSelectedNodeId = useAppStore((state) => state.setSelectedNode);
```

- **Selector pattern** — Each `useAppStore(selector)` call subscribes to only the selected slice. If `selectedNodeId` changes but `selectedAppId` doesn't, this component won't re-render.

```tsx
  const { data, isLoading, isError } = useGraph(selectedAppId ?? "");
```

- `selectedAppId ?? ""` — Nullish coalescing. If `selectedAppId` is `null`, pass empty string. The `useGraph` hook has `enabled: !!appId`, so an empty string means the query won't fire.

```tsx
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
```

**`useNodesState` returns a tuple of 3:**
1. `nodes` — Current nodes array (state)
2. `setNodes` — Setter function (like `setState`)
3. `onNodesChange` — A callback that handles node change events (drag, select, remove). React Flow calls this internally.

**Why not just `useState`?** These hooks integrate with React Flow's change system. When you drag a node, React Flow emits `NodeChange` events (position changes), and `onNodesChange` applies them to state automatically.

```tsx
  useEffect(() => {
    if (!data) return;
    setNodes(data.nodes);
    setEdges(data.edges);
  }, [data, setNodes, setEdges]);
```

- **Syncs API data → React Flow state.** When `data` from `useGraph` changes (new app selected → new graph fetched), update the canvas nodes and edges.
- `setNodes` and `setEdges` are stable references (from `useNodesState`), so they won't cause unnecessary re-runs.
- Guard clause `if (!data) return` — Don't try to set undefined data.

```tsx
  if (!selectedAppId) {
    return (
      <div className="h-full flex-1 flex items-center justify-center text-zinc-500">
        Select an application to view its graph
      </div>
    );
  }
```

- **Guard clause pattern** — Early returns for invalid states before the main render. Prevents the canvas from rendering with no data.

```tsx
  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        deleteKeyCode={["Backspace", "Delete"]}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => {
          setSelectedNodeId(node.id);
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
```

**ReactFlow props:**
- `fitView` — Automatically zooms/pans to fit all nodes on initial render.
- `deleteKeyCode={["Backspace", "Delete"]}` — Users can delete selected nodes/edges with these keys.
- `onNodeClick={(_, node) => ...}` — First arg is the mouse event (unused, hence `_`), second is the clicked node object. Updates Zustand store → triggers `NodeInspector` to appear.

**Child components** are React Flow "plugins" — they render inside the canvas viewport:
- `BackgroundVariant.Dots` — Dot grid (alternatives: `Lines`, `Cross`)
- `gap={20}` — 20px between dots
- `size={1}` — 1px dot size

### File: `src/components/ui/applist.tsx`

```tsx
export function AppsList() {
  const { data: apps, isLoading, isError } = useApps();
  const { selectedAppId, setSelectedApp } = useAppStore();
```

- `data: apps` — Destructuring with rename. React Query returns `data`, we rename it to `apps` for clarity.
- Three states handled: loading → error → success (data available).

```tsx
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
```

- `apps?.map(...)` — Optional chaining. If `apps` is undefined (still loading), this evaluates to `undefined` and renders nothing.
- `key={app.id}` — React needs stable keys for list rendering to efficiently reconcile the DOM.
- `cn(base, condition ? activeClasses : inactiveClasses)` — Conditional styling based on selection.
- `bg-indigo-500/20` — Tailwind color with 20% opacity (indigo background tint for selected state).

---

## 14. Shadcn/ui Components

These components are from **shadcn/ui** (radix-nova style). They are NOT a library dependency — they are **copied into your codebase** via the `shadcn` CLI. You own them and can modify them freely.

### The `cn()` utility (`src/lib/utils.ts`)

```tsx
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**Two steps:**
1. `clsx(inputs)` — Joins class names, handles conditionals: `clsx('a', false && 'b', 'c')` → `'a c'`
2. `twMerge(...)` — Resolves Tailwind conflicts: `twMerge('px-4 px-2')` → `'px-2'` (last wins)

**Why both?** `clsx` alone doesn't understand Tailwind semantics. `twMerge` alone doesn't handle conditional logic well. Together they're the standard pattern.

### Button component (`src/components/ui/button.tsx`)

```tsx
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center ...",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        ghost: "hover:bg-muted hover:text-foreground ...",
        // ...
      },
      size: {
        default: "h-8 gap-1.5 px-2.5 ...",
        sm: "h-7 gap-1 ...",
        icon: "size-8",
        // ...
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

**`cva` (class-variance-authority):**
- First argument: **base classes** (always applied)
- `variants`: Object of variant axes. Each axis has named options.
- `defaultVariants`: Which variant is used when not specified.
- Returns a function: `buttonVariants({ variant: "ghost", size: "sm" })` → merged class string.

```tsx
function Button({
  className, variant = "default", size = "default",
  asChild = false, ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button";
```

**`asChild` pattern (Radix UI Slot):**
- `asChild = false` → Renders a `<button>` element.
- `asChild = true` → Renders `Slot.Root`, which **merges its props onto its single child**. This lets you use `Button` as a wrapper:
  ```tsx
  <Button asChild><a href="/link">Click me</a></Button>
  ```
  The `<a>` gets all the button's classes and props. Useful for making links look like buttons without nesting `<button>` inside `<a>`.

**`React.ComponentProps<"button">`** — Gets all valid HTML button attributes as a type. In React 19, this replaces `React.ButtonHTMLAttributes<HTMLButtonElement>`.

**`VariantProps<typeof buttonVariants>`** — Extracts the variant prop types from the cva definition: `{ variant?: "default" | "ghost" | ...; size?: "default" | "sm" | ... }`.

### Skeleton component (`src/components/ui/skeleton.tsx`)

```tsx
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}
```

- `animate-pulse` — Tailwind animation that fades opacity in/out, simulating a loading state.
- `data-slot="skeleton"` — Shadcn convention for targeting components in CSS with attribute selectors.

---

## 15. Styling System

### File: `src/index.css`

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/geist";
```

- **Tailwind CSS v4** uses `@import "tailwindcss"` instead of `@tailwind base/components/utilities` directives.
- `tw-animate-css` — Animation utilities for shadcn components (fade-in, slide-in, etc.)
- `shadcn/tailwind.css` — Shadcn's base integration styles
- `@fontsource-variable/geist` — Self-hosted Geist variable font (no Google Fonts request)

```css
@custom-variant dark (&:is(.dark *));
```

- **Tailwind v4 custom variant.** Defines how `dark:` classes work. This means `dark:bg-red` compiles to `.dark * { background: red }`. The `dark` class on a parent element activates dark mode.

```css
@theme inline {
    --font-sans: 'Geist Variable', sans-serif;
    --color-primary: var(--primary);
    --radius-lg: var(--radius);
    /* ... */
}
```

- **Tailwind v4 theme configuration.** `@theme inline` maps CSS custom properties to Tailwind's internal theme tokens. This replaces `tailwind.config.js` in v4.

```css
:root {
    --background: oklch(1 0 0);  /* white */
    --foreground: oklch(0.145 0 0);  /* near-black */
    /* ... */
}

.dark {
    --background: oklch(0.145 0 0);  /* near-black */
    --foreground: oklch(0.985 0 0);  /* near-white */
    /* ... */
}
```

- **CSS custom properties for theming.** Light mode values in `:root`, dark mode overrides in `.dark`.
- **OKLCH color space** — Perceptually uniform. `oklch(lightness chroma hue)`. `oklch(1 0 0)` = white, `oklch(0 0 0)` = black. Chroma `0` = no saturation (grayscale).

---

## 16. Build & Config Files

### `vite.config.ts`

```tsx
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- `react()` — Enables React Fast Refresh (HMR for components) and JSX transform.
- `tailwindcss()` — Tailwind CSS v4 Vite plugin. Processes CSS at build time.
- `alias: { "@": ... }` — Vite-side path alias. `import { cn } from "@/lib/utils"` resolves to `src/lib/utils`. This works at **bundle time**. TypeScript also needs the alias (in tsconfig) for **type checking**.

### `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

Key settings explained:
- `target: "es2023"` — Output ES2023 JavaScript (modern browsers)
- `lib: ["ES2023", "DOM"]` — Type definitions available: modern JS APIs + browser DOM APIs
- `module: "esnext"` — Use ESM import/export (not CommonJS require)
- `moduleResolution: "bundler"` — Resolves modules like a bundler (Vite/webpack), not Node.js
- `verbatimModuleSyntax: true` — Forces `import type` for type-only imports. Ensures no runtime imports of type-only modules
- `noEmit: true` — TypeScript only type-checks, Vite handles the actual compilation
- `jsx: "react-jsx"` — Uses the automatic JSX runtime (no need to `import React` in every file)
- `paths` — Alias for TypeScript's type checker (mirrors Vite's alias)
- `erasableSyntaxOnly: true` — TS 6 feature: only allows syntax that can be "erased" (removed) to produce valid JS. No `enum` declarations (use `const` objects instead)

### `tsconfig.json` (root)

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

- **Project references mode.** `tsc -b` builds both sub-projects.
- `files: []` — The root config doesn't compile anything itself.
- `tsconfig.app.json` — For `src/` code
- `tsconfig.node.json` — For `vite.config.ts` (Node.js environment)

### `components.json`

```json
{
  "style": "radix-nova",
  "rsc": false,
  "tsx": true,
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui"
  }
}
```

- **Shadcn CLI configuration.** Tells `npx shadcn add button` where to put files and what import paths to use.
- `rsc: false` — Not using React Server Components (this is a Vite app, not Next.js).

---

## 17. Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                        BROWSER                                │
│                                                               │
│  ┌─────────┐    ┌──────────┐    ┌─────────────────────┐      │
│  │ AppsList │───▶│ Zustand  │◀───│ TopBar              │      │
│  │         │    │ Store    │    │ (mobile panel toggle)│      │
│  └────┬────┘    │          │    └─────────────────────┘      │
│       │         │ state:   │                                  │
│  onClick        │ • selectedAppId                             │
│  setSelectedApp │ • selectedNodeId                            │
│       │         │ • isMobilePanelOpen                         │
│       │         │ • activeInspectorTab                        │
│       │         └─────┬────┘                                  │
│       │               │ selectedAppId changes                 │
│       │               ▼                                       │
│       │         ┌──────────┐                                  │
│       │         │useGraph()│ ← React Query hook               │
│       │         │queryKey: │   enabled: !!appId               │
│       │         │["graph", │                                  │
│       │         │ appId]   │                                  │
│       │         └────┬─────┘                                  │
│       │              │ fetch("/api/apps/:id/graph")           │
│       │              ▼                                        │
│       │    ┌────────────────────┐                             │
│       │    │   MSW Service      │ ← Intercepts fetch          │
│       │    │   Worker           │                             │
│       │    │   mockServiceWorker│                             │
│       │    │   .js              │                             │
│       │    └────────┬───────────┘                             │
│       │             │ Returns mock JSON                       │
│       │             ▼                                         │
│       │    ┌────────────────────┐                             │
│       │    │ React Query Cache  │ ← Cached for 30s            │
│       │    └────────┬───────────┘                             │
│       │             │ data = { nodes, edges }                 │
│       │             ▼                                         │
│       │    ┌────────────────────┐                             │
│       │    │  GraphCanvas       │                             │
│       │    │  useEffect syncs   │                             │
│       │    │  data → ReactFlow  │                             │
│       │    │  state             │                             │
│       │    └────────┬───────────┘                             │
│       │             │ onNodeClick                             │
│       │             │ → setSelectedNode(id)                   │
│       │             ▼                                         │
│       │    ┌────────────────────┐                             │
│       │    │  RightPanel        │                             │
│       │    │  conditionally     │                             │
│       │    │  shows             │                             │
│       │    │  NodeInspector     │                             │
│       │    └────────────────────┘                             │
└──────────────────────────────────────────────────────────────┘
```

---

## 18. Key Concepts to Be Ready For

### Q: "Why separate Zustand and React Query?"
**A:** They solve different problems:
- **Zustand** = **client state** (UI state): which app is selected, which node is selected, is the mobile panel open? This is synchronous, local, and doesn't come from a server.
- **React Query** = **server state** (async data): apps list, graph data. This has loading/error states, caching, background refetching, deduplication. You wouldn't want to manually manage all that in Zustand.

### Q: "What happens when I click an app in the sidebar?"
**A:** 
1. `AppsList` calls `setSelectedApp(app.id)` → Zustand updates `selectedAppId`
2. `GraphCanvas` subscribes to `selectedAppId` via selector → re-renders
3. `useGraph(newAppId)` runs with new `appId` → React Query checks cache:
   - Cache hit (within 30s staleTime): returns cached data instantly
   - Cache miss: fires `fetch("/api/apps/app-2/graph")` → MSW intercepts → returns mock data
4. `useEffect` fires → `setNodes(data.nodes)` + `setEdges(data.edges)` → canvas updates
5. `ReactFlow fitView` auto-zooms to show all nodes

### Q: "Why `useEffect` to sync data to React Flow?"
**A:** React Flow's `useNodesState`/`useEdgesState` manage their own internal state (for drag positions, selections). We can't just pass `data.nodes` as a prop directly because React Flow needs to own the state to handle user interactions (dragging). The `useEffect` bridges the gap: when new data arrives from the API, we push it into React Flow's state.

### Q: "What's `fitView` doing?"
**A:** It's a boolean prop on `<ReactFlow>`. On initial render (or when nodes change), it automatically calculates the zoom level and pan position to make all nodes visible in the viewport. Without it, nodes might be off-screen.

### Q: "Explain the `cn()` function."
**A:** It's a two-step class name utility:
1. `clsx` handles conditional logic: `cn('base', isActive && 'active', className)` — falsy values are ignored
2. `twMerge` resolves Tailwind conflicts: if a component has `px-4` in its base and the parent passes `px-2` via `className`, `twMerge` keeps only `px-2` (the override). Without `twMerge`, both classes would apply and the result would be unpredictable.

### Q: "Why `import type` everywhere?"
**A:** `verbatimModuleSyntax: true` in tsconfig enforces this. It ensures that imports used only for type checking are explicitly marked. Benefits:
- **Clarity** — You can see at a glance what's a runtime dependency vs a type dependency
- **Bundle safety** — Guarantees type-only imports are erased, never accidentally bundled

### Q: "What does `data-slot` do on shadcn components?"
**A:** It's a custom data attribute convention used by shadcn/ui for:
1. **CSS targeting** — You can style nested components with `[data-slot="button"] { ... }`
2. **Testing** — Selectors for automated testing: `page.locator('[data-slot="tabs-trigger"]')`
3. **Documentation** — Self-documenting: tells you what role this DOM element plays

### Q: "What would you change for production?"
**A:**
1. Remove MSW — replace with real API endpoints
2. Add error handling in `graphApi.ts` — check `res.ok`, throw on errors
3. Add `ErrorBoundary` components around key areas
4. Add authentication (e.g., in a React Query `queryFn` wrapper)
5. Add the `dark` class to `<html>` based on user preference
6. Implement the `NodeInspector` with actual node details
7. Connect `TopBar`'s "Fit View" button to React Flow's `useReactFlow().fitView()`

---

## Build Status

✅ **Build succeeds** — `npm run build` completes without errors.

The build fix required adding `paths: { "@/*": ["./src/*"] }` to `tsconfig.app.json`. In TypeScript's project references mode (`tsc -b`), child configs don't inherit `compilerOptions` from the root `tsconfig.json`, so the `@` path alias was missing from the app config.
