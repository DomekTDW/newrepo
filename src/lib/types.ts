export interface MindMapNode {
  id: string;
  label: string;
  position: { x: number; y: number };
}

export interface MindMapConnection {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface MindMapData {
    nodes: MindMapNode[];
    connections: MindMapConnection[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}
