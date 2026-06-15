# Remaining Tasks & Missing Features

Based on the provided requirements and the current state of the codebase, here is a detailed breakdown of what is completed and what is left to implement.

## 🔴 Pending Core Requirements

### 1. Service Node Inspector UI (`src/components/ui/node-inspector.tsx`)
The Node Inspector is currently just a placeholder and needs to be fully implemented with:
- **Status pill:** A `Badge` component reflecting the node's status (`Healthy`, `Degraded`, `Down`).
- **Tabs:** Minimum 2 tabs (e.g., `Config` and `Runtime`) using the shadcn `Tabs` component.
- **Slider + Numeric Input:** A `Slider` and `Input` of type number that stay synced in both directions.
- **Basic Fields:** Editable `Input` for the node's name (`label`) and a `Textarea` for the description.
- **Persist Edits:** Changes made in the inspector must update the selected node's data on the ReactFlow canvas in real-time. (This usually involves using the `useReactFlow` hook to call `setNodes` and update the specific node).

### 2. Top Bar "Fit View" Action
The `TopBar` component has a "Fit View" button, but it currently does nothing.
- The `onFitView` prop needs to be passed down from the `Dashboard`.
- To access the `fitView` function, you will likely need to wrap the canvas area in a `<ReactFlowProvider>` and use the `useReactFlow()` hook.

### 3. Package Scripts
The `package.json` is missing the `typecheck` script required by the engineering requirements.
- Add `"typecheck": "tsc --noEmit"` to the `scripts` block in `package.json`.

---

## 🟡 Pending Bonus Requirements (If Time Permits)

- **Add Node Button:** A button (perhaps in the TopBar or Canvas) that creates a new service node and adds it to the graph.
- **Custom Node Types:** Implement distinct visual styling for different node types (e.g., "Service" vs "DB") by creating custom ReactFlow node components.
- **Keyboard Shortcuts:** Add global listeners for keyboard shortcuts like pressing a key to "Fit view" or toggle the right panel.

---

## 🟢 Completed Requirements (For Reference)

- **Layout Structure:** Top bar, left rail, right panel, and canvas are properly assembled.
- **Responsiveness:** Right panel correctly converts into a slide-over drawer on smaller screens using Zustand state.
- **ReactFlow Integration:** Displays nodes and edges. Supports dragging, selection, zooming, panning, and node deletion (via Delete/Backspace).
- **Mock API & TanStack Query:** MSW successfully intercepts `/api/apps` and `/api/apps/:appId/graph`. React Query handles caching, loading states, and refetches when the app changes.
- **Zustand State:** Minimal and structured correctly (`selectedAppId`, `selectedNodeId`, `isMobilePanelOpen`, `activeInspectorTab`).
- **TypeScript & Linting:** Strict mode is enabled and the build currently succeeds.
