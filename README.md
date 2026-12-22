# SwapSkill — Full-Stack Project

**Student:** Sachin Patel  
**Roll No.:** 2500321540158  
**Class:** CSE-DS-C

## What is included

This ZIP contains readable, separated source code for a full-stack skill-exchange prototype.

### Frontend
- Landing page
- User registration
- User login
- Dashboard and profile editing
- Member discovery and search
- Send skill-swap requests
- Responsive CSS and frontend JavaScript

### Backend
- Express server
- Registration and login APIs
- Password hashing using bcrypt
- JWT authentication middleware
- Read and update current user profile
- Search/discover members
- Create and list skill-swap requests

## Important database note

MongoDB has **not** been connected, as requested earlier. The current backend uses temporary in-memory arrays. This means user accounts and requests are lost when the server restarts. This build is suitable for a prototype/demo deployment, not production use with real users. Add a database before using it as a real public service.

## Run locally

1. Install Node.js 18 or later.
2. Extract this ZIP.
3. Open the extracted `SwapSkill_Full_Deployable_Project` folder in VS Code.
4. Open a terminal in that folder and run:

```bash
npm install
```

5. Copy `.env.example` to a new file named `.env`.
6. Change `JWT_SECRET` in `.env` to a long random secret.
7. Start the project:

```bash
npm run dev
```

8. Open `http://localhost:5000`.

The Express backend serves the frontend, so you do not need Live Server or a separate frontend server.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server status |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/users/me` | Get logged-in user's profile |
| PUT | `/api/users/me` | Update profile |
| GET | `/api/users?search=python` | Search members |
| POST | `/api/requests` | Send a swap request |
| GET | `/api/requests` | List sent/received requests |

For protected endpoints, send this HTTP header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Deploy on Render (prototype)

1. Create a GitHub repository and upload the extracted project files.
2. Sign in to Render and choose **New → Web Service**.
3. Connect your GitHub repository.
4. Set **Build Command** to `npm install`.
5. Set **Start Command** to `npm start`.
6. Add environment variable `JWT_SECRET` with a long random value.
7. Deploy. Render will provide a public URL.

Because the frontend is served by Express, the same deployment URL serves both the website and API.

## Before production

- Connect MongoDB or another persistent database.
- Add email verification and password reset.
- Add request accept/reject and notification workflows.
- Add rate limiting, input validation and security headers.
- Use HTTPS and secure cookie-based authentication where appropriate.
- Add tests, logging, backups and privacy/terms pages.
