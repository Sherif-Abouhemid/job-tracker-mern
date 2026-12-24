# Job Application Tracker (MERN Stack)

A full-stack web app for keeping track of the jobs you apply to: the companies, each application's status, and every interview round. Built for the CS384 Advanced Web Programming project.

- **Frontend:** React 19 (Vite) + Tailwind CSS 3 (brown theme + dark mode) + React Router + Axios + Lucide icons (`client/`)
- **Backend:** Node.js + Express REST API (`server/`)
- **Database:** MongoDB (Atlas cluster) with Mongoose, 5 collections: `users`, `companies`, `applications`, `interviews`, `announcements`
- **Auth:** signup / login with hashed passwords (Node `crypto` scrypt + salt), JWT tokens, user and admin roles, forgot / reset password by email (Nodemailer)

## Features

- Landing page, signup, login, logout, forgot / reset password, and a profile page to update or delete your account
- Personal dashboard: totals, response rate, pipeline, upcoming interview reminders, recent applications
- Applications: full CRUD, search, status filters, CSV export. Type the company name and the company is created automatically
- Kanban board: drag applications between Applied, Interview, Offer and Rejected
- Companies as cards with application counts, and a detail view listing every application there
- Interviews: upcoming list with countdowns, month calendar, full table, reminders in the sidebar
- Admin dashboard: statistics, applications by status, create / view / update / delete users, change roles, suspend or reactivate accounts, send reset links, see and delete any application, post announcements to all users
- Sidebar layout, light and dark mode, responsive on mobile

## Project structure

```
job-tracker-mern/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── pages/          # Home, About, Login, Signup, ForgotPassword, ResetPassword, Dashboard, Profile
│   │   ├── crud/           # Applications (Page), Board (Kanban), Companies, Interviews (+ Update pages)
│   │   ├── admin/          # Admin Dashboard, Update User, User Details, Announcements
│   │   ├── components/     # AppLayout (sidebar), PublicLayout (top bar), Modal, forms, badges, ProtectedRoute...
│   │   ├── utils.js        # small helpers (dates, error message)
│   │   ├── App.jsx         # routes
│   │   ├── index.css       # Tailwind + shared classes
│   │   └── main.jsx        # entry file (+ axios server address and login token)
│   └── .env                # VITE_API_URL
└── server/                 # Express backend
    ├── Models/             # user, company, application, interview, announcement
    ├── Controllers/        # request logic (each one checks the login token first)
    ├── Routers/            # URLs
    ├── database.js         # mongoose connection
    ├── seed.js             # creates admin + demo data
    ├── index.js
    ├── .env                # DB, JWT_SECRET, PORT
    └── Job_Tracker_API.postman_collection.json
```

## How to run

You need Node.js 18 or newer.

**1. Backend** (first terminal)

```bash
cd server
npm install
npm run seed     # creates the admin and demo accounts (only needed once)
npm run dev
```

The API runs on http://localhost:4000.

`server/.env` holds the settings:

```
DB=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/jobtracker
JWT_SECRET=any-long-random-text
PORT=4000
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

**Forgot password emails (optional):** to send real emails with Gmail, turn on 2-step verification in your Google account, create an App Password (Google Account > Security > App passwords), and put your Gmail address in `SMTP_USER` and the 16-letter app password in `SMTP_PASS`. If they are empty, the reset link is shown on the screen instead (development mode).

To use a local MongoDB Community Server (and view it in Compass) instead of Atlas, change the first line to `DB=mongodb://127.0.0.1:27017/jobtracker`.

**2. Frontend** (second terminal)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

### Accounts created by `npm run seed`

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@jobtracker.com | Admin@12345 |
| User | demo@jobtracker.com | Demo@12345 |

On the live website the demo account starts empty.

`npm run seed -- --reset` empties all 4 collections first and starts fresh.

## API endpoints

