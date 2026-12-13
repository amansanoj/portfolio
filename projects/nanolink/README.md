# NanoLink

NanoLink is a URL-shortening API built with Bun, Hono and SQLite. It creates compact links and can stop serving them after a deadline or a set number of redirects counted by the server.

## Creating and opening links

`POST /api/shorten` accepts a destination and optional settings for expiry and redirect count. It generates a six-character code when none is supplied. Custom codes can contain letters, numbers and hyphens. The API checks the request with Zod and stores the code and settings in a local SQLite database.

When a request reaches a short link, the server checks its limits before recording the click and returning an HTTP 301 redirect. A request that first finds a link past its expiry or count removes the link and receives HTTP 410. The count covers requests that reach NanoLink. A browser can reuse a cached 301 without contacting it.

The API also provides PNG QR codes and administrative endpoints for listing links and viewing recorded clicks.
