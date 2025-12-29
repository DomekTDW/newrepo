import { db } from "./client";
import { collection, doc, getDocs, query, orderBy, where, addDoc, limit, writeBatch, setDoc } from "firebase/firestore";
import { MapEvent } from "@/domain/events/types";
import { MapState } from "@/domain/types";
import { reduce, getInitialState } from "@/domain/events/reducer";

export async function saveEvent(mapId: string, event: MapEvent) {
    const eventsRef = collection(db, "maps", mapId, "events");
    await setDoc(doc(eventsRef, event.id), event);
}

export async function saveEvents(mapId: string, events: MapEvent[]) {
    const batch = writeBatch(db);
    events.forEach(event => {
        const ref = doc(db, "maps", mapId, "events", event.id);
        batch.set(ref, event);
    });
    await batch.commit();
}

export async function loadMap(mapId: string): Promise<{ state: MapState, events: MapEvent[] }> {
    const snapshotsRef = collection(db, "maps", mapId, "snapshots");
    const qSnapshot = query(snapshotsRef, orderBy("meta.sequence", "desc"), limit(1));
    const snapshotSnap = await getDocs(qSnapshot);
    
    let state = getInitialState();
    let lastSeq = 0;

    if (!snapshotSnap.empty) {
        state = snapshotSnap.docs[0].data() as MapState;
        lastSeq = state.meta.sequence;
    }

    const eventsRef = collection(db, "maps", mapId, "events");
    const qEvents = query(eventsRef, where("seq", ">", lastSeq), orderBy("seq", "asc"));
    const eventsSnap = await getDocs(qEvents);
    
    const events: MapEvent[] = [];
    eventsSnap.forEach(doc => {
        events.push(doc.data() as MapEvent);
    });

    const finalState = reduce(events, state);

    return { state: finalState, events };
}

export async function createSnapshot(mapId: string, state: MapState) {
    const snapshotsRef = collection(db, "maps", mapId, "snapshots");
    await addDoc(snapshotsRef, state);
}
