# 🎯 Interview Prep App

A full-stack web application designed to help candidates prepare for technical interviews through **role-based quizzes, performance tracking, leaderboards, personal notes, and secure authentication**.

The platform provides targeted interview practice across areas such as **Cybersecurity/SOC, Data Analytics, Networking, IT Support, Python, Software Development, Databases, Testing, and Management**.

---

## 🚀 Live Demo

> 🚧 Deployment in progress

**Live Application:** `Coming Soon`

**Backend API:** `Coming Soon`

**GitHub Repository:**
https://github.com/SanketSP90/interview-prep-app

---

## 📌 Project Overview

Preparing for technical interviews often requires practicing questions across multiple technologies and job roles.

The **Interview Prep App** provides a centralized platform where users can:

* Create an account and securely log in
* Select interview preparation categories
* Attempt role-specific quizzes
* Track quiz scores and performance
* View their quiz history
* Compete through a leaderboard
* Create and manage personal study notes
* Reset forgotten passwords using security questions
* Access a dedicated profile
* Allow administrators to manage and monitor the platform

The application follows a **React + Node.js + Express + MongoDB** architecture.

---

## ✨ Features

### 👤 User Features

* 🔐 User registration and login
* 🔑 JWT-based authentication
* 🔄 Forgot-password functionality
* 🛡️ Security-question-based password reset
* 👤 User profile
* 📝 Personal study notes
* ➕ Add notes
* ✏️ Edit notes
* 🗑️ Delete notes
* 📚 Role-based interview quizzes
* 📊 Quiz score tracking
* 🏆 Leaderboard
* 📈 Performance history
* 🎯 Multiple interview preparation categories

---

### 🧠 Quiz System

The application includes role-oriented question banks covering areas such as:

* 🛡️ SOC / Security Analyst
* 📊 Data Analyst
* 🌐 Network Engineer
* 🖥️ IT Support
* 🐍 Python
* 💻 Software Development
* 🗄️ Databases
* 🧪 Testing
* 📋 Management

Each quiz contains:

* Multiple-choice questions
* Difficulty levels
* Category-specific questions
* Score calculation
* Result tracking
* Attempt history

---

### 🏆 Leaderboard

Users can compare their best performance with other participants.

The leaderboard:

* Calculates percentage-based scores
* Tracks best performance by category
* Displays user display names
* Excludes flagged quiz attempts
* Protects users' private information such as email addresses

---

### 📝 Personal Notes

Users can maintain their own interview preparation notes.

Supported operations:

* Create notes
* View notes
* Edit notes
* Delete notes

Notes are associated with the authenticated user.

---

### 👨‍💼 Admin Functionality

The application includes a protected administrative area.

Admin access is verified on the backend using the user's database record rather than relying only on frontend state.

This prevents a normal user from simply modifying client-side data to gain administrative access.

---

## 🔐 Authentication & Security

The backend implements several security mechanisms.

### JWT Authentication

Authenticated requests use JSON Web Tokens.

The backend verifies the token before allowing access to protected resources.

### Password Hashing

Passwords are securely hashed using:

```text
bcrypt
```

### Protected Routes

Authentication middleware protects resources such as:

* Profile
* Notes
* Quiz results
* Leaderboard

### Admin Authorization

Administrative routes use an additional authorization middleware that verifies the user's `isAdmin` value directly from MongoDB.

### Environment Variables

Sensitive configuration is stored using environment variables rather than committed to GitHub.

Examples include:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

> Never commit `.env` files containing real credentials or secrets.

---

## 🏗️ System Architecture

