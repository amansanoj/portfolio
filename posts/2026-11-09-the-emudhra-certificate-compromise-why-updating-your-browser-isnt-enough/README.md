# The eMudhra Certificate Compromise: Why Updating Your Browser Isn’t Enough

I use Cloudflare Tunnel for self-hosted services. When Cloudflare reported the eMudhra certificate compromise, I wanted to know which updates applied to the connector running on my server.

## What went wrong

Cloudflare says it learned on October 19, 2026 that the private keys for eight eMudhra intermediate certificates could be recovered. Someone with an intermediate CA’s private key can sign certificates that chain to it, subject to the limits a client enforces. A connection can accept a forged certificate if its verifier still accepts that chain and the connection is redirected to a server presenting it.

Revocation is information a certificate verifier has to act on. A browser can receive a vendor’s revocation update quickly. A separate program on the same machine might use the operating system’s trust data, the configuration of its runtime or a bundle that ships with the program. Updating one verifier doesn’t tell you what the others will accept.

Cloudflare published its advisory on October 20 and reported no evidence of interception of its connections in its October 30 follow-up. That finding covers Cloudflare’s observations.

## Updating the connector

Cloudflare’s advisory identified `cloudflared` 2026.10.2 as the update for the October incident. Its email specified 2026.10.3 or later for macOS installations outside Homebrew. Those were the incident’s minimum versions. For a current installation, follow the vendor’s update instructions for the way it was installed.

```bash
cloudflared --version
```

That command tells me which version the shell runs. A service may use a different binary, so I also need to check the version of the running connector after an update.

### Docker Compose

When the connector runs in a container, updating a package on the host leaves the container image in place. Cloudflare’s guidance is to update the image and redeploy the connector. With Compose, that means checking the configured tag or digest and recreating the service from the updated image.

Cloudflare’s [Sandbox SDK advisory](https://developers.cloudflare.com/changelog/post/2026-10-22-emudhra-certificates/) covers a separate case. Its 0.12.14 images updated trust handling for applications making outbound requests from the sandbox.

## Testing certificate rejection

**Test the verifier your app uses.** The [incident’s verification page](https://emudhra.we-have-a-problem.com/) describes checks for browsers and other clients. A failed HTTP request by itself doesn’t show that certificate validation rejected anything.

## Sources

- [Cloudflare’s October 20 incident advisory](https://blog.cloudflare.com/emudhra-certificate-compromise/)
- [Cloudflare’s October 30 follow-up on patching and observed traffic](https://blog.cloudflare.com/emudhra-patching)
