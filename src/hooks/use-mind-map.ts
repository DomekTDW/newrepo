import { useState, useEffect, useMemo, useCallback } from 'react';
import { MapState } from '@/domain/types';
import { MapEvent, EventType } from '@/domain/events/types';
import { reduce, getInitialState } from '@/domain/events/reducer';
import { loadMap, saveEvents, createSnapshot } from '@/lib/firebase/map-repository';
import { ToolAction } from '@/app/api/assistant/types';

export function useMindMap(mapId: string) {
    const [events, setEvents] = useState<MapEvent[]>([]);
    const [initialState, setInitialState] = useState<MapState>(getInitialState());
    const [appliedCount, setAppliedCount] = useState(0); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        loadMap(mapId).then(({ state, events: loadedEvents }) => {
            if (mounted) {
                setInitialState(state);
                setEvents(loadedEvents);
                setAppliedCount(loadedEvents.length);
                setLoading(false);
            }
        });
        return () => { mounted = false; };
    }, [mapId]);

    const currentState = useMemo(() => {
        const eventsToApply = events.slice(0, appliedCount);
        return reduce(eventsToApply, initialState);
    }, [events, appliedCount, initialState]);

    const canUndo = appliedCount > 0;
    const canRedo = appliedCount < events.length;

    function getInverseEvent(event: MapEvent, stateBefore: MapState): Partial<MapEvent> | null {
        switch (event.type) {
            case EventType.NODE_CREATED:
                return { type: EventType.NODE_DELETED, payload: { nodeId: event.payload.nodeId } };
            case EventType.NODE_DELETED:
                const node = stateBefore.nodes[event.payload.nodeId];
                if (!node) return null; 
                return { type: EventType.NODE_CREATED, payload: { nodeId: node.id, text: node.label, x: node.x, y: node.y } };
            case EventType.NODE_MOVED:
                const nodeM = stateBefore.nodes[event.payload.nodeId];
                if (!nodeM) return null;
                return { type: EventType.NODE_MOVED, payload: { nodeId: nodeM.id, x: nodeM.x, y: nodeM.y } };
            case EventType.NODE_UPDATED:
                const nodeU = stateBefore.nodes[event.payload.nodeId];
                if (!nodeU) return null;
                return { type: EventType.NODE_UPDATED, payload: { nodeId: nodeU.id, patch: { text: nodeU.label } } };
            case EventType.EDGE_CREATED:
                return { type: EventType.EDGE_DELETED, payload: { edgeId: event.payload.edgeId } };
            case EventType.EDGE_DELETED:
                const edge = stateBefore.edges[event.payload.edgeId];
                if (!edge) return null;
                return { type: EventType.EDGE_CREATED, payload: { edgeId: edge.id, sourceId: edge.sourceId, targetId: edge.targetId, label: edge.label } };
        }
        return null;
    }

    const dispatch = useCallback(async (action: ToolAction) => {
        const newEventsToAppend: MapEvent[] = [];
        
        if (appliedCount < events.length) {
            const eventsToRevert = events.slice(appliedCount);
            let tempState = currentState;
            const states: MapState[] = [tempState];
            for (const ev of eventsToRevert) {
                tempState = reduce([ev], tempState);
                states.push(tempState);
            }
            
            for (let i = eventsToRevert.length - 1; i >= 0; i--) {
                const ev = eventsToRevert[i];
                const stateBefore = states[i];
                const inverse = getInverseEvent(ev, stateBefore);
                if (inverse) {
                   newEventsToAppend.push({
                       ...inverse,
                       id: crypto.randomUUID(),
                       mapId,
                       userId: 'system',
                       timestamp: Date.now(),
                       seq: 0, 
                   } as MapEvent);
                }
            }
        }
        
        const userEvent: MapEvent = {
            id: crypto.randomUUID(),
            mapId,
            userId: 'current-user',
            timestamp: Date.now(),
            seq: 0, 
            type: action.type,
            payload: action.payload,
        } as MapEvent;
        
        newEventsToAppend.push(userEvent);
        
        const lastSeq = events.length > 0 ? events[events.length - 1].seq : initialState.meta.sequence;
        newEventsToAppend.forEach((ev, idx) => {
            ev.seq = lastSeq + idx + 1;
        });
        
        const allNewEvents = [...events, ...newEventsToAppend];
        setEvents(allNewEvents);
        setAppliedCount(allNewEvents.length);
        
        await saveEvents(mapId, newEventsToAppend);

        const latestEvent = newEventsToAppend[newEventsToAppend.length - 1];
        if (latestEvent.seq % 50 === 0) {
            const newState = reduce(newEventsToAppend, currentState);
            createSnapshot(mapId, newState).catch(e => console.error("Failed to create snapshot", e));
        }

    }, [events, appliedCount, currentState, mapId, initialState]);

    const performUndo = useCallback(() => {
        if (appliedCount > 0) setAppliedCount(c => c - 1);
    }, [appliedCount]);

    const performRedo = useCallback(() => {
        if (appliedCount < events.length) setAppliedCount(c => c + 1);
    }, [appliedCount, events.length]);

    return {
        state: currentState,
        dispatch,
        undo: performUndo,
        redo: performRedo,
        canUndo,
        canRedo,
        loading
    };
}
