# Duality local demo

Duality is a React + Vite demo for comparing bucket-list dreams and connecting two local demo accounts.

## Run locally

1. Run `npm install` in this folder.
2. Run `npm run dev`.
3. Open the local URL printed by Vite.

Create separate demo accounts in separate tabs of the same browser to test room joining. Local account/profile/dream/room data is saved in browser storage and updates across open tabs on this origin. It does not sync to another browser profile, device, or deployed copy.

## Demo data and privacy

This is not production authentication or a hosted backend. Do not enter real passwords or sensitive personal information. Passwords are locally derived into hashes, but browser storage is controlled by the user and is not a secure identity system. Clearing this site's browser data removes the demo accounts and their data.

To clear all local demo data, use the browser's site data controls for this local origin.
