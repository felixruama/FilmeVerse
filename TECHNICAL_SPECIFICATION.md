# DIAM - Technical Specification

> **Purpose:** This document lists all technologies, frameworks, libraries, plugins, and tools that were covered in the DIAM course lectures. The implementing agent **MUST NOT** use any technologies, packages, or plugins that are not explicitly listed in this document.

---

## 1. Development Environment & Tools

These tools were used for project setup, scaffolding, and development.

| Tool | Version / Notes | Purpose |
|------|-----------------|---------|
| **Node.js** | Required for React development | JavaScript runtime environment |
| **npm** | Bundled with Node.js | Package manager for JavaScript libraries |
| **Python** | 3.12 or higher | Programming language for the backend |
| **pip** | Python's package installer | Package manager for Python libraries |
| **Vite** | Used via `npx create-vite` | React project scaffolding and dev server |
| **PyCharm Pro** | Recommended IDE | Integrated development environment (Python + React support) |
| **DB Browser for SQLite** | Optional, if IDE lacks DB viewer | Visualize and manage SQLite databases |
| **django-admin** | Django's CLI utility | Create Django projects |
| **manage.py** | Django's project management script | Run server, migrations, shell, create apps/superusers |

---

## 2. Frontend Stack (React)

### 2.1 Core Framework

| Technology | Installation | Description |
|------------|--------------|-------------|
| **React** | Included with Vite template | Core UI library for building component-based SPAs |
| **JSX** | Native to React | Syntax extension for mixing JavaScript and HTML/XML |
| **Vite (dev server)** | Included with template | Development server and build tool (runs on `http://localhost:5173`) |

### 2.2 React Built-in Hooks & APIs (Allowed)

The following React built-in hooks and APIs were explicitly taught and **must** be used when applicable:

- `useState` — State management in functional components
- `useEffect` — Side effects, API calls, timers, subscriptions
- `useContext` — Sharing state across component trees without prop drilling
- `createContext` — Creating contexts for `useContext`
- `useNavigate` — Programmatic navigation
- `useLocation` — Accessing URL object and passing/receiving state through routes

### 2.3 React Routing

| Package | Installation Command | Purpose |
|---------|----------------------|---------|
| **react-router-dom** | `npm install react-router-dom` | SPA routing, navigation, and URL management |

Allowed exports from `react-router-dom`:
- `BrowserRouter`, `Routes`, `Route`
- `Link`, `NavLink`
- `useNavigate`, `useLocation`

### 2.4 Styling Approaches (Allowed)

The following styling methods were covered:

1. **Inline styles** — JavaScript objects with camelCase property names
2. **External CSS files** — Imported `.css` files; use `className` (not `class`) in JSX
3. **Bootstrap CSS** — `npm install bootstrap`
   - Import: `import "bootstrap/dist/css/bootstrap.min.css"`
   - Import JS bundle: `import "bootstrap/dist/js/bootstrap.bundle.min"`
4. **React-Bootstrap** — `npm install react-bootstrap bootstrap`
   - Import components: e.g., `import { Container, Button } from 'react-bootstrap'`

### 2.5 HTTP Client & Utilities

| Package | Installation Command | Purpose |
|---------|----------------------|---------|
| **axios** | `npm install axios` | HTTP requests (GET, POST, PUT, DELETE) to REST API endpoints |
| **moment** | `npm install moment` | Date/time parsing and formatting |
| **reactstrap** | `npm install reactstrap` | React components based on Bootstrap (used in integration tutorial) |

### 2.6 Browser APIs (Allowed)

- `localStorage` — Persistent key-value storage in the browser
- `URL.createObjectURL(file)` — Creating temporary URLs for file previews
- Standard DOM events and event handling (`onClick`, `onChange`, `onSubmit`, etc.)
- `FormData` (implied for multipart uploads)

---

## 3. Backend Stack (Django)

### 3.1 Core Framework

