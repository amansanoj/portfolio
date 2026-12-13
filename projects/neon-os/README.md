# NeonOS

NeonOS uses an ESP32-WROOM-32 to control a compatible Bluetooth RGB light from Apple Home. An OLED shows the requested light settings and the board’s BOOT button provides local controls.

## From Apple Home to the light

HomeSpan presents power, brightness, hue and saturation to Apple Home over Wi-Fi. The ESP32 turns changes into Bluetooth Low Energy writes for controllers that expose service `FFF0` and writable characteristic `FFF3`. The display shows the requested settings because the firmware doesn’t read back the light’s physical state.

```mermaid
flowchart TB
  accTitle: Apple Home and Bluetooth control
  accDescr: Apple Home sends changes through HomeSpan. The requested state drives Bluetooth writes, the OLED display and saved settings.
  A["Apple Home"] support_home@--> B["HomeSpan"] --> C["Requested light state"] support_ble@--> D["BLE light controller"]
  C support_display@--> E["OLED and saved settings"]
  class B,C core
  class A,D,E supporting
```

The 128 × 64 SSD1306 display shows preset names or numeric RGB values. Light settings are saved to nonvolatile storage after changes settle. A sudden power cut can lose settings that haven’t been saved yet.

## Firmware updates

The firmware implements a signed HTTPS updater. With a signing public key configured, it checks the release manifest, writes the image into the inactive application slot and verifies it before switching slots. The trial boot has health checks and can roll back. The source defaults to network updates disabled until a key is configured.

This verifies updates in firmware. The documented configuration leaves hardware Secure Boot and flash encryption disabled. The [OTA guide](https://github.com/amansanoj/neon-os/blob/main/docs/OTA.md) lists the physical-device checks for recovery, power loss and updates under load.
