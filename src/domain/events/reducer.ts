import { MapState } from "../types";
import { MapEvent, EventType } from "./types";

export function getInitialState(): MapState {
  return {
    nodes: {},
    edges: {},
    meta: {
      sequence: 0,
    },
  };
}

export function applyEvent(state: MapState, event: MapEvent): MapState {
  const nextState = {
    ...state,
    nodes: { ...state.nodes },
    edges: { ...state.edges },
    meta: {
      ...state.meta,
      lastEventId: event.id,
      sequence: event.seq > state.meta.sequence ? event.seq : state.meta.sequence,
    },
  };

  switch (event.type) {
    case EventType.MAP_CREATED:
      break;

    case EventType.NODE_CREATED: {
      const { nodeId, text, x, y } = event.payload;
      nextState.nodes[nodeId] = { id: nodeId, label: text, x, y };
      break;
    }

    case EventType.NODE_UPDATED: {
      const { nodeId, patch } = event.payload;
      const node = nextState.nodes[nodeId];
      if (node) {
        nextState.nodes[nodeId] = { ...node, label: patch.text ?? node.label };
      }
      break;
    }

    case EventType.NODE_MOVED: {
      const { nodeId, x, y } = event.payload;
      const node = nextState.nodes[nodeId];
      if (node) {
        nextState.nodes[nodeId] = { ...node, x, y };
      }
      break;
    }

    case EventType.NODE_DELETED: {
      const { nodeId } = event.payload;
      delete nextState.nodes[nodeId];
      // Also delete connected edges
      Object.values(nextState.edges).forEach((edge) => {
        if (edge.sourceId === nodeId || edge.targetId === nodeId) {
          delete nextState.edges[edge.id];
        }
      });
      break;
    }

    case EventType.EDGE_CREATED: {
      const { edgeId, sourceId, targetId, label } = event.payload;
      nextState.edges[edgeId] = { id: edgeId, sourceId, targetId, label };
      break;
    }

    case EventType.EDGE_DELETED: {
      const { edgeId } = event.payload;
      delete nextState.edges[edgeId];
      break;
    }
  }

  return nextState;
}

export function reduce(events: MapEvent[], initialState: MapState = getInitialState()): MapState {
  return events.reduce(applyEvent, initialState);
}