| Technology | Installation | Description |
|------------|--------------|-------------|
| **Django** | `pip install django` | High-level Python web framework |
| **SQLite** | Default with Django | Database engine used in development (configured by default in `settings.py`) |

### 3.2 Django REST Framework (DRF)

| Package | Installation Command | Purpose |
|---------|----------------------|---------|
| **djangorestframework** | `pip install djangorestframework` | Building RESTful APIs, serializers, views, and authentication |

Allowed DRF imports and features:
- `rest_framework.serializers` — `ModelSerializer`, `Serializer`
- `rest_framework.response` — `Response`
- `rest_framework.decorators` — `api_view`, `permission_classes`, `parser_classes`
- `rest_framework.permissions` — `IsAuthenticated`
- `rest_framework.parsers` — `MultiPartParser`
- `rest_framework.authentication` — `SessionAuthentication`
- `rest_framework import status` — HTTP status codes (`HTTP_201_CREATED`, `HTTP_400_BAD_REQUEST`, `HTTP_401_UNAUTHORIZED`, `HTTP_404_NOT_FOUND`, `HTTP_204_NO_CONTENT`, `HTTP_200_OK`)

### 3.3 Cross-Origin Resource Sharing (CORS)

| Package | Installation Command | Purpose |
|---------|----------------------|---------|
| **django-cors-headers** | `pip install django-cors-headers` | Handle CORS for requests originating from the React frontend |

Key settings used:
- `CORS_ALLOW_CREDENTIALS = True`
- `CORS_ALLOWED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]`
- `CSRF_TRUSTED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]`
- `CORS_ORIGIN_ALLOW_ALL = True` (shown in earlier slides, later refined)

### 3.4 Image Handling

| Package | Installation Command | Purpose |
|---------|----------------------|---------|
| **Pillow** | `pip install Pillow` | Required by Django's `ImageField` for image upload and processing |

Related Django settings:
- `MEDIA_URL`
- `MEDIA_ROOT`
- `django.conf.urls.static` — `static()` helper for serving media in development

### 3.5 Django Built-in Apps & Modules (Allowed)

The following Django built-in apps were mentioned/used:

- `django.contrib.admin`
- `django.contrib.auth` — User model, `authenticate`, `login`, `logout`, `create_user`, `set_password`
- `django.contrib.contenttypes`
- `django.contrib.sessions` — Session-based authentication
- `django.contrib.messages`
- `django.contrib.staticfiles`
- `django.db.models` — Model fields: `CharField`, `DateTimeField`, `IntegerField`, `ForeignKey`, `OneToOneField`, `ImageField`
- `django.db.backends.sqlite3` — Default database engine
- `django.urls` — `path`, `include`
- `django.conf` — `settings`
- `django.conf.urls.static` — `static`

### 3.6 Authentication & Security Mechanisms

- **Session Authentication** — `rest_framework.authentication.SessionAuthentication`
- **CSRF Tokens** — Required for authenticated POST/PUT/DELETE requests from React
  - Frontend: read `csrftoken` from `document.cookie` and send as `X-CSRFToken` header
  - Backend: `CSRF_TRUSTED_ORIGINS` configuration
- **CORS headers** — As configured via `django-cors-headers`

---

## 4. Architecture & Communication Patterns

### 4.1 Architecture Style

- **Frontend:** Single Page Application (SPA) built with React
- **Backend:** Django exposing a REST API
- **Communication:** JSON over HTTP using REST conventions
- **Decoupled:** React frontend and Django backend run as separate processes

### 4.2 REST API & CRUD

The course explicitly covers mapping HTTP methods to CRUD operations:

| HTTP Method | CRUD Operation | Purpose |
|-------------|----------------|---------|
| `POST` | Create | Create new resources |
| `GET` | Read | Retrieve resources |
| `PUT` | Update | Modify existing resources |
| `DELETE` | Delete | Remove resources |

### 4.3 Data Formats