```text
                    ┌──────────────────────┐
                    │       User           │
                    │   Web Browser        │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   React Frontend     │
                    │                      │
                    │ • Login/Register     │
                    │ • Dashboard          │
                    │ • Quiz               │
                    │ • Profile            │
                    │ • Notes              │
                    │ • Leaderboard        │
                    │ • Admin Panel        │
                    └──────────┬───────────┘
                               │
                         HTTP / REST API
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Node.js + Express    │
                    │      Backend         │
                    │                      │
                    │ • Authentication     │
                    │ • Authorization      │
                    │ • Quiz Results       │
                    │ • Notes              │
                    │ • Leaderboard        │
                    │ • User Management    │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │      MongoDB         │
                    │                      │
                    │ • Users              │
                    │ • Notes              │
                    │ • Quiz Results       │
                    └──────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend

| Technology       | Purpose                   |
| ---------------- | ------------------------- |
| React            | User interface            |
| JavaScript       | Application logic         |
| Axios            | API communication         |
| Chart.js         | Performance visualization |
| React Chart.js 2 | React chart integration   |
| CSS              | Styling                   |

### Backend

| Technology | Purpose                   |
| ---------- | ------------------------- |
| Node.js    | Runtime environment       |
| Express.js | REST API framework        |
| Mongoose   | MongoDB ODM               |
| JWT        | Authentication            |
| bcrypt     | Password hashing          |
| CORS       | Cross-origin requests     |
| dotenv     | Environment configuration |

### Database

```text
MongoDB
```

### Development Tools

```text
Git
GitHub
Visual Studio Code
npm
```

---

## 📂 Project Structure

```text
interview-prep-app/
│
├── client/
│   │
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── index.html
│   │   ├── logo192.png
│   │   ├── logo512.png
│   │   ├── manifest.json
│   │   └── robots.txt
│   │
│   ├── src/
│   │   │
│   │   ├── components/
│   │   │   ├── AdminPanel.js
│   │   │   ├── AuthLayout.js
│   │   │   ├── Dashboard.js
│   │   │   ├── ForgotPassword.js
│   │   │   ├── Leaderboard.js
│   │   │   ├── Login.js
│   │   │   ├── Navbar.js
│   │   │   ├── NotFound.js
│   │   │   ├── Profile.js
│   │   │   ├── Quiz.js
│   │   │   └── Register.js
│   │   │
│   │   ├── data/
│   │   │   ├── quizBank.js
│   │   │   └── securityQuestions.js
│   │   │
│   │   ├── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── index.js
│   │   └── theme.js
│   │
│   └── package.json
│
├── models/
│   └── User.js
│
├── scripts/
│   └── seedAdmin.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

---

# ⚙️ Installation & Setup

## 1. Clone the Repository

```bash
git clone https://github.com/SanketSP90/interview-prep-app.git
```

Move into the project:

```bash
cd interview-prep-app
```

---

## 2. Install Backend Dependencies

Run:

```bash
npm install
```

---

## 3. Install Frontend Dependencies

Move into the client directory:

```bash
cd client
```

Then:

```bash
npm install
```

Return to the project root:

```bash
cd ..
```

---

# 🔑 Environment Variables

## Backend

