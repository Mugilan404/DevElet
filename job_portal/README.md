jobquest/
├── client/                         # Frontend (HTML/CSS/JS)
│   ├── assets/                     # Images, logos, etc.
│   ├── css/
│   │   └── style.css               # Global styles
│   ├── js/
│   │   └── main.js                 # DOM interaction & API calls (vanilla JS or fetch/AJAX)
│   ├── pages/                      # Page-specific HTML files
│   │   ├── index.html              # Homepage
│   │   ├── login.html              # Login Page
│   │   ├── register.html           # Register Page
│   │   ├── job-listings.html       # All jobs page
│   │   ├── job-details.html        # Job details page
│   │   ├── post-job.html           # Employer job post form
│   │   ├── dashboard.html          # User dashboard
│   │   └── apply-job.html          # Apply to job form
│   └── favicon.ico

├── server/                         # Backend (Node.js + Express)
│   ├── config/
│   │   ├── db.js                   # DB connection
│   │   └── dotenv.js               # Environment config
│   ├── controllers/                # Route logic
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   └── applicationController.js
│   ├── middlewares/               # Middleware (e.g., auth, error)
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/                     # SQL Models or Query Functions
│   │   ├── User.js
│   │   ├── Job.js
│   │   ├── Application.js
│   │   └── index.js
│   ├── routes/                     # Express routes
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   └── applicationRoutes.js
│   ├── uploads/                    # For resumes or company logos
│   ├── utils/                      # Helper functions (e.g., JWT, email)
│   ├── views/                      # (Optional) If using templating like EJS
│   ├── .env
│   ├── app.js                      # Main Express app
│   └── server.js                   # Server entry point

├── database/
│   ├── schema.sql                  # SQL schema (users, jobs, applications)
│   ├── migrations/                 # SQL migration files
│   └── seeders/                    # Dummy job/user data

├── README.md
├── .gitignore
└── package.json
