# Chat App

A real-time chat web app. Sign up, find people, start a conversation and talk instantly, with unread badges for chats you have not opened yet.

The backend is in [chat-app-backend](https://github.com/Rohan-Kegade/chat-app-backend).

## Features

- **Instant messaging**: messages arrive live through Socket.IO, with no refresh.
- **Find people**: search users and start a one-to-one chat with a click.
- **Chat list**: search your chats, see the latest message, and see an unread count on chats with new messages.
- **Delete a chat** from the chat header menu.
- **Accounts**: register, log in and log out, with the session kept in the browser.

## Tech stack

React 19 · Vite · Tailwind CSS · React Router · Socket.IO client · Axios

## Quick start

You need Node.js 20+ and the [backend](https://github.com/Rohan-Kegade/chat-app-backend) running (default `http://localhost:3000`).

```bash
npm install
npm run dev
```

Open the URL Vite prints (http://localhost:5173 by default), register two accounts in two browsers, and start a chat between them.

## Configuration

| Variable | What it does |
|---|---|
| `VITE_BACKEND_URL` | Backend address for API calls and Socket.IO, e.g. `http://localhost:3000` |

## Project structure

```
src/
├── pages/          Login, Register, ChatPage
├── components/     Sidebar (chat list, user search), ChatArea (header, messages, input)
├── api/            Axios setup with the JWT attached to every request
└── socket.js       Socket.IO connection
```

## Limitations

- Only one-to-one chats.
- The backend can delete single messages, change passwords, upload avatars and broadcast who is online, but the interface does not use those yet.
- No automated tests yet.
