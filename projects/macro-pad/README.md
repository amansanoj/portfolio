# Macro Pad

Macro Pad gives a Mac four physical buttons for shortcuts and other actions. An ESP32-WROOM-32 reads the mechanical switches and sends their state to a SwiftUI companion over Bluetooth Low Energy.

## From switch to Mac

The firmware waits for each switch signal to settle before reporting a change. A five-byte notification carries the protocol version, message type, key number, press or release state, and sequence number. On connection, a separate set of notifications restores the pressed state in the app. A button held while connecting won’t run its assignment.

```mermaid
flowchart TB
  accTitle: Switch event pipeline
  accDescr: The ESP32 debounces the switch and sends a Bluetooth notification. The Mac receives the press, resolves the profile and runs the assignment.
  A["Switch"] --> B["GPIO debounce"] --> C["BLE notification"] --> D["CoreBluetooth"] --> E["Profile lookup"] --> F["Run assignment"]
  class A,B,C,D,E,F core
```

## Profiles and actions

Each switch has a default assignment. An app-specific profile can keep that assignment, replace it or disable the switch. The companion uses the foreground app’s bundle identifier to select the profile and keeps assignments on the Mac, so changing a button doesn’t require reflashing the ESP32.

![VSCodium profile with a URL assigned to the first switch and the third switch disabled](profiles.png)

Buttons can launch applications, open URLs, send keyboard shortcuts, run Apple Shortcuts or run local shell commands. Sending keyboard shortcuts requires macOS Accessibility permission.

The current companion targets macOS 27. The [installation guide](https://github.com/amansanoj/macro-pad#installation) cover Bluetooth permissions and the unnotarized distribution.
