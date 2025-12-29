'use client';

import React from 'react';
import type { MindMapConnection, MindMapNode } from '@/lib/types';

interface ConnectionComponentProps {
  connection: MindMapConnection;
  nodes: MindMapNode[];
}

export const ConnectionComponent: React.FC<ConnectionComponentProps> = ({ connection, nodes }) => {
  const sourceNode = nodes.find(n => n.id === connection.sourceId);
  const targetNode = nodes.find(n => n.id === connection.targetId);

  if (!sourceNode || !targetNode) {
    return null;
  }

  const { x: x1, y: y1 } = sourceNode.position;
  const { x: x2, y: y2 } = targetNode.position;

  const dx = x2 - x1;
  const dy = y2 - y1;

  const pathData = `M${x1},${y1} C${x1 + dx / 2},${y1} ${x2 - dx / 2},${y2} ${x2},${y2}`;

  return (
    <path
      d={pathData}
      stroke="hsl(var(--primary))"
      strokeWidth="2"
      fill="none"
      markerEnd="url(#dot)"
      className="transition-all"
    />
  );
};
