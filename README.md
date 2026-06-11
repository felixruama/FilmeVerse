# FilmeVerse

FilmeVerse is a social platform for film enthusiasts to discover movies, write reviews, organize and attend events, follow other users, and chat with friends. It connects movie lovers through shared interests and real-world cinema events.


## Pre-requisites

- Python
- Node.js
- npm (comes with Node.js)
- pip (Python package manager)

## Backend Setup & Run

Navigate to the project root and activate the virtual environment:

```bash
source venv/bin/activate
```

Then run:

```bash
# Install dependencies
pip install django djangorestframework django-cors-headers Pillow

# Apply database migrations
python manage.py migrate

# Start development server
python manage.py runserver
```


## Frontend Setup & Run

In a **separate terminal**, navigate to the frontend directory and run:

```bash
cd filmverse-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at **http://localhost:5173**.

## Seeding Movie Data

To populate the database with ~200 popular films from OMDb, run:

```bash
source venv/bin/activate
python manage.py seed_movies
```

This command fetches data from OMDb and stores movies, genres, actors, and posters. We already imported lots of movies, so there is no need to import more.

## Test Credentials (existing in database)

### Admin Users

| Username | Password | Notes |
|----------|----------|-------|
| `admin` | `admin123` | is_staff + is_superuser |
| `admin2` | `admin2123` | is_staff + is_superuser |

All admin operations (delete users/events/reviews) are handled via the Django admin panel at **http://127.0.0.1:8000/admin**.

They can Import new movies going to http://127.0.0.1:8000/admin/catalog/movie/ an importing from OMDB.

### Regular Users

| Username | Password | Notes |
|----------|----------|-------|
| `Carol` | `Carol123` | Standard user |
| `João` | `João123` | Standard user |
| `Kika` | `Kika123` | Standard user |
| `Ruama` | `Ruama123` | Standard user |
| `Matilde` | `Matilde123` | Standard user |

## What Users Can Do

- Browse movies, events, and other users' profiles
- Write and edit their own reviews
- RSVP to events and create their own
- Follow/unfollow other users
- Favorite and mark movies as watched
- Chat with other users via private messages
- Edit their own profile (avatar, bio)

All admin operations (delete users, events, reviews, and import movies from OMDb) are handled via the Django admin panel at **http://127.0.0.1:8000/admin**.

## Useful Commands

### Check Existing Users in the Database

```bash
source venv/bin/activate
python manage.py shell -c "
from django.contrib.auth.models import User
for u in User.objects.all():![Uploading Captura de Tela 2026-06-11 às 01.06.17.png…]()

    print(f'ID:{u.id} | {u.username} | staff:{u.is_staff} | super:{u.is_superuser}')
"
```

This prints every user with their staff/superuser status.

## How to Create New Admins

There are two ways to create admin users:

### Method 1: Command Line (creates new superuser)

```bash
source venv/bin/activate
python manage.py createsuperuser
```

This creates a user with both `is_staff=True` and `is_superuser=True`.

### Method 2: Django Admin Panel

1. Ensure you have at least one superuser (created via Method 1).
2. Navigate to **http://localhost:8000/admin/**
3. Log in with your superuser credentials.
4. Go to **Users** → Select a user → Check **Staff status** and optionally **Superuser status** → Save.

## Application Screenshots

### Home Page:

<img width="1278" height="707" alt="Captura de Tela 2026-06-11 às 01 06 41" src="https://github.com/user-attachments/assets/8cca1421-1080-4ca8-8ee6-312b4f5aea35" />

### User Profile:

<img width="1273" height="708" alt="Captura de Tela 2026-06-11 às 01 07 24" src="https://github.com/user-attachments/assets/f90b3958-f90b-46df-b6fd-0894280f1020" />

### Private Messages:

<img width="1276" height="707" alt="Captura de Tela 2026-06-11 às 01 11 22" src="https://github.com/user-attachments/assets/e90ce178-eac1-4183-bc44-c392429963f6" />

### Events:

<img width="1273" height="703" alt="Captura de Tela 2026-06-11 às 01 12 03" src="https://github.com/user-attachments/assets/c7aa0a32-3ae5-4b89-8bdb-bd9d307ebf3a" />
