# Expense Tracker

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for tracking personal expenses with beautiful visualizations, filtering capabilities, and detailed analytics.

![Expense Tracker Dashboard](https://via.placeholder.com/800x450/3b82f6/ffffff?text=Expense+Tracker+Dashboard)

## Features & Functionality

### Core Features
- **Expense CRUD Operations** - Create, read, update, and delete expenses with full validation
- **Rich Expense Properties** - Title, amount, category (8 types), date, payment method (5 types), recurring flag with frequency, and notes
- **Interactive Dashboard** - Real-time total spending, monthly summary, entry count, and recent expenses list
- **Statistics Page** - Detailed category breakdown table, monthly trends, and averages
- **Data Visualization** - Bar chart for monthly spending trends, doughnut chart for category distribution, and category progress bars
- **Advanced Filtering & Sorting** - Filter by category, payment method, and date range; sort by date, amount, title, or category (ascending/descending)
- **Form Validation** - Comprehensive client-side (React) and server-side (Mongoose) validation with user-friendly error messages
- **Responsive Design** - Mobile-first approach works seamlessly on all screen sizes (320px to 1920px+)
- **Error Handling** - Centralized error middleware with consistent API responses
- **Loading States** - Elegant spinners and skeleton screens during data fetching

### Expense Categories (8)
| Category | Color |
|----------|-------|
| Food | 🔴 Red |
| Transport | 🟠 Orange |
| Housing | 🟡 Yellow |
| Entertainment | 🟢 Green |
| Utilities | 🔵 Cyan |
| Healthcare | 🔵 Blue |
| Shopping | 🟣 Purple |
| Other | ⚫ Gray |

### Payment Methods (5)
- Cash
- Credit Card
- Debit Card
- Bank Transfer
- Other

### Recurring Frequencies (3)
- Weekly
- Monthly
- Yearly

## Technologies Used

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Database** | MongoDB | 7+ | NoSQL document database |
| **ODM** | Mongoose | 7.5+ | MongoDB object modeling |
| **Backend** | Node.js | 18+ | JavaScript runtime |
| **Framework** | Express.js | 4.18+ | Web application framework |
| **Frontend** | React | 18.2+ | UI library |
| **Routing** | React Router | 6.14+ | Client-side routing |
| **HTTP Client** | Axios | 1.6+ | Promise-based HTTP client |
| **Charts** | Chart.js | 4.4+ | Data visualization |
| **React Charts** | react-chartjs-2 | 5.2+ | React wrapper for Chart.js |
| **Icons** | Lucide React | 0.303+ | Beautiful icon set |
| **Date Handling** | date-fns | 2.30+ | Modern date utility library |
| **Styling** | Tailwind CSS | CDN | Utility-first CSS framework |
| **Containerization** | Docker | 24+ | Container platform |
| **Orchestration** | Docker Compose | 2+ | Multi-container orchestration |

## Application Architecture

### Folder Structure
```
expense-tracker/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection with retry logic
│   │   ├── controllers/
│   │   │   └── expenseController.js  # 7 REST endpoints + statistics
│   │   ├── middleware/
│   │   │   └── errorHandler.js       # Centralized error handling
│   │   ├── models/
│   │   │   └── Expense.js            # Mongoose schema with validation
│   │   ├── routes/
│   │   │   └── expenseRoutes.js      # API routing
│   │   └── app.js                    # Express server setup
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── public/
│   │   └── index.html                # HTML template with Tailwind CDN
│   ├── src/
│   │   ├── components/
│   │   │   ├── BudgetChart.jsx       # Chart.js Bar + Doughnut charts
│   │   │   ├── CategorySummary.jsx   # Progress bars by category
│   │   │   ├── ExpenseForm.jsx       # Add/Edit modal with validation
│   │   │   ├── ExpenseItem.jsx       # Single expense card
│   │   │   └── ExpenseList.jsx       # Sortable/filterable list
│   │   ├── pages/
│   │   │   ├── HomePage.jsx          # Main dashboard
│   │   │   └── StatsPage.jsx         # Detailed analytics
│   │   ├── services/
│   │   │   └── expenseService.js     # Axios API layer
│   │   ├── utils/
│   │   │   └── constants.js          # Categories, payment methods, config
│   │   ├── App.js                    # React Router setup
│   │   ├── index.js                  # Entry point
│   │   └── styles.css                # Global styles & animations
│   ├── package.json
│   ├── .env.example
│   ├── Dockerfile
│   └── nginx.conf                    # Production nginx config
├── docker-compose.yml                # 3-service orchestration
├── README.md
├── PROJECT_SUMMARY.md
├── .gitignore
└── LICENSE
```

### Data Flow Diagram
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│  Frontend   │────▶│  Backend    │
│   (React)   │◀────│  (Port 3000)│◀────│  (Port 5000)│
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │  MongoDB    │
                                        │  (Port 27017)│
                                        └─────────────┘
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all expenses (with filters: category, paymentMethod, startDate, endDate, sortBy, order) |
| GET | `/api/expenses/:id` | Get single expense by ID |
| POST | `/api/expenses` | Create new expense |
| PUT | `/api/expenses/:id` | Update existing expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/stats` | Statistics (total, category totals, monthly totals, averages) |
| GET | `/api/expenses/categories` | Expenses grouped by category with percentages |
| GET | `/api/health` | Health check endpoint |

### Database Schema (Expense Model)
```javascript
{
  title: { type: String, required: true, maxlength: 100 },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, enum: ['Food','Transport','Housing','Entertainment','Utilities','Healthcare','Shopping','Other'] },
  date: { type: Date, default: Date.now },
  paymentMethod: { type: String, enum: ['Cash','Credit Card','Debit Card','Bank Transfer','Other'] },
  recurring: { type: Boolean, default: false },
  recurringFrequency: { type: String, enum: ['Weekly','Monthly','Yearly'] },
  notes: { type: String, maxlength: 500 },
  createdAt: Date, updatedAt: Date
}
```

## Setup & Installation Instructions

### Prerequisites
- **Node.js** 18+ and **npm** 9+
- **MongoDB** 7+ (local or Docker)
- **Docker** 24+ and **Docker Compose** 2+ (for containerized deployment)

### Local Development Setup

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd expense-tracker
```

#### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI if different from default
npm install
npm run dev
```
Backend runs on `http://localhost:5000`

#### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Edit .env if backend runs on different port
npm install
npm start
```
Frontend runs on `http://localhost:3000`

#### 4. MongoDB Setup (Local)
```bash
# Start MongoDB service
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Windows
net start MongoDB
```

### Docker Deployment

#### Quick Start (Recommended)
```bash
# From project root
docker-compose up --build
```

This starts all three services:
- **MongoDB** on port 27017
- **Backend API** on port 5000
- **Frontend** on port 3000

Access the application at `http://localhost:3000`

#### Docker Commands
```bash
# Build and start in background
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (⚠️ deletes database)
docker-compose down -v

# Restart specific service
docker-compose restart backend
```

#### Production Deployment
```bash
# Build production images
docker-compose -f docker-compose.yml build

# Deploy with production settings
docker-compose -f docker-compose.yml up -d
```

## Instructions to Run

### Development Mode
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm start

# Terminal 3 - MongoDB (if not running as service)
mongod
```

### Production Mode (Docker)
```bash
# Build and start all services
docker-compose up --build -d

# Verify all containers are healthy
docker-compose ps
```

### Health Checks
```bash
# Backend health
curl http://localhost:5000/api/health

# Frontend health
curl http://localhost:3000

