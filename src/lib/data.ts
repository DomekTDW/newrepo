import type { MindMapNode, MindMapConnection } from './types';

export const initialNodes: MindMapNode[] = [
  { id: '1', position: { x: 300, y: 300 }, label: 'Welcome to Idea Weaver!' },
  { id: '2', position: { x: 550, y: 250 }, label: 'Click me to edit text' },
  { id: '3', position: { x: 550, y: 350 }, label: 'Use the AI Assistant to generate ideas' },
  { id: '4', position: { x: 300, y: 450 }, label: 'Drag nodes by the handle on the left' },
];

export const initialConnections: MindMapConnection[] = [
  { id: 'c1', sourceId: '1', targetId: '2' },
  { id: 'c2', sourceId: '1', targetId: '3' },
  { id: 'c3', sourceId: '1', targetId: '4' },
];
