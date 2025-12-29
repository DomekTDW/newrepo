'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Plus, MessageSquare, Undo, Redo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/header';
import { AssistantPanel } from '@/components/assistant/assistant-panel';
import { NodeComponent } from './node-component';
import { ConnectionComponent } from './connection-component';
import type { MindMapNode, MindMapConnection, MindMapData } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface EditorCanvasProps {
    nodes: MindMapNode[];
    connections: MindMapConnection[];
    onNodeCreate: (x: number, y: number) => void;
    onNodeUpdate: (id: string, text: string) => void;
    onNodeMove: (id: string, x: number, y: number) => void;
    onNodeDelete: (id: string) => void;
    onEdgeCreate: (sourceId: string, targetId: string) => void;
    onEdgeDelete: (id: string) => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

export default function EditorCanvas({
    nodes,
    connections,
    onNodeCreate,
    onNodeUpdate,
    onNodeMove,
    onNodeDelete,
    onEdgeCreate,
    onEdgeDelete,
    onUndo,
    onRedo,
    canUndo,
    canRedo
}: EditorCanvasProps) {
  const [isAssistantOpen, setAssistantOpen] = useState(false);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const handleAddNode = () => {
    const editorBounds = editorRef.current?.getBoundingClientRect();
    const x = ( (editorBounds?.width ?? 800) / 2 - view.x) / view.zoom;
    const y = ( (editorBounds?.height ?? 600) / 2 - view.y) / view.zoom;
    onNodeCreate(x, y);
    toast({ title: "Node Added", description: "A new idea is born!" });
  };

  const handleNodeClick = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);

    if (connecting && connecting !== nodeId) {
      onEdgeCreate(connecting, nodeId);
      setConnecting(null);
    }
  };

  const handleStartConnection = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConnecting(nodeId);
    toast({ title: "Creating Connection", description: "Click on another node to connect." });
  }

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setIsDraggingCanvas(true);
    editorRef.current?.style.setProperty('cursor', 'grabbing');
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDraggingCanvas) {
      setView(v => ({ ...v, x: v.x + e.movementX, y: v.y + e.movementY }));
    }
  };
  
  const handleCanvasMouseUp = () => {
    setIsDraggingCanvas(false);
    editorRef.current?.style.setProperty('cursor', 'grab');
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!editorRef.current) return;
    const rect = editorRef.current.getBoundingClientRect();
    const { deltaY } = e;
    const zoomFactor = 0.05;
    const newZoom = view.zoom * (1 - deltaY * zoomFactor);
    const zoom = Math.max(0.2, Math.min(newZoom, 2));

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newX = mouseX - (mouseX - view.x) * (zoom / view.zoom);
    const newY = mouseY - (mouseY - view.y) * (zoom / view.zoom);
    
    setView({ x: newX, y: newY, zoom });
  };

  const handleMapGenerated = useCallback((newMapData: MindMapData) => {
      console.log("Map generated from assistant", newMapData);
      setAssistantOpen(false);
  }, []);

  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
              setConnecting(null);
              setSelectedNodeId(null);
          }
          if (e.key === 'Delete' || e.key === 'Backspace') {
              if (selectedNodeId) {
                  onNodeDelete(selectedNodeId);
              }
          }
          if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
              if (e.shiftKey) {
                  onRedo();
              } else {
                  onUndo();
              }
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, onNodeDelete, onUndo, onRedo]);


  return (
    <TooltipProvider>
      <div className="w-screen h-screen bg-background overflow-hidden flex flex-col">
        <Header />
        <div 
          ref={editorRef}
          className="relative flex-1 w-full h-full cursor-grab"
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          onWheel={handleWheel}
          onClick={() => { setSelectedNodeId(null); setConnecting(null); }}
          data-zoom={view.zoom}
        >
          <div className="absolute top-0 left-0" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, transformOrigin: '0 0' }}>
            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ width: '100vw', height: '100vh', overflow: 'visible' }}>
              <defs>
                  <marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5">
                    <circle cx="5" cy="5" r="5" fill="hsl(var(--primary))" />
                  </marker>
              </defs>
              {connections.map(conn => (
                <ConnectionComponent key={conn.id} connection={conn} nodes={nodes} />
              ))}
            </svg>
            {nodes.map(node => (
              <NodeComponent
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                isConnecting={connecting === node.id}
                onDrag={(id, x, y) => onNodeMove(id, x, y)}
                onLabelChange={(id, label) => onNodeUpdate(id, label)}
                onClick={(e) => handleNodeClick(node.id, e)}
                onDelete={() => onNodeDelete(node.id)}
                onConnect={(e) => handleStartConnection(node.id, e)}
              />
            ))}
          </div>
        </div>

        <div className="fixed top-20 left-4 z-10 flex flex-col gap-2">
            <Tooltip>
              <TooltipTrigger asChild><Button variant="secondary" size="icon" onClick={handleAddNode} className="shadow-md"><Plus /></Button></TooltipTrigger>
              <TooltipContent side="right"><p>Add Node</p></TooltipContent>
            </Tooltip>
            <div className="flex gap-2 mt-4">
                <Button variant="outline" size="icon" onClick={onUndo} disabled={!canUndo}><Undo className="w-4 h-4" /></Button>
                <Button variant="outline" size="icon" onClick={onRedo} disabled={!canRedo}><Redo className="w-4 h-4" /></Button>
            </div>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className="fixed bottom-6 right-6 z-20 rounded-full w-14 h-14 shadow-lg"
              onClick={() => setAssistantOpen(true)}
            >
              <MessageSquare />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="mb-2"><p>Open AI Assistant</p></TooltipContent>
        </Tooltip>

        <AssistantPanel
          isOpen={isAssistantOpen}
          onOpenChange={setAssistantOpen}
          currentMapData={{ nodes, connections }}
          onMapGenerated={handleMapGenerated}
        />
      </div>
    </TooltipProvider>
  );
}
