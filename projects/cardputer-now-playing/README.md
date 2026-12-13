# Cardputer Now Playing

Cardputer Now Playing puts track information, album art and playback controls on the M5Stack Cardputer-Adv. A Python companion on macOS reads the active player and sends updates to the device.

![Now Playing screen with album art, track details, progress and keyboard shortcuts](demo.gif)

## Connecting to the Mac

The current companion reads Apple Music and Spotify using macOS scripting. The physical Cardputer can connect over Bluetooth Low Energy using Bleak on the Mac. The firmware also has a Wi-Fi mode, and the companion serves a local web dashboard and a WebSocket connection used by the Wokwi simulator.

```mermaid
flowchart TB
  accTitle: Playback information and controls
  accDescr: The Mac companion reads metadata and sends commands to Apple Music or Spotify. Metadata and art go to the Cardputer, and its keyboard commands come back over Bluetooth or Wi-Fi.
  A["Apple Music or Spotify"] support_music@<--> B["macOS Python companion"] <--> C["BLE or Wi-Fi"] <--> D["Cardputer-Adv"]
  class B,C,D core
  class A supporting
```

## What the device handles

The companion converts artwork to 72 × 72 pixels in RGB565. The firmware can cache it on microSD, or use LittleFS when there’s no card. The display reserves two lines for the title and fixed positions for the artist and album.

Space toggles playback. Up and Down switch tracks, and Left and Right seek by ten seconds. The keyboard sends those commands back to the Mac. Audio playback stays on the Mac.