Create a `.env` file in the root directory:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Example:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/interview-prep
JWT_SECRET=your_long_random_secret
```

> Replace the example values with your actual credentials.

---

## Frontend

Create:

```text
client/.env
```

Add:

```env
REACT_APP_API_URL=http://localhost:5000
```

For production, replace the local backend URL with your deployed API URL.

---

# ▶️ Running the Application

## Start Backend

From the project root:

```bash
node server.js
```

The backend will run on the configured port or:

```text
http://localhost:5000
```

---

## Start Frontend

Open another terminal:

```bash
cd client
npm start
```

The React application will normally be available at:

```text
http://localhost:3000
```

---

# 🧪 API Health Check

The backend provides a health-check endpoint:

```text
GET /health
```

When the server is running, opening:

```text
http://localhost:5000/health
```

should return:

```json
{
  "success": true,
  "status": "ok"
}
```

---

# 🔌 Main API Endpoints

## Authentication

```text
POST /register
POST /login
POST /forgot-password/question
POST /forgot-password/reset
```

## User

```text
GET /profile
```

## Notes

```text
POST /add-note
GET /notes
PUT /edit-note/:noteId
DELETE /delete-note/:noteId
```

## Quiz

```text
POST /quiz-result
```

## Leaderboard

```text
GET /leaderboard
```

## Health

```text
GET /health
```

---

# 🗃️ Database Model

The application uses a MongoDB `User` model containing user-related information such as:

* Email
* Password
* Display name
* Security question
* Security answer
* Admin status
* Personal notes
* Quiz results

Quiz results store information including:

* Score
* Total questions
* Category
* Category name
* Quiz mode
* Flag status
* Violation count

---

# 👨‍💼 Admin Account

Administrative accounts are intentionally not created through the normal registration endpoint.

The project includes:

```text
scripts/seedAdmin.js
```

which can be used to create an administrator account.

This helps prevent users from simply submitting an `isAdmin` value during registration.

---

# 📊 Quiz Performance

Quiz results are stored in MongoDB after authenticated users complete a quiz.

The application can use the stored results to provide:

* Score history
* Category performance
* Best scores
* Leaderboard rankings
* Performance visualization

---

# 🔒 Security Considerations

The project follows several security practices:

* Password hashing with bcrypt
* JWT-based authentication
* Protected API routes
* Database-level admin authorization
* Environment variables for secrets
* No `.env` files committed to Git
* User-specific note access
* Private user information excluded from leaderboard responses

For production deployment, additional security hardening is recommended, including:

* Restricting CORS to the production frontend
* Adding rate limiting
* Adding request validation
* Using secure cookies or carefully managed token storage
* Enabling HTTPS
* Implementing stronger password policies
* Adding structured logging and monitoring

---

# 🌐 Deployment

The application can be deployed using:

### Frontend

```text
Render / Vercel / Netlify
```

### Backend

```text
Render / Railway / similar Node.js hosting
```

### Database

```text
MongoDB Atlas
```

Recommended production architecture:

```text
React Frontend
       │
       ▼
Frontend Hosting
       │
       │ REST API
       ▼
Node.js + Express
       │
       ▼
MongoDB Atlas
```

---

# 📸 Screenshots

Add screenshots of the application here after deployment.

Recommended screenshots:

### Login

```text
![Login Screen](screenshots/login.png)
```

### Dashboard

```text
![Dashboard](screenshots/dashboard.png)
```

### Quiz

```text
![Quiz](screenshots/quiz.png)
```

### Leaderboard

```text
![Leaderboard](screenshots/leaderboard.png)
```

### Admin Panel

```text
![Admin Panel](screenshots/admin-panel.png)
```

---

# 🗺️ Future Improvements

Potential future enhancements include:

* [ ] Add more interview categories
* [ ] Expand the question bank
* [ ] Add difficulty-based quizzes
* [ ] Add timed mock interviews
* [ ] Add detailed performance analytics
* [ ] Add question explanations
* [ ] Add randomized question sets
* [ ] Add pagination for leaderboards
* [ ] Add email-based password recovery
* [ ] Add rate limiting
* [ ] Improve production security
* [ ] Add automated testing
* [ ] Add CI/CD using GitHub Actions
* [ ] Add Docker support
* [ ] Add production monitoring

---

# 🎓 Project Purpose

This project was developed as a practical full-stack application demonstrating skills in:

* Frontend development
* REST API development
* Database integration
* Authentication
* Authorization
* CRUD operations
* State management
* API integration
* Security fundamentals
* Git and GitHub
* Full-stack application architecture

---

# 👨‍💻 Author

## Sanket Panmand

**M.Sc. Computer Science**

Interested in:

* Full-Stack Development
* Data Analytics
* Networking
* IT Support
* Cybersecurity

### GitHub

https://github.com/SanketSP90

---

# 📄 License

This project is currently available for educational and portfolio purposes.

If you intend to distribute or reuse the project commercially, add an appropriate open-source license such as MIT after reviewing its terms.

---

## ⭐ If you found this project useful

Consider giving the repository a ⭐ on GitHub.