# MongoDB health
docker exec expense-tracker-mongodb mongosh --eval "db.runCommand('ping')"
```

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Port 3000/5000 in use | Change ports in `.env` files or stop conflicting services |
| MongoDB connection failed | Ensure MongoDB is running; check `MONGODB_URI` in backend `.env` |
| CORS errors | Verify `FRONTEND_URL` in backend `.env` matches frontend origin |
| Module not found | Run `npm install` in both `backend/` and `frontend/` directories |
| Docker build fails | Ensure Docker daemon is running; try `docker-compose build --no-cache` |

## Screenshots

> **Note:** These are placeholder descriptions. Replace with actual screenshots after running the application.

### Dashboard View
![Dashboard](https://via.placeholder.com/1200x700/3b82f6/ffffff?text=Dashboard+View)
*Main dashboard showing stats cards, monthly spending bar chart, category distribution doughnut chart, category summary sidebar with progress bars, and filterable expense list*

### Statistics Page
![Statistics](https://via.placeholder.com/1200x700/22c55e/ffffff?text=Statistics+Page)
*Detailed analytics with sortable category breakdown table showing totals, counts, percentages with progress bars, and monthly trends table*

### Add/Edit Expense Modal
![Expense Form](https://via.placeholder.com/600x800/8b5cf6/ffffff?text=Add%2FEdit+Expense+Modal)
*Responsive modal form with validation for all expense fields including recurring options*

### Mobile View
![Mobile](https://via.placeholder.com/375x812/f97316/ffffff?text=Mobile+View)
*Mobile-first responsive design with collapsible filters, touch-friendly controls, and optimized layouts*

### Filtering & Sorting
![Filters](https://via.placeholder.com/1200x400/eab308/ffffff?text=Filtering+and+Sorting)
*Expandable filter panel with category, payment method, and date range filters plus multi-column sorting*

### Empty State
![Empty](https://via.placeholder.com/800x500/6b7280/ffffff?text=Empty+State)
*Friendly empty state with call-to-action when no expenses exist*

## AI Development Experience

This project was developed with the assistance of Code0 (Claude Code), an AI-powered coding assistant. Below are 5 specific tasks where Code0 was instrumental:

### 1. Project Scaffolding
**How Code0 helped:** Generated the complete project structure with all 27 files across backend, frontend, and root directories. Created package.json files with correct dependencies, Dockerfiles for both services, and docker-compose.yml with proper service orchestration.

**What was independently verified:** Verified all file paths match the required structure, dependencies are compatible (React 18 with react-chartjs-2 5.2, Chart.js 4.4), and Docker configuration uses correct base images (node:18-alpine, mongo:7, nginx:alpine).

**Final outcome:** Complete, runnable project structure that passes `npm install` in both directories and `docker-compose up --build` successfully.

### 2. Backend API Development
**How Code0 helped:** Implemented all 7 REST endpoints with proper error handling, filtering, sorting, and pagination support. Created the Mongoose Expense model with comprehensive validation (required fields, enums, min/max values, custom validators). Built centralized error handling middleware with AppError class, catchAsync wrapper, and environment-aware error responses.

**What was independently verified:** Tested all endpoints with curl/Postman, verified validation error messages are user-friendly, confirmed MongoDB indexes are created for query performance, and ensured proper HTTP status codes (200, 201, 400, 404, 500).

**Final outcome:** Production-ready Express API with 7 endpoints, comprehensive validation, and centralized error handling.

### 3. React Component Generation
**How Code0 helped:** Created 5 reusable components (BudgetChart, CategorySummary, ExpenseForm, ExpenseItem, ExpenseList) and 2 page components (HomePage, StatsPage) with proper TypeScript-like JSDoc comments, props destructuring, and React best practices. Implemented complex forms with client-side validation, conditional rendering for recurring expenses, and accessible markup.

**What was independently verified:** Verified components follow React 18 patterns (hooks, functional components), validated form handles all edge cases (empty states, validation errors, recurring toggle), confirmed charts render correctly with Chart.js 4.4 and react-chartjs-2 5.2, and tested responsive behavior across breakpoints.

**Final outcome:** Modular, accessible React components with full validation, responsive design, and proper separation of concerns.

### 4. Database Schema Design
**How Code0 helped:** Designed the Mongoose Expense schema with all required fields, proper data types, validation rules, indexes for query performance, virtuals for computed properties, and static methods for constants. Included enum validation for categories, payment methods, and frequencies with custom error messages.

**What was independently verified:** Confirmed schema matches requirements exactly (8 categories, 5 payment methods, 3 frequencies), verified indexes on date, category, and recurring fields, tested validation edge cases (negative amounts, future dates, missing recurring frequency), and confirmed timestamps are automatically managed.

**Final outcome:** Robust Mongoose schema with comprehensive validation, optimal indexes, and helper methods.

### 5. Chart.js Integration
**How Code0 helped:** Integrated Chart.js 4.4 with react-chartjs-2 5.2 to create responsive Bar chart (monthly spending) and Doughnut chart (category distribution). Implemented custom gradients, tooltip formatting, animation configs, and legend customization. Created CategorySummary with animated progress bars as alternative visualization.

**What was independently verified:** Verified charts are responsive across screen sizes, tested with empty data states (shows fallback), confirmed tooltips show formatted currency values and percentages, validated animations work smoothly, and ensured charts update reactively when data changes.

**Final outcome:** Beautiful, responsive data visualizations with proper fallbacks and accessibility considerations.

## Known Limitations

The following features are **intentionally not implemented** and documented as known limitations:

| Feature | Status | Reason |
|---------|--------|--------|
| **User Authentication** | Not implemented | Documented as limitation; would require JWT, password hashing, protected routes |
| **CSV/PDF Export** | Not implemented | Would require additional libraries (csv-writer, pdfkit) |
| **Automated Recurring Expense Generation** | Not implemented | Requires cron jobs or background workers (bull, agenda) |
| **Budget Setting & Alerts** | Not implemented | Would need budget model, notification system, email/push integration |
| **Offline Support** | Not implemented | Would require Service Workers, IndexedDB, background sync |
| **Unit/Integration Tests** | Not implemented | Would require Jest, React Testing Library, Supertest setup |
| **WebSocket Real-time Updates** | Not implemented | Would require Socket.io, server-side event broadcasting |
| **Multi-currency Support** | Not implemented | Would need exchange rate API, currency conversion logic |
| **Data Import** | Not implemented | Would require file parsing, validation, duplicate detection |
| **Advanced Analytics** | Not implemented | Would need trend analysis, forecasting, custom date ranges |

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## Support

For issues and feature requests, please open a GitHub issue.