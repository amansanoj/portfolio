# Recovering My iPhone After a Beta Update

I installed the iOS 27 public beta on my main phone. When I tried AirPlay, the screen went black with a loading spinner. The restarts I tried didn’t get the phone back to normal.

## Trying to recover from Linux

My workstation was running Linux. I tried to restore an iOS 26.5.2 firmware image with open-source tools and the restore kept failing. I didn’t establish what caused the failures. The [idevicerestore project](https://github.com/libimobiledevice/idevicerestore) documents the firmware restore process that its tool supports.

## The Windows restore worked

I booted a separate Windows SSD and installed Apple Devices. It recognized that the phone needed a restore. I accepted the factory reset, and the app installed a stable version of iOS. For a current restore, the available versions depend on the device and what Apple is signing at the time.

I went back to Linux and restored the **local backup** I had made before installing the beta. The Windows restore got the phone running again. The backup was what brought my data back.
