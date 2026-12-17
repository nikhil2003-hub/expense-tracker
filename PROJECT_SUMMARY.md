# Expense Tracker - Quick Start Guide

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for tracking personal expenses with data visualization, filtering, and analytics.

## 🚀 Quick Start Commands

### Local Development (without Docker)
```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npm run dev

# 2. Frontend (in new terminal)
cd frontend
cp .env.example .env
npm install
npm start

# Access application at http://localhost:3000
```

### Docker Deployment (Recommended)
```bash
# Start all services (MongoDB, Backend, Frontend)
docker-compose up --build -d

# View logs
docker-compose logs -f

# Access application at http://localhost:3000
```

## 📁 Repository Structure

```
expense-tracker/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # 1. MongoDB connection
│   │   ├── controllers/
│   │   │   └── expenseController.js  # 2. CRUD + Stats controllers
│   │   ├── middleware/
│   │   │   └── errorHandler.js       # 3. Centralized error handler
│   │   ├── models/
│   │   │   └── Expense.js            # 4. Mongoose schema
│   │   ├── routes/
│   │   │   └── expenseRoutes.js      # 5. Express routes
│   │   └── app.js                    # 6. Express app setup
│   ├── package.json                  # 7. Backend dependencies
│   ├── .env.example                  # 8. Backend env template
│   └── Dockerfile                    # 9. Backend Docker image
├── frontend/
│   ├── public/
│   │   └── index.html                # 10. HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── BudgetAlerts.tsx
│   │   │   ├── BudgetChart.tsx       # Bar + Doughnut charts
│   │   │   ├── CategorySummary.tsx   # Category progress bars
│   │   │   ├── ExpenseForm.tsx       # Add/Edit modal form
│   │   │   ├── ExpenseItem.tsx       # Expense card
│   │   │   └── ExpenseList.tsx       # Sortable/filterable list
│   │   ├── pages/
│   │   │   ├── HomePage.tsx          # Dashboard page
│   │   │   └── StatsPage.tsx         # Analytics page
│   │   ├── services/
│   │   │   ├── budgetService.ts
│   │   │   └── expenseService.ts     # Typed Axios API layer
│   │   ├── utils/
│   │   │   └── constants.ts          # Categories and config
│   │   ├── App.tsx                   # Router configuration
│   │   ├── index.tsx                 # React entry point
│   │   ├── types.ts                  # Shared domain interfaces
│   │   └── styles.css                # Custom CSS & animations
│   ├── tsconfig.json
│   ├── package.json                  # Frontend dependencies
│   ├── .env.example                  # Frontend env template
│   ├── Dockerfile                    # Frontend Docker image
│   └── nginx.conf                    # Nginx configuration
├── docker-compose.yml                # 27. Multi-container docker setup
├── README.md                         # 28. Comprehensive documentation
├── PROJECT_SUMMARY.md                # 29. Quick start guide (this file)
├── .gitignore                        # 30. Git ignore file
└── LICENSE                           # 31. MIT License
```

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | List all expenses (with filters & sorting) |
| GET | `/api/expenses/:id` | Get single expense |
| POST | `/api/expenses` | Create new expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/stats` | Analytics (totals, monthly, category) |
| GET | `/api/expenses/categories` | Expenses by category |
| GET | `/api/health` | API status |

## 📊 Categories & Payment Methods

### Categories (8)
Food, Transport, Housing, Entertainment, Utilities, Healthcare, Shopping, Other

### Payment Methods (5)
Cash, Credit Card, Debit Card, Bank Transfer, Other

### Frequencies (3)
Weekly, Monthly, Yearly

## 🛠️ Verification Commands

```bash
# Test backend build
cd backend && npm install && npm run build --if-present

# Test frontend build
cd frontend && npm install && npm run build

# Test docker build
docker-compose build
```