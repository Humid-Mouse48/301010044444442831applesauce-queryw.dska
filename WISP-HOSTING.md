# GeekedOS same-origin Wisp
The website and Wisp WebSocket server run together in the included Node application.

## Deploy
Build and run the Dockerfile on a host that supports persistent Node processes and WebSocket upgrades. Set PUBLIC_ORIGIN to the exact public HTTPS origin (for example https://geeked.pntr.dev), and PORT to the port supplied by the host (default 3000). Enable HTTPS and WebSocket forwarding for /wisp/. Point your domain at that deployment.

Alternatively, install Node 22, run npm install, then PUBLIC_ORIGIN=https://your-domain.example npm start behind an HTTPS reverse proxy that forwards WebSocket upgrades. Do not run this as a static-only site.

Open /reading.html on that origin. The browser tests /wisp/ first and uses public fallbacks if unavailable. Single-file CDN copies still require a separately hosted backend; they cannot run a server inside the browser. Their origin must be explicitly permitted in server.mjs if you want to support them.

The existing setup-oracle.sh is an alternative deployment for an Oracle Ubuntu VM. Do not expose a public unrestricted proxy without abuse prevention, access control and appropriate network restrictions. The Wisp origin check is not authentication.
