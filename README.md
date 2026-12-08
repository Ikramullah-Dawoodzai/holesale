# Wholesale Management System

The product architecture and database proposal is in [ARCHITECTURE.md](./ARCHITECTURE.md).

## Frontend preview

```powershell
cd client
npm install
npm run dev
```

The current frontend is a UI preview. Dashboard and product records are preview fixtures. POS cart interactions stay in browser memory, and the second display sync uses `BroadcastChannel`/local storage for same-browser preview only. Checkout, product saves, database persistence, and network Socket.IO sync are not connected yet.

Switch English/Pashto from the top bar. The frontend stores the selection locally for this preview; backend authentication will persist it on the signed-in user's profile.

## Backend foundation

The `server/` folder contains the initial TypeScript API configuration and Mongoose model foundation. Authentication and API services are not connected to the UI yet; work will follow after the frontend is reviewed.
