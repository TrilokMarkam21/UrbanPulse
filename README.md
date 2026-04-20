# 🏙️ UrbanPulse — Predictive Urban Growth Modeling

A full-stack **Predictive Geospatial Analytics Engine** that identifies future real estate "hotspots" by correlating municipal infrastructure declarations with market intelligence data.

Built for **Problem Statement 3: Predictive Urban Growth Modeling for Real Estate Investment**.

---

## 🎯 Problem Solved

Real estate firms face financial risk from **data fragmentation**, the **"Insight Gap"** between infrastructure plans and market prices, and **subjective forecasting**. UrbanPulse eliminates these by providing:

- **Multi-Source Data Harvesting** — Scrapes municipal portals and real estate listings
- **Correlation Modeling** — Proprietary Growth Velocity Score (0–100) across 4 dimensions
- **Trend Analysis** — Delta metrics between rental yields and selling prices
- **Visual Projection** — Heat-mapped dashboard with 24-to-60 month forecasts

## 🏗️ Architecture

```
MERN Stack (MongoDB · Express · React · Node.js)
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + Vite | SPA with interactive dashboard |
| **Maps** | Leaflet + CARTO | Geospatial heat-map visualization |
| **Charts** | Recharts | Bar, Radar, Scatter analytics |
| **Backend** | Express.js | RESTful API with JWT auth |
| **Database** | MongoDB Atlas | GeoJSON zones + time-series data |
| **Scraping** | Axios + Cheerio | Web harvesting engine |
| **Security** | Helmet, bcrypt, rate-limit | Production-grade protection |

## 📊 Key Features

### Growth Velocity Score Algorithm
Weights **4 dimensions** to score each micro-market:
1. **Infrastructure Impact** — Municipal project status and impact scoring
2. **Market Activity** — Listing density and search volume trends
3. **Price Momentum** — Historical appreciation velocity
4. **Supply & Demand** — Absorption rate analysis

### Delta Analysis
Calculates the gap between rental yields and capital appreciation to classify zones as:
`STRONG BUY` · `BUY` · `HOLD` · `SELL`

### 60-Month Projections
Linear regression forecasting with declining confidence scores at 24, 36, 48, and 60-month horizons.

### Data Ingestion Engine
- **Bulk JSON Import** — Paste custom GeoJSON + market data
- **Live Scraper Console** — Point-and-click web harvesting from gov/real-estate portals
- **Sample Dataset** — 15 Bangalore micro-markets for instant demo

## 🔒 Security

- JWT authentication with bcrypt password hashing
- Rate limiting (100 req/15min API, 20 req/15min auth)
- Input validation & sanitization (express-validator)
- HTTP security headers (Helmet)
- Account lockout after 5 failed login attempts
- Role-based access control (User / Analyst / Admin)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Setup

```bash
# Clone the repository
git clone https://github.com/<your-username>/UrbanPulse.git
cd UrbanPulse

# Backend
cd backend
npm install
cp .env.example .env   # Add your MongoDB URI and JWT secret
npm run dev             # → http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev             # → http://localhost:3000
```

### Environment Variables

Create `backend/.env`:
```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/urbanpulse
JWT_SECRET=your-secret-key
JWT_EXPIRY=7d
PORT=5000
```

## 📁 Project Structure

```
├── backend/
│   ├── server.js                 # Express entry point
│   ├── config/db.js              # MongoDB connection
│   ├── models/
│   │   ├── Zone.js               # GeoJSON zone schema
│   │   └── User.js               # Auth user model
│   ├── services/
│   │   ├── analyticsEngine.js    # Growth Velocity algorithm
│   │   └── scraperService.js     # Web harvesting engine
│   ├── middleware/
│   │   ├── auth.js               # JWT + RBAC middleware
│   │   ├── rateLimiter.js        # Rate limiting
│   │   ├── validate.js           # Input validation
│   │   └── errorHandler.js       # Error handling
│   ├── routes/
│   │   ├── auth.js               # Auth endpoints
│   │   └── api.js                # Zone + Analytics + Harvest APIs
│   └── seed/seedData.js          # Sample dataset
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Auth gate + routing
│   │   ├── context/              # AuthContext + AppContext
│   │   ├── services/api.js       # Axios client
│   │   └── components/
│   │       ├── Auth/             # Login / Register
│   │       ├── Welcome/          # Empty-state onboarding
│   │       ├── Dashboard/        # Map + zone rankings
│   │       ├── Analytics/        # Charts & comparisons
│   │       ├── ZoneDetail/       # Zone detail panel
│   │       ├── DataManager/      # Import + Scraper console
│   │       └── Layout/           # Header + Sidebar
│   └── index.css                 # Design system
```

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ✗ | Create account |
| POST | `/api/auth/login` | ✗ | Sign in |
| GET | `/api/auth/me` | ✓ | Get profile |
| GET | `/api/zones` | ✓ | List zones (filterable) |
| POST | `/api/zones` | ✓ | Import zone data |
| DELETE | `/api/zones` | ✓ | Clear all zones |
| POST | `/api/harvest` | ✓ | Run web scraper |
| GET | `/api/analytics/summary` | ✓ | Dashboard metrics |
| GET | `/api/analytics/rankings` | ✓ | Zone rankings |
| GET | `/api/analytics/comparison` | ✓ | Compare zones |
| POST | `/api/analytics/recalculate` | ✓ | Recalculate scores |
| POST | `/api/data/seed` | ✓ | Load sample data |

## 🛠️ Tech Stack

**Frontend:** React 18, Vite, Leaflet, Recharts, Lucide Icons  
**Backend:** Node.js, Express, Mongoose, JWT, bcryptjs  
**Database:** MongoDB Atlas  
**Scraping:** Axios, Cheerio  
**Security:** Helmet, express-rate-limit, express-validator

---

Built with ❤️ for urban intelligence.
