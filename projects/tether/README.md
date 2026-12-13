# Tether

Tether is a watch-party app with shared playback controls, chat and a queue. A Bun server keeps track of where each room is in its video while participants play the media in their own browsers.

## One playback clock

The server records the last playback position and advances it with elapsed time while the room is playing. The browser sends a heartbeat about every two seconds, and the server compares its reported position with the room clock.

For a non-buffering player, a difference of more than three seconds triggers a speed suggestion. At half a second or less the server suggests returning to normal speed. Between those thresholds it leaves the rate alone. A playback update can also make the browser seek when its position is far enough from the server’s.

**A correction threshold doesn’t measure synchronization.** Actual sync depends on the player and connection.

```mermaid
flowchart TB
  accTitle: Playback synchronization
  accDescr: On each heartbeat the server compares the reported position with the room clock. It can suggest a new playback rate, reset the rate to normal or send no adjustment before the next heartbeat.
  A["Player heartbeat"] --> B["Compare with room clock"] --> C["Drift estimate"]
  C -.-> D["Suggest playback rate"] --> E["Next heartbeat"]
  C -->|No adjustment| E
  class A,B,C,E core
  class D corrective
```

Direct video URLs and HLS use the browser’s video player, so HLS depends on native browser support. YouTube and Vimeo use embeds. Tether can tell them to play, pause or seek, but its embed adapters ignore playback-rate changes.

## Inside a room

Participants can play, pause and seek. Linked rooms can play different sources and pass those commands between them. A disconnected participant’s slot is held for 60 seconds, and an empty room is cleared after a separate grace period that defaults to five minutes.

The host can force players to seek to the room’s position. The dashboard shows reported buffering, drift and a latency estimate based on half of a WebSocket ping’s round-trip time. Chat supports messages and short-lived emoji reactions.
