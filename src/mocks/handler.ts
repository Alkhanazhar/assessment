import { http, HttpResponse } from 'msw';
import type { App, AppGraph } from '../types/app';

const apps: App[] = [
  { id: 'app-1', name: 'Payment Service', description: 'Handles all payments' },
  { id: 'app-2', name: 'Auth Service', description: 'Authentication flows' },
  { id: 'app-3', name: 'Notification Service', description: 'Email & SMS alerts' },
];

const graphs: Record<string, AppGraph> = {
  'app-1': {
    nodes: [
      {
        id: 'n1',
        type: 'service',
        position: { x: 100, y: 150 },
        data: { label: 'API Gateway', status: 'Healthy', sliderValue: 80 },
      },
      {
        id: 'n2',
        type: 'service',
        position: { x: 350, y: 80 },
        data: { label: 'Payment Processor', status: 'Degraded', sliderValue: 45 },
      },
      {
        id: 'n3',
        type: 'service',
        position: { x: 350, y: 250 },
        data: { label: 'Database', status: 'Healthy', sliderValue: 60 },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e1-3', source: 'n1', target: 'n3' },
    ],
  },
  'app-2': {
    nodes: [
      {
        id: 'n1',
        type: 'service',
        position: { x: 100, y: 150 },
        data: { label: 'Auth API', status: 'Healthy', sliderValue: 90 },
      },
      {
        id: 'n2',
        type: 'service',
        position: { x: 350, y: 80 },
        data: { label: 'Token Service', status: 'Down', sliderValue: 0 },
      },
      {
        id: 'n3',
        type: 'service',
        position: { x: 350, y: 250 },
        data: { label: 'User Store', status: 'Healthy', sliderValue: 70 },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e1-3', source: 'n1', target: 'n3' },
    ],
  },
  'app-3': {
    nodes: [
      {
        id: 'n1',
        type: 'service',
        position: { x: 100, y: 150 },
        data: { label: 'Notification API', status: 'Healthy', sliderValue: 75 },
      },
      {
        id: 'n2',
        type: 'service',
        position: { x: 350, y: 80 },
        data: { label: 'Email Worker', status: 'Healthy', sliderValue: 65 },
      },
      {
        id: 'n3',
        type: 'service',
        position: { x: 350, y: 250 },
        data: { label: 'SMS Worker', status: 'Degraded', sliderValue: 30 },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e1-3', source: 'n1', target: 'n3' },
    ],
  },
};

export const handlers = [
  // GET /api/apps
  http.get('/api/apps', async () => {
    await delay(600);
    return HttpResponse.json(apps);
  }),

  // GET /api/apps/:appId/graph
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

// Helper
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}