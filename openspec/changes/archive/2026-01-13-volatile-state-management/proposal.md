# Proposal: Volatile In-Memory State Management

## Why
The user requested a change to the state management architecture. The simulation should be purely volatile:
1.  **No Disk Persistence**: The server must start from scratch on every restart. Persistence to disk (`server_state.json`) prevents this valid reset behavior and should be removed.
2.  **In-Memory Truth**: The state is preserved in memory on the server and updated based on the virtual clock.
3.  **Client-Driven State**: The client maintains its own state and requests updates (`?since=`) to patch its "last available state".

## What Changes
-   **Backend**:
    -   **Remove Persistence**: Delete `saveState` and `loadState` logic involving `server_state.json`. 
    -   **Volatile Memory**: The server maintains a single `globalGrid` in RAM.
    -   **Async Internal Updates**: The server continues to update this grid asynchronously based on the virtual clock.
    -   **Per-User Sync**: The existing `?since=timestamp` endpoint already supports "each different potential user having a different last update". The server filters the memory buffer for each request.
    -   **Memory Optimization**: To prevent memory bloat, `recentUpdates` buffer size is capped (`MAX_RECENT_UPDATES`). If a user is too far behind (gap > buffer), the server forces a full state reload (or sends the whole grid? We need to decide. Current plan: just send what we have, or if too far, maybe signal reset. For now, strict buffer cap ensures server memory stability).

    -   **Client-side State**:
        -   The client tracks `lastReceivedTimestamp`.
        -   **Background/Tab Switching**: If the user switches tabs, `requestAnimationFrame` or `setTimeout` might throttle. When returning, the next `fetchUpdates(?since=...)` call will naturally request all missed updates.
        -   **Page Navigation**: If the user leaves and returns, the state is lost (standard web behavior). We could use `localStorage` to save the grid state to avoid re-fetching *everything*, but given the volatile nature requested, re-fetching the initial state on reload is safer and simpler. The user mentioned "snapshotting at the user level" - we can interpret this as the client holding the state in memory (canvas).
        -   **Memory Overhead**: The server holds ONE `globalGrid` and a buffer of `recentUpdates`. It does NOT hold a state per user. This ensures low memory overhead regardless of user count.

    -   **Synchronization Guardrails**:
        -   **Drift Detection**: If a client polls with a `since` timestamp that is older than the oldest record in the `recentUpdates` buffer (indicating the client missed updates that have been garbage collected), the server returns a `reset` signal.
        -   **Auto-Recovery**: Upon receiving a `reset` signal, the client automatically re-fetches the full `initial-state` to resynchronize with the server.

## Impact
-   **Affected Specs**: `backend-server`.
-   **Affected Code**: `server.js`, `script.js`.
