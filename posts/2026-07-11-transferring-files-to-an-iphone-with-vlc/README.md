# Transferring Files to an iPhone with VLC

I was using VLC’s Wi-Fi upload page to move audio from my Linux laptop to my iPhone. The transfers seemed quick, so I tried one larger test file on the same network.

```bash
fallocate -l 5G dummy_file.bin
```

I uploaded that file through VLC’s browser interface and saw about **133 Mbps**, or approximately 16.6 MB/s. That was faster than the LocalSend transfers I’d seen between my devices.

## What the transfer measured

This was one upload, using one network and one pair of devices. The command reserves 5 GiB of space. A file made with [fallocate](https://github.com/util-linux/util-linux/blob/master/sys-utils/fallocate.1.adoc) gives me a large upload, but it doesn’t stand in for a batch of smaller files or a mix of real media.

[LocalSend also transfers files on the local network](https://github.com/localsend/protocol). My comparison was with earlier transfers I remembered. I didn’t run both apps with the same file under the same conditions, so I can’t say what accounted for the difference.
