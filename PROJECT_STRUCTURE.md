# Product CRUD Management - Project Structure

## Overview

A simple product management platform with CRUD operations built with:

- **Frontend**: React + TypeScript + Tailwind CSS + Formik (Vite)
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL (Neon)

---

## Directory Structure

```
CRUD-Agent/
├── PROJECT_STRUCTURE.md        # This file
│
├── backend/
│   ├── .env                    # Environment variables (PostgreSQL config)
│   ├── .env.example            # Example environment file
│   ├── requirements.txt        # Python dependencies
│   ├── run.py                  # Entry point to start server
│   └── app/
│       ├── __init__.py
│       ├── main.py             # FastAPI application & CORS config
│       ├── config.py           # Settings loaded from .env
│       ├── database.py         # SQLAlchemy engine & session
│       ├── api/
│       │   ├── __init__.py
│       │   └── product.py      # Product API endpoints (CRUD routes)
│       ├── crud/
│       │   ├── __init__.py
│       │   └── product.py      # Database CRUD operations
│       ├── models/
│       │   ├── __init__.py
│       │   └── product.py      # SQLAlchemy Product model
│       └── schemas/
│           ├── __init__.py
│           └── product.py      # Pydantic request/response schemas
│
└── frontend/
    ├── .env                    # Frontend environment (API URL)
    ├── package.json            # Node dependencies
    ├── vite.config.ts          # Vite + Tailwind CSS configuration
    ├── tsconfig.json           # TypeScript configuration
    ├── index.html              # HTML entry point
    └── src/
        ├── main.tsx            # React entry point
        ├── App.tsx             # Main application component
        ├── index.css           # Tailwind CSS imports
        ├── types/
        │   └── product.ts      # TypeScript type definitions
        ├── services/
        │   └── api.ts          # Axios API client
        └── components/
            ├── ProductList.tsx # Product table component
            └── ProductForm.tsx # Add/Edit product modal (Formik + Yup)
```

---

## Backend (FastAPI + PostgreSQL)

### Tech Stack

| Technology   | Version | Purpose                    |
|--------------|---------|----------------------------|
| FastAPI      | 0.104.1 | Web framework              |
| SQLAlchemy   | 2.0.23  | ORM                        |
| Pydantic     | 2.5.2   | Data validation            |
| psycopg2     | 2.9.9   | PostgreSQL driver          |
| Uvicorn      | 0.24.0  | ASGI server                |
| python-dotenv| 1.0.0   | Environment variables      |

### API Endpoints

| Method | Endpoint              | Description          | Request Body       |
|--------|----------------------|----------------------|--------------------|
| GET    | `/api/products/`     | List all products    | -                  |
| GET    | `/api/products/{id}` | Get single product   | -                  |
| POST   | `/api/products/`     | Create new product   | ProductCreate      |
| PUT    | `/api/products/{id}` | Update product       | ProductUpdate      |
| DELETE | `/api/products/{id}` | Delete product       | -                  |

### Product Model (SQLAlchemy)

| Field       | Type         | Constraints              |
|-------------|--------------|--------------------------|
| id          | Integer      | Primary key, auto-increment |
| name        | String(255)  | Not null                 |
| description | String(1000) | Nullable                 |
| price       | Float        | Not null                 |
| stock       | Integer      | Default: 0               |
| created_at  | DateTime     | Auto-set on create       |
| updated_at  | DateTime     | Auto-set on update       |

### Key Backend Files

| File                    | Description                                      |
|-------------------------|--------------------------------------------------|
| `app/main.py`           | FastAPI app, CORS middleware, router registration |
| `app/config.py`         | Pydantic Settings for environment variables      |
| `app/database.py`       | SQLAlchemy engine, SessionLocal, get_db dependency |
| `app/api/product.py`    | REST endpoints with dependency injection         |
| `app/crud/product.py`   | Database operations (get, create, update, delete) |
| `app/models/product.py` | SQLAlchemy ORM model definition                  |
| `app/schemas/product.py`| Pydantic schemas (ProductCreate, ProductUpdate, ProductResponse) |

---

## Frontend (React + TypeScript + Tailwind)

### Tech Stack

| Technology   | Purpose                              |
|--------------|--------------------------------------|
| React 18     | UI library                           |
| TypeScript   | Type safety                          |
| Vite         | Build tool & dev server              |
| Tailwind CSS | Utility-first CSS framework          |
| Axios        | HTTP client                          |
| Formik       | Form state management                |
| Yup          | Schema validation                    |

### Components

| Component         | File                      | Description                                      |
|-------------------|---------------------------|--------------------------------------------------|
| `App`             | `src/App.tsx`             | Main layout, state management, CRUD handlers, stats footer |
| `ProductList`     | `src/components/ProductList.tsx` | Table with gradient header, stock indicators, action buttons |
| `ProductForm`     | `src/components/ProductForm.tsx` | Modal with Formik form, Yup validation, gradient accent |

### Key Frontend Files

| File                          | Description                                      |
|-------------------------------|--------------------------------------------------|
| `src/App.tsx`                 | Application state, API handlers, layout with stats cards |
| `src/services/api.ts`         | Axios instance, productApi methods (CRUD)        |
| `src/types/product.ts`        | TypeScript types (Product, ProductCreate, ProductUpdate) |
| `src/components/ProductList.tsx` | Product table with hover effects, status indicators |
| `src/components/ProductForm.tsx` | Formik form with Yup validation, error messages |
| `vite.config.ts`              | Vite config with React and Tailwind plugins      |
| `src/index.css`               | Tailwind CSS import                              |

### UI Features

- **Light gradient theme**: `from-indigo-50 via-white to-purple-50`
- **Gradient text**: Title uses `from-indigo-600 via-purple-600 to-pink-500`
- **Gradient buttons**: `from-indigo-500 to-purple-500` with hover lift effect
- **Stock indicators**: Green (>10), Amber (1-10), Red (0)
- **Stats cards**: Total Products, Total Stock, Total Value
- **Form validation**: Real-time with Formik + Yup
- **Loading spinner**: Animated border spinner
- **Hover effects**: Row highlights, button scale animations

---

## Environment Configuration

### Backend `.env`

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@host:5432/database

# Server Configuration
HOST=0.0.0.0
PORT=8000
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:8000/api
```

---

## Running the Application

### Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL database (or Neon cloud)

### Backend

```bash
cd backend
pip install -r requirements.txt
python run.py
```

- Server: `http://localhost:8000`
- API Docs (Swagger): `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: `http://localhost:5173`

---

## Dependencies

### Backend (`requirements.txt`)

```
fastapi==0.104.1
uvicorn==0.24.0
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
python-dotenv==1.0.0
pydantic==2.5.2
pydantic-settings==2.1.0
```

### Frontend (`package.json` - key dependencies)

```json
{
  "dependencies": {
    "react": "^18.x",
    "axios": "^1.x",
    "formik": "^2.x",
    "yup": "^1.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "vite": "^5.x",
    "tailwindcss": "^4.x",
    "@tailwindcss/vite": "^4.x"
  }
}
```
