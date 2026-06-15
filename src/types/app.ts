import type { Node, Edge } from '@xyflow/react';

export type NodeStatus = 'Healthy' | 'Degraded' | 'Down';

export interface ServiceNodeData extends Record<string, unknown> {
  label: string;
  status: NodeStatus;
  description?: string;
  sliderValue: number;
}

export type ServiceNode = Node<ServiceNodeData, 'service'>;

export interface App {
  id: string;
  name: string;
  description?: string;
}

export interface AppGraph {
  nodes: ServiceNode[];
  edges: Edge[];
}