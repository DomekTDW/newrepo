'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Plus, Trash2, MessageSquare, MousePointer2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/header';
import { AssistantPanel } from '@/components/assistant/assistant-panel';
import { NodeComponent } from './node-component';
import { ConnectionComponent } from './connection-component';
import { initialNodes, initialConnections } from '@/lib/data';
import type { MindMapNode, MindMapConnection, MindMapData } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function MindMapEditor() {
  const [nodes, setNodes] = useState<MindMapNode[]>(initialNodes);
  const [connections, setConnections] = useState<MindMapConnection[]>(initialConnections);
  const [isAssistantOpen, setAssistantOpen] = useState(false);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const updateNodePosition = useCallback((id: string, newPosition: { x: number; y: number }) => {
    setNodes(currentNodes =>
      currentNodes.map(node => (node.id === id ? { ...node, position: newPosition } : node))
    );
  }, []);

  const updateNodeLabel = useCallback((id: string, newLabel: string) => {
    setNodes(currentNodes =>
      currentNodes.map(node => (node.id === id ? { ...node, label: newLabel } : node))
    );
  }, []);

  const addNode = () => {
    const editorBounds = editorRef.current?.getBoundingClientRect();
    const newId = `node_${Date.now()}`;
    const newNode: MindMapNode = {
      id: newId,
      label: 'New Idea',
      position: {
        x: ( (editorBounds?.width ?? 800) / 2 - view.x) / view.zoom,
        y: ( (editorBounds?.height ?? 600) / 2 - view.y) / view.zoom,
      },
    };
    setNodes(current => [...current, newNode]);
    toast({ title: "Node Added", description: "A new idea is born!" });
  };

  const deleteNode = useCallback((id: string) => {
    setNodes(current => current.filter(node => node.id !== id));
    setConnections(current => current.filter(c => c.sourceId !== id && c.targetId !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
    if (connecting === id) setConnecting(null);
  }, [selectedNodeId, connecting]);
  
  const handleNodeClick = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);

    if (connecting && connecting !== nodeId) {
      const connectionExists = connections.some(
        c => (c.sourceId === connecting && c.targetId === nodeId) || (c.sourceId === nodeId && c.targetId === connecting)
      );
      if (!connectionExists) {
        const newConnection: MindMapConnection = {
          id: `conn_${Date.now()}`,
          sourceId: connecting,
          targetId: nodeId,
        };
        setConnections(current => [...current, newConnection]);
      }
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
    if (newMapData.nodes && newMapData.connections) {
      setNodes(newMapData.nodes);
      setConnections(newMapData.connections);
      setView({ x: 0, y: 0, zoom: 1 });
    } else {
      toast({ variant: 'destructive', title: 'Invalid Map Data', description: 'The AI returned an invalid map format.' });
    }
    setAssistantOpen(false);
  }, [toast]);

  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
              setConnecting(null);
              setSelectedNodeId(null);
          }
          if (e.key === 'Delete' || e.key === 'Backspace') {
              if (selectedNodeId) {
                  deleteNode(selectedNodeId);
              }
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, deleteNode]);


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
                onDrag={updateNodePosition}
                onLabelChange={updateNodeLabel}
                onClick={(e) => handleNodeClick(node.id, e)}
                onDelete={() => deleteNode(node.id)}
                onConnect={(e) => handleStartConnection(node.id, e)}
              />
            ))}
          </div>
        </div>

        <div className="fixed top-20 left-4 z-10 flex flex-col gap-2">
            <Tooltip>
              <TooltipTrigger asChild><Button variant="secondary" size="icon" onClick={addNode} className="shadow-md"><Plus /></Button></TooltipTrigger>
              <TooltipContent side="right"><p>Add Node</p></TooltipContent>
            </Tooltip>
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
