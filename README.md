# SwiftTrack - Delivery Tracking Platform

A full-stack delivery tracking web application inspired by the Orbix Studio mobile UI concept.
Built with React, Node.js, Express, Socket.io, and MySQL.

---

## Features

- User authentication (JWT) with customer and courier roles
- Create and manage shipments with booking IDs
- Real-time GPS tracking via Socket.io
- Interactive maps with Leaflet and OpenStreetMap
- Live shipment status updates
- Delivery proof image upload
- Notification system
- Full REST API connected to MySQL

---

## Tech Stack

**Frontend:** React 18, React Router v6, Leaflet Maps, Socket.io-client, Axios, React Hot Toast

**Backend:** Node.js, Express, Socket.io, MySQL2, JWT, bcrypt, Multer

**Database:** MySQL

---

## Prerequisites

- Node.js v18 or higher
- MySQL 8.0 or higher
- npm v9 or higher

---

## Setup Instructions

### 1. Clone or extract the project

```bash
cd delivery-tracker
```

### 2. Set up the MySQL database

Open MySQL and run the schema file:

```bash
mysql -u root -p < backend/config/schema.sql
```

Or open MySQL Workbench and execute the contents of `backend/config/schema.sql`.

### 3. Configure the backend environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set your MySQL credentials:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=delivery_tracker
JWT_SECRET=pick_any_long_random_string
CLIENT_URL=http://localhost:3000
```

### 4. Configure the frontend environment

```bash
cd frontend
cp .env.example .env
```

The default `.env` values work for local development, no changes needed.

### 5. Install all dependencies

From the project root:

```bash
npm install
npm run install:all
```

### 6. Start the development servers

```bash
npm run dev
```

This starts both the backend (port 5000) and frontend (port 3000) simultaneously.

Alternatively, start them separately:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

### 7. Open the app

Go to http://localhost:3000 in your browser.

---

## Demo Credentials

| Role     | Email                  | Password |
|----------|------------------------|----------|
| Customer | ahmad@example.com      | password |
| Courier  | khalid@example.com     | password |
| Admin    | admin@example.com      | password |

---

## API Endpoints

### Auth
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| POST   | /api/auth/register   | Register a user     |
| POST   | /api/auth/login      | Login               |
| GET    | /api/auth/profile    | Get current user    |

### Shipments
| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | /api/shipments                    | List my shipments        |
| POST   | /api/shipments                    | Create a shipment        |
| GET    | /api/shipments/:bookingId         | Get shipment details     |
| PATCH  | /api/shipments/:bookingId/status  | Update status            |
| POST   | /api/shipments/:bookingId/proof   | Upload delivery proof    |
| GET    | /api/shipments/notifications      | Get notifications        |

### Socket Events
| Event              | Direction         | Description                       |
|--------------------|-------------------|-----------------------------------|
| track_shipment     | client to server  | Subscribe to a shipment's updates |
| join_user          | client to server  | Join user notification room       |
| location_update    | client to server  | Courier sends GPS position        |
| courier_location   | server to client  | Broadcast courier position        |

---

## Project Structure

```
delivery-tracker/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL connection pool
│   │   └── schema.sql         # Database schema and seed data
│   ├── controllers/
│   │   ├── authController.js  # Register, login, profile
│   │   └── shipmentController.js
│   ├── middleware/
│   │   └── auth.js            # JWT middleware
│   ├── routes/
│   │   ├── auth.js
│   │   └── shipments.js
│   ├── uploads/               # Delivery proof images (auto-created)
│   ├── .env.example
│   ├── package.json
│   └── server.js              # Express + Socket.io entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── BottomNav.js
│   │   │       └── ShipmentCard.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── ShipmentsPage.js
│   │   │   ├── TrackingPage.js
│   │   │   ├── NewShipmentPage.js
│   │   │   ├── ProfilePage.js
│   │   │   ├── LoginPage.js
│   │   │   └── RegisterPage.js
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── utils/
│   │   │   ├── api.js         # Axios instance
│   │   │   └── socket.js      # Socket.io client
│   │   ├── App.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
├── package.json               # Root with concurrently scripts
└── README.md
```

---

## Git Setup

After extracting the project, run:

```bash
git init
git add .
git commit -m "initial commit: delivery tracking platform"
git remote add origin https://github.com/YOUR_USERNAME/delivery-tracker.git
git push -u origin main
```

---

## Recommended VS Code Extensions

Install these from the Extensions panel (Ctrl+Shift+X):

- **ESLint** - dbaeumer.vscode-eslint
- **Prettier** - esbenp.prettier-vscode
- **ES7+ React Snippets** - dsznajder.es7-react-js-snippets
- **Thunder Client** - rangav.vscode-thunder-client (for API testing)
- **MySQL** - cweijan.vscode-mysql-client2
- **GitLens** - eamodio.vscode-gitlens
- **DotENV** - mikestead.dotenv

---

## Notes

- Uploaded delivery proof images are stored in `backend/uploads/` and served statically
- The Socket.io real-time tracking works as soon as a courier emits `location_update` events
- All API routes except `/api/auth/login` and `/api/auth/register` require a Bearer token
- The database schema includes sample data so you can log in immediately after setup