All routes except signup, login, forgot and reset password need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/users/signup` | Create an account (returns a token) |
| POST | `/users/login` | Log in (returns a token) |
| GET | `/users/profile` | My profile |
| PUT | `/users/updateprofile` | Update my name, email or password |
| DELETE | `/users/deleteprofile` | Delete my account and data |
| POST | `/users/forgotpassword` | Email a reset link (15 minutes) |
| POST | `/users/resetpassword/:token` | Save a new password |
| GET | `/users/dashboard` | My numbers, upcoming interviews, recent applications |
| POST | `/companies/create` | Add a company |
| GET | `/companies/getallcompanies?search=` | List / search my companies |
| GET | `/companies/getcompany/:id` | One company |
| PUT | `/companies/updatecompany/:id` | Update a company |
| DELETE | `/companies/deletecompany/:id` | Delete a company (only if it has no applications) |
| POST | `/applications/create` | Add an application (send `company` id or `companyName`) |
| GET | `/applications/getallapplications?search=&status=` | List / search / filter my applications |
| GET | `/applications/getapplication/:id` | One application |
| PUT | `/applications/updateapplication/:id` | Update an application |
| DELETE | `/applications/deleteapplication/:id` | Delete an application and its interviews |
| PUT | `/applications/updatestatus/:id` | Change only the status (Kanban) |
| GET | `/applications/exportcsv` | Download my applications as CSV |
| POST | `/interviews/create` | Add an interview |
| GET | `/interviews/getallinterviews?result=` | List my interviews |
| GET | `/interviews/upcoming` | Interviews from now on |
| GET | `/interviews/getinterview/:id` | One interview |
| PUT | `/interviews/updateinterview/:id` | Update an interview |
| DELETE | `/interviews/deleteinterview/:id` | Delete an interview |
| GET | `/admin/stats` | Dashboard numbers (admin) |
| POST | `/admin/createuser` | Create a user with a role (admin) |
| GET | `/admin/getallusers?search=` | All users (admin) |
| GET | `/admin/getuser/:id` | One user with everything they saved (admin) |
| PUT | `/admin/suspenduser/:id` | Suspend or reactivate a user (admin) |
| POST | `/admin/sendresetlink/:id` | Email a user a password reset link (admin) |
| PUT | `/admin/updateuser/:id` | Update a user / change role (admin) |
| DELETE | `/admin/deleteuser/:id` | Delete a user and their data (admin) |
| GET | `/admin/getallapplications` | Applications of all users (admin) |
| DELETE | `/admin/deleteapplication/:id` | Delete any application (admin) |
| POST | `/announcements/create` | Post an announcement (admin) |
| GET | `/announcements/getallannouncements` | All announcements (admin) |
| GET | `/announcements/getactive` | Active announcements, shown as a banner (any logged-in user) |
| PUT | `/announcements/updateannouncement/:id` | Edit, show or hide an announcement (admin) |
| DELETE | `/announcements/deleteannouncement/:id` | Delete an announcement (admin) |

## Testing with Postman

Import `server/Job_Tracker_API.postman_collection.json` and run the whole collection. Signup and login save the token automatically, and each create request saves its new id for the next requests.

## Deployment (Vercel)

Live website: https://jobtracker-sage-two.vercel.app (API: https://jobtracker-server.vercel.app)

The repo is deployed as two Vercel projects from the same GitHub repo.

1. **Server project**: Root Directory `server`. Vercel finds `index.js` and runs Express as one function.
   Environment variables: `DB`, `JWT_SECRET`, `CLIENT_URL` (the client's Vercel URL), `GOOGLE_CLIENT_ID`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`.
2. **Client project**: Root Directory `client`, framework Vite. `client/vercel.json` sends every page to `index.html` so React Router handles refreshes.
   Environment variables: `VITE_API_URL` (the server's Vercel URL, no slash at the end), `VITE_GOOGLE_CLIENT_ID`.
3. In MongoDB Atlas, Network Access must allow `0.0.0.0/0`, because Vercel has no fixed IP.
4. In Google Cloud Console, add the client's Vercel URL to Authorized JavaScript origins.

`.env` files and `node_modules` are in `.gitignore`, so they never go to GitHub.
