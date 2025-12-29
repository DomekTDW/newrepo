export interface MindMapNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface MindMapEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
}

export interface MapState {
  nodes: Record<string, MindMapNode>;
  edges: Record<string, MindMapEdge>;
  meta: {
    lastEventId?: string;
    sequence: number;
  };
}
