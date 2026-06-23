OnlineAuctionPlatform/
│
├── 📁 public/                     # Static files (served directly)
│   ├── 📁 css/
│   │   └── style.css             # Custom styles
│   ├── 📁 js/
│   │   ├── main.js               # Common scripts
│   │   ├── countdown.js          # Timer logic for auctions
│   │   └── bid.js                # Handle bid submission and updates
│   └── 📁 images/                # Uploaded item images or site assets
│
├── 📁 views/                     # Frontend HTML pages rendered with EJS or pure HTML
│   ├── index.html               # Homepage: list of auctions
│   ├── login.html               # User login page
│   ├── register.html            # User registration
│   ├── dashboard.html           # User dashboard (seller/bidder)
│   ├── item-details.html        # Single auction page with live bidding
│   ├── create-auction.html      # Form to list a new item
│   └── admin-panel.html         # Admin features (optional)
│
├── 📁 routes/                    # Backend route handlers
│   ├── userRoutes.js            # Auth, profile
│   ├── itemRoutes.js            # Listing, item details
│   └── bidRoutes.js             # Bidding logic
│
├── 📁 controllers/              # Route logic separated
│   ├── userController.js
│   ├── itemController.js
│   └── bidController.js
│
├── 📁 models/                   # SQL query files or ORM models
│   ├── db.js                    # DB connection setup
│   ├── userModel.js
│   ├── itemModel.js
│   └── bidModel.js
│
├── 📁 config/
│   └── config.js                # DB config, constants
│
├── 📁 middleware/
│   └── authMiddleware.js        # Protect routes
│
├── 📁 uploads/                  # For item images (if uploading enabled)
│
├── server.js                   # Main Express server setup
├── package.json
└── README.md
