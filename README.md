# Wardrobe — starter app

This is a mobile-first React/Vite web app. It includes:
- Home, Closet, My Outfits, Try it on, Profile
- Add/edit/delete clothing items with photos
- Category and season filters, search, favorites
- Manual outfit builder and saved outfits
- Three rule-based outfit suggestions using closet items only
- Local browser storage

## Run it on a computer
1. Install Node.js (LTS) from https://nodejs.org/
2. Unzip this project.
3. Open a terminal in the `wardrobe-app` folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite (usually http://localhost:5173).

## Publish it
A simple route is to upload the project to GitHub and import it into a hosting service such as Netlify or Vercel. Build command: `npm run build`; output folder: `dist`.

## Important limitations of this first version
- Data and uploaded photos are saved in this browser on this device using localStorage. Clearing browser data can remove them. This is not cloud sync.
- The outfit generator is rule-based, not a connected AI stylist. It creates suggestions only from items in the closet, but its styling logic is basic.
- "AI Enhanced" photo cleanup / background removal is not connected yet.
- Try it on is a placeholder preview, not realistic virtual try-on.
- Live weather, accounts, cross-device sync, and secure cloud storage are not connected.
- For a real AI integration, connect a backend service. Do not put secret API keys directly in frontend code.
- For large photo libraries, replace localStorage with cloud file storage and a database before public launch.
