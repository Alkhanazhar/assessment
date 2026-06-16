import { useEffect } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  
} from "@xyflow/react";


import "@xyflow/react/dist/style.css";
import { useAppStore } from "../../store/appStore";
import { useGraph } from "../../hooks/usegraph";


const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export default function GraphCanvas() {
  const selectedAppId = useAppStore(
    (state) => state.selectedAppId
  );

  const setSelectedNodeId = useAppStore(
    (state) => state.setSelectedNode
  );

  const { data, isLoading, isError } =
    useGraph(selectedAppId ?? "");

  const [
    nodes,
    setNodes,
    onNodesChange,
  ] = useNodesState(initialNodes);

  const [
    edges,
    setEdges,
    onEdgesChange,
  ] = useEdgesState(initialEdges);

  useEffect(() => {
    if (!data) return;

    setNodes(data.nodes);
    setEdges(data.edges);
  }, [data, setNodes, setEdges]);

  if (!selectedAppId) {
    return (
      <div className="h-full flex-1 flex items-center justify-center text-zinc-500">
        Select an application to view its graph
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full flex-1 flex items-center justify-center text-zinc-400">
        Loading Graph...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="h-full flex-1 flex items-center justify-center text-red-500">
        Failed to load graph
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        deleteKeyCode={[
          "Backspace",
          "Delete",
        ]}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => {
          setSelectedNodeId(node.id);
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20} bgColor="#444"
          size={1}
        />

        <Controls />

        <MiniMap />
      </ReactFlow>
    </div>
  );
}