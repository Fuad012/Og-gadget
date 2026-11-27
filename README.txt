OG GADGET - how to run
1. Install Node.js (nodejs.org). Open this folder in a terminal.
2. Run:  ADMIN_PASSWORD=YourStrongPassword node server.js
   (Windows:  set ADMIN_PASSWORD=YourStrongPassword && node server.js)
3. Store:        http://localhost:3000
   Owner panel:  http://localhost:3000/owner   (password only, not linked anywhere on the store)
In the owner panel you can change prices, mark gadgets in or out of stock, add or delete gadgets and upload photos.
Press Save changes and customers see the update straight away.
Deploy on any Node host (Render, Railway, a VPS). Static-only hosting cannot save owner edits.
Prices are sample prices. Update them before going live. WhatsApp number: top of public/app.js (WA) and in public/index.html.
