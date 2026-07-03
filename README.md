# 📊 PulsePoll — Premium Real-Time Polling Application

PulsePoll is a premium, high-fidelity real-time polling application built with a Node.js + Express backend and a responsive WebSockets client powered by Socket.IO. It features instant synchronization, full light & dark theme custom styling, smart category filtering, real-time search, share links, and vote persistence.

---

## ✨ Features

*   **⚡ Real-Time Sync**: Socket.IO broadcasts votes, poll creations, and deletions instantly. Experience immediate percentage transitions.
*   **💾 Local Session Vote Persistence**: Uses persistent client-side UUIDs stored in `localStorage` to verify user voting status. Users will not lose their vote histories or double-vote if they refresh, lose connection, or open new tabs.
*   **🌓 Smooth Light/Dark Modes**: High-fidelity UI with glassmorphic cards, Outfit typeface, and sleek color gradients that switch instantly and persist preferences.
*   **🏷️ Categorization & Filtering**: Organizes polls into *Technology*, *Design*, *Development*, *Life*, *Fun*, and *General* categories. Users can filter feed items with sliding chip tabs.
*   **🔍 Full-Text search**: Filter through polls dynamically with real-time text matching.
*   **🔗 Smart Sharing**: Copy a unique URL (e.g. `?poll=poll_id`) that automatically smooth-scrolls and highlights the target card when visited.
*   **👑 Lead Highlight**: Live computation highlights the winning option with an animated amber "Leader" crown badge.
*   **🍞 Toast Notifications**: Premium micro-interaction toasts for feedback on actions (e.g., success, errors, and when other users create new polls).
*   **🛠️ Dynamic Option Builder**: Dynamic form inputs supporting up to 8 choices with field placeholders that auto-adjust on removal.

---

## 🛠️ Technology Stack

*   **Backend**: Node.js, Express, Socket.IO (WebSockets)
*   **Frontend**: Semantic HTML5, Vanilla CSS3 (Custom design tokens, CSS variables, glassmorphism blur, keyframe micro-animations), Vanilla JavaScript (ES6)
*   **Icons**: Hand-crafted inline SVGs for fast, asset-free loads

---

## 📂 Project Structure

```
real time project/
├── package.json          # Project specifications and dependencies
├── server.js             # Node.js + Socket.IO server configurations
├── public/
│   ├── index.html        # Interactive UI structure and socket logic
│   └── style.css         # Visual styling, variables, and responsive layout
├── .gitignore            # Version control exclusions
└── README.md             # Project documentation
```

---

## 🏗️ How it Works (Architecture)

```
                     ┌──────────────────────────────────────┐
                     │            Server (Node.js)          │
                     │  - Express Static Content Hosting   │
                     │  - Socket.IO Event Distribution      │
                     │  - In-Memory Polls & Votes Cache     │
                     └──────────────────┬───────────────────┘
                                        │
                                 (WebSockets)
                                        │
             ┌──────────────────────────┴──────────────────────────┐
             ▼                                                     ▼
     ┌──────────────┐                                      ┌──────────────┐
     │   Client 1   │                                      │   Client 2   │
     │ (localStorage│                                      │ (localStorage│
     │   Client ID) │                                      │   Client ID) │
     └──────────────┘                                      └──────────────┘
```

1.  **Connecting**: The client connects via Socket.IO and registers their persistent `localStorage` ID. The server returns all active polls and the client's historical votes.
2.  **Voting**: When a user selects an option, a `poll:vote` event containing the poll ID, option index, and client ID is emitted.
3.  **Toggling**: Voting on an option twice retracts the vote. Clicking a different option automatically switches the vote.
4.  **Broadcasting**: The server recalculates tallies and emits a global `polls:update` event, updating the DOM percentages and leading badges of all active clients instantly.

---

## 🚀 Getting Started

Follow these steps to run the application locally:

### 1. Prerequisite
Ensure you have [Node.js](https://nodejs.org/) (v16 or higher recommended) installed on your system.

### 2. Install Dependencies
Navigate to the root directory and install dependencies:
```bash
npm install
```

### 3. Run the Server
Start the development server:
```bash
npm start
```
*Note: If you are developing and want hot-reloading, run `npm run dev` (requires `nodemon`).*

### 4. Experience It
Open [http://localhost:3000](http://localhost:3000) in multiple browser tabs or separate windows side-by-side to watch voting data sync in real-time.