- **JSON** — Universal data exchange format between frontend and backend
- Python **dictionaries** — Used as direct equivalents to JSON objects in backend scripts

---

## 5. Project Structure Conventions

### 5.1 React Project

Created with Vite using the React + JavaScript template:
- `npm install` after creation
- `npm run dev` to start development server
- Default port: `http://localhost:5173`
- Key files: `index.html`, `main.jsx`, `App.jsx`

### 5.2 Django Project

- Created with `django-admin startproject <project_name>`
- Apps created with `python manage.py startapp <app_name>`
- Key files per app: `models.py`, `views.py`, `urls.py`, `serializers.py`, `apps.py`
- Key project files: `settings.py`, `urls.py`, `manage.py`
- Database migrations: `makemigrations` → `migrate`
- Run server: `python manage.py runserver` (default port `http://127.0.0.1:8000`)

---

## 6. Explicitly Forbidden / Not Lectured

To avoid scope creep and ensure compliance with course content, **DO NOT** use the following unless explicitly instructed otherwise:

| Category | Forbidden / Not Lectured |
|----------|--------------------------|
| **State Management** | Redux, Zustand, Jotai, MobX, Recoil |
| **React Frameworks** | Next.js, Remix, Gatsby |
| **CSS-in-JS** | Styled-components, Emotion, Tailwind CSS |
| **TypeScript** | Not used in the course; stick to JavaScript |
| **Other UI Libraries** | Material-UI (MUI), Ant Design, Chakra UI (unless equivalent to taught Bootstrap/React-Bootstrap/reactstrap) |
| **HTTP Clients** | `fetch` API was mentioned but axios was the primary taught library; avoid `fetch` if axios is available |
| **Django Packages** | Channels, Celery, Django Graphene, Allauth, OAuth toolkits |
| **Databases** | PostgreSQL, MySQL, MongoDB (SQLite was the taught database) |
| **Authentication** | JWT (e.g., `djangorestframework-simplejwt`), OAuth, Social Auth, TokenAuthentication |
| **Testing** | Jest, React Testing Library, pytest, Django TestCase (not covered in these lectures) |
| **Deployment** | Docker, Kubernetes, AWS, Vercel, Heroku, NGINX (not covered) |
| **Other JS Utilities** | Lodash, date-fns (moment was the taught date library) |
| **Python Packages** | Pandas, NumPy, Matplotlib, Flask, FastAPI (outside course scope) |

---

## 7. Quick Reference: Installation Commands

### Frontend (React)
```bash
# Create project
npx create-vite <project-name> --template react

# Install allowed packages
npm install react-router-dom
npm install axios
npm install moment
npm install bootstrap
npm install react-bootstrap bootstrap
npm install reactstrap
```

### Backend (Django)
```bash
# Create virtual environment (recommended)
python -m venv venv

# Install allowed packages
pip install django
pip install djangorestframework
pip install django-cors-headers
pip install Pillow
```

---

## 8. Summary Checklist for Implementing Agent

Before starting implementation, verify that your stack only includes:

- [ ] **React** with functional components and JSX
- [ ] **React Hooks:** `useState`, `useEffect`, `useContext`, `useNavigate`, `useLocation`
- [ ] **react-router-dom** for SPA navigation
- [ ] **axios** for HTTP requests to the Django backend
- [ ] **moment** for date formatting
- [ ] **Bootstrap / React-Bootstrap / reactstrap** for styling
- [ ] **Django** as the backend framework
- [ ] **djangorestframework** for REST API endpoints and serializers
- [ ] **django-cors-headers** for CORS handling
- [ ] **Pillow** for image upload support
- [ ] **SQLite** as the database
- [ ] **Session-based authentication** with CSRF tokens
- [ ] **localStorage** for client-side persistent storage when needed

---

*Document compiled from DIAM course slides: React Intro, Props/State, Router/Effects/Context, Django Intro, Django-React Integration, Users & Authentication, User Profile with Images, and Python in a Nutshell.*
