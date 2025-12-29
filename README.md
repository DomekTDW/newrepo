# Idea Weaver

A mind-mapping tool built with Next.js, Firestore, and Event Sourcing architecture.

## Event Sourcing Architecture

The application uses Event Sourcing to manage the state of the mind map. Instead of storing the current state of the map (nodes and edges), we store a sequence of events that describe changes to the map.

- **Events**: Immutable facts about what happened (e.g., `NODE_CREATED`, `NODE_MOVED`).
- **Reducer**: A pure function that takes the current state and an event, and produces a new state.
- **Derived State**: The current look of the map is calculated by reducing the event log.
- **Snapshots**: To optimize loading, we periodically save a snapshot of the derived state. When loading a map, we fetch the latest snapshot and replay only the subsequent events.

## Undo/Redo

Undo/Redo is implemented using a local pointer and compensating events.
- **Local History**: The user session maintains a list of loaded events.
- **Pointer**: We track an `appliedCount` to show the state at a specific point in history.
- **Compensation**: If the user performs an action after undoing (diverging from the timeline), the application automatically generates "inverse" events for the future actions that are being effectively overwritten, appends them to the log, and then appends the new action. This preserves the full history in the append-only log while allowing the user to change the past.

## Project Structure

- `src/domain/events`: Event definitions and reducer logic.
- `src/lib/firebase`: Firestore client and repository.
- `src/hooks/use-mind-map.ts`: Core logic for state management and undo/redo.
- `src/app/api/assistant`: API endpoints for AI features (Stubs).
