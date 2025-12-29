'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { GripVertical, Trash2, Link2 } from 'lucide-react';
import type { MindMapNode } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

interface NodeComponentProps {
  node: MindMapNode;
  isSelected: boolean;
  isConnecting: boolean;
  onDrag: (id: string, x: number, y: number) => void;
  onLabelChange: (id: string, label: string) => void;
  onClick: (e: React.MouseEvent) => void;
  onDelete: () => void;
  onConnect: (e: React.MouseEvent) => void;
}

export const NodeComponent: React.FC<NodeComponentProps> = ({
  node,
  isSelected,
  isConnecting,
  onDrag,
  onLabelChange,
  onClick,
  onDelete,
  onConnect,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    const zoom = parseFloat(document.querySelector('.relative.flex-1')?.getAttribute('data-zoom') || '1');
    dragStartRef.current = {
      x: e.clientX / zoom - node.x,
      y: e.clientY / zoom - node.y,
    };
    document.body.style.cursor = 'grabbing';
  }, [node.x, node.y]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    const touch = e.touches[0];
    const zoom = parseFloat(document.querySelector('.relative.flex-1')?.getAttribute('data-zoom') || '1');
    dragStartRef.current = {
      x: touch.clientX / zoom - node.x,
      y: touch.clientY / zoom - node.y,
    };
    document.body.style.overflow = 'hidden'; 
  }, [node.x, node.y]);

  const handleDrag = useCallback((e: MouseEvent) => {
    const zoom = parseFloat(document.querySelector('.relative.flex-1')?.getAttribute('data-zoom') || '1');
    const newX = e.clientX / zoom - dragStartRef.current.x;
    const newY = e.clientY / zoom - dragStartRef.current.y;
    onDrag(node.id, newX, newY);
  }, [node.id, onDrag]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
      e.preventDefault(); 
      const touch = e.touches[0];
      const zoom = parseFloat(document.querySelector('.relative.flex-1')?.getAttribute('data-zoom') || '1');
      const newX = touch.clientX / zoom - dragStartRef.current.x;
      const newY = touch.clientY / zoom - dragStartRef.current.y;
      onDrag(node.id, newX, newY);
  }, [node.id, onDrag]);
  
  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    document.body.style.cursor = 'default';
    document.body.style.overflow = '';
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDrag);
      window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleDragEnd);
    } else {
      window.removeEventListener('mousemove', handleDrag);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleDrag);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleDragEnd);
    };
  }, [isDragging, handleDrag, handleDragEnd, handleTouchMove]);


  return (
    <div
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        transform: 'translate(-50%, -50%)',
      }}
      className={cn(
        'w-48 rounded-lg shadow-md transition-all duration-200',
        isSelected && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
        isConnecting && 'ring-2 ring-accent ring-offset-2 ring-offset-background',
      )}
      onClick={onClick}
    >
      <Card className="relative group/node overflow-visible">
        <div
          onMouseDown={handleDragStart}
          onTouchStart={handleTouchStart}
          className="absolute -left-5 top-1/2 -translate-y-1/2 h-full flex items-center justify-center cursor-grab touch-none"
        >
          <GripVertical className="h-5 w-5 text-muted-foreground opacity-30 hover:opacity-100 transition-opacity" />
        </div>
        <CardContent className="p-0">
          <Textarea
            value={node.label}
            onChange={(e) => onLabelChange(node.id, e.target.value)}
            className="w-full h-full bg-card border-none focus-visible:ring-0 resize-none p-3 text-sm"
            placeholder="Write here..."
            onClick={(e) => e.stopPropagation()}
          />
        </CardContent>
        <div className="absolute top-1 -right-10 flex flex-col gap-1 opacity-0 group-hover/node:opacity-100 transition-opacity duration-200">
           <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onConnect}>
                        <Link2 className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="right"><p>Connect</p></TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={onDelete}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="right"><p>Delete</p></TooltipContent>
            </Tooltip>
        </div>
      </Card>
    </div>
  );
};
