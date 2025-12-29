'use client';

import React from 'react';
import { useMindMap } from '@/hooks/use-mind-map';
import EditorCanvas from './editor-canvas';
import { EventType } from '@/domain/events/types';
import { Loader2 } from 'lucide-react';

interface MindMapEditorProps {
    mapId: string;
}

export default function MindMapEditor({ mapId }: MindMapEditorProps) {
    const { state, dispatch, undo, redo, canUndo, canRedo, loading } = useMindMap(mapId);

    if (loading) {
        return <div className="w-full h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    const nodes = Object.values(state.nodes);
    const connections = Object.values(state.edges);

    return (
        <EditorCanvas
            nodes={nodes}
            connections={connections}
            onNodeCreate={(x, y) => {
                dispatch({
                    type: EventType.NODE_CREATED,
                    payload: { nodeId: crypto.randomUUID(), text: 'New Node', x, y }
                });
            }}
            onNodeUpdate={(id, text) => {
                dispatch({
                    type: EventType.NODE_UPDATED,
                    payload: { nodeId: id, patch: { text } }
                });
            }}
            onNodeMove={(id, x, y) => {
                dispatch({
                    type: EventType.NODE_MOVED,
                    payload: { nodeId: id, x, y }
                });
            }}
            onNodeDelete={(id) => {
                dispatch({
                    type: EventType.NODE_DELETED,
                    payload: { nodeId: id }
                });
            }}
            onEdgeCreate={(sourceId, targetId) => {
                dispatch({
                    type: EventType.EDGE_CREATED,
                    payload: { edgeId: crypto.randomUUID(), sourceId, targetId }
                });
            }}
            onEdgeDelete={(id) => {
                dispatch({
                    type: EventType.EDGE_DELETED,
                    payload: { edgeId: id }
                });
            }}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
        />
    );
}
