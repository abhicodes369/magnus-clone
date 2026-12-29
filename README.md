# Magnus Clone

An employee management app built with React and Python. It is a new version of the [Magnus](http://magnus.jalatechnologies.com) practice site, made for the JALA Technologies developer task.

- **Employees:** create, search, sort, edit and delete, with pages and checked input
- **More menu:** Multiple Tabs, Menu, Autocomplete, Collapsible Content, Images, Slider, Tooltips, Popups, Links, CSS Properties and iFrames
- **Login:** every page and every API address needs a signed-in user

## Technology

| Part | Used |
|---|---|
| Frontend | React 19, React Router, Vite, plain CSS |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Database | SQLite, created at the first start |

## Run it

You need Python 3.11 or later and Node.js 22.12 or later. Use two terminals.

**1. Backend**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --reload
```

On macOS and Linux, use `.venv/bin/python`.

**2. Frontend**

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign in with the demo user:

- Email: `demo@example.com`
- Password: `magnus-demo`

The sample employees are made up. To start again with fresh data, stop the backend and delete `backend/data`.

This login is public, so change it in `backend/app/seed.py` before you put the app on the internet. Also use https and set the environment variable `COOKIE_SECURE=true`.

## API

FastAPI makes a page where every address can be tried: http://localhost:8000/docs

| Method | Address | Does |
|---|---|---|
| POST | `/api/auth/login`, `/api/auth/logout` | Starts or ends a session |
| GET | `/api/auth/me` | Shows the signed-in user |
| GET | `/api/employees` | Searches by `name` and `mobile`, with `sort`, `direction`, `page` and `size` |
| POST | `/api/employees` | Adds an employee |
| GET, PUT, DELETE | `/api/employees/{id}` | Reads, changes or deletes one employee |
| GET, POST | `/api/images` | Lists or uploads images |
| GET | `/api/images/{id}/file` | Shows or downloads an image |
| DELETE | `/api/images/{id}` | Deletes an image |
| GET | `/api/countries`, `/api/skills` | Lists for the employee form |
| GET | `/api/technologies?q=ja` | Autocomplete words |
| GET | `/api/status/{code}` | Answers with 200, 301, 404 or 500 |

## Folders

```
backend/app/
  main.py        starts the app and joins the routers
  models.py      database tables
  schemas.py     input rules and output shape
  security.py    passwords and sessions
  seed.py        first data
  routers/       API addresses: auth, employees, images, lookups
frontend/src/
  api.js         one function for all the requests
  auth.jsx       the signed-in user
  components/    layout, tabs and dialog
  pages/         one file for each page
```

## Main rules

- First name, last name, email and mobile number are needed. An email can be used by one employee only.
- Names take letters, spaces, hyphens, dots and apostrophes. A mobile number has 10 digits.
- A date of birth cannot be in the future.
- A city must belong to the selected country, or a different city can be typed.
- Images are checked by their content, not by the file name, and can be up to 5 MB.
- Passwords are saved as scrypt hashes. The session cookie cannot be read by JavaScript.
