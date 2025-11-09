# SJBIT Timetable Automation System - Project Structure

## Complete File List

### Root Files
```
├── server.js                 # Main application server
├── package.json              # Node.js dependencies and scripts
├── .env                      # Environment configuration
├── .gitignore               # Git ignore rules
├── verify-setup.js          # Setup verification script
├── README.md                # Main documentation
├── INSTALLATION.md          # Detailed installation guide
├── QUICK_START.md           # Quick start guide
└── PROJECT_STRUCTURE.md     # This file
```

### Backend - Models (Database Schemas)
```
models/
├── Admin.js                 # Admin user schema
├── Faculty.js               # Faculty user schema
├── Student.js               # Student user schema
├── Course.js                # Theory course schema
├── LabCourse.js            # Lab course schema
├── Room.js                  # Room/Lab schema
├── SemesterConfig.js       # Semester configuration schema
├── Timetable.js            # Generated timetable schema
└── LeaveRequest.js         # Faculty leave request schema
```

### Backend - Routes (API Endpoints)
```
routes/
├── auth.js                  # Authentication routes (login/register)
├── admin.js                 # Admin management routes
├── faculty.js               # Faculty routes
├── student.js               # Student routes
└── timetable.js            # Timetable generation routes
```

### Backend - Middleware
```
middleware/
└── auth.js                  # JWT authentication middleware
```

### Frontend - HTML Pages
```
public/
├── system-login.html        # System access page
├── portal-selection.html    # Portal selection page
├── admin-login.html         # Admin login/register page
├── faculty-login.html       # Faculty login/register page
├── student-login.html       # Student login/register page
├── admin-dashboard.html     # Admin dashboard
├── faculty-dashboard.html   # Faculty dashboard
└── student-dashboard.html   # Student dashboard
```

### Frontend - JavaScript Files
```
public/
├── auth.js                  # Authentication utilities
├── admin.js                 # Admin dashboard logic
├── faculty.js               # Faculty dashboard logic
└── student.js               # Student dashboard logic
```

### Frontend - Styles
```
public/
└── styles.css               # Complete application styling
```

## File Descriptions

### Core Application Files

**server.js**
- Express server setup
- MongoDB connection
- Route mounting
- Static file serving
- Port configuration

**package.json**
- Project metadata
- Dependencies list
- NPM scripts (start, dev, verify)
- Version information

**.env**
- Environment variables
- Database connection string
- JWT secret key
- System credentials
- Port configuration

### Database Models

**Admin.js**
- Admin user authentication
- Profile information
- Timestamps

**Faculty.js**
- Faculty authentication
- Department and contact info
- Course and lab assignments
- Reference to assigned courses/labs

**Student.js**
- Student authentication
- USN (University Serial Number)
- Semester and section
- Batch assignment

**Course.js**
- Theory course details
- Course code and name
- Hours per week
- Faculty assignment
- Semester association

**LabCourse.js**
- Lab course details
- Lab code and name
- Hours per session
- Hours per week
- Faculty assignment
- Semester association

**Room.js**
- Room/Lab details
- Room number
- Type (lecture/lab)
- Capacity
- Semester association

**SemesterConfig.js**
- Semester settings
- Total students
- Number of sections
- College timings
- Break durations

**Timetable.js**
- Generated schedule
- Semester association
- Publication status
- Schedule data structure
- Timestamps

**LeaveRequest.js**
- Faculty leave requests
- Date and reason
- Approval status
- Faculty reference

### API Routes

**auth.js**
- System login verification
- Admin registration/login
- Faculty registration/login
- Student registration/login
- JWT token generation

**admin.js**
- Semester configuration CRUD
- Course management CRUD
- Lab course management CRUD
- Faculty management
- Room management CRUD
- Leave request handling
- Faculty-course assignment

**faculty.js**
- Profile retrieval
- Leave request submission
- Leave request tracking

**student.js**
- Profile retrieval
- Batch information

**timetable.js**
- Timetable generation algorithm
- Timetable publishing
- Draft timetable management
- Slot modification
- Available faculty lookup
- Batch creation logic
- Conflict resolution

### Frontend Pages

**system-login.html**
- System access control
- Credential verification
- Redirect to portal selection

**portal-selection.html**
- Three portal cards
- Navigation to respective logins
- Visual portal selection

**admin-login.html**
- Admin login form
- Admin registration form
- Tab switching
- Form validation

**faculty-login.html**
- Faculty login form
- Faculty registration form
- Department and contact fields
- Tab switching

**student-login.html**
- Student login form
- Student registration form
- USN and section fields
- Tab switching

**admin-dashboard.html**
- Sidebar navigation
- Semester configuration form
- Course management interface
- Lab management interface
- Faculty list and assignment
- Room management interface
- Timetable generation
- Leave request management

**faculty-dashboard.html**
- Profile display
- Timetable viewer
- Leave request form
- Leave status tracking

**student-dashboard.html**
- Profile display
- Timetable viewer
- Batch information

### Frontend JavaScript

**auth.js**
- Login function
- Register function
- Logout function
- Token management
- Auth header generation
- Auth checking

**admin.js**
- Section navigation
- Form submissions
- Data loading functions
- CRUD operations
- Timetable preview
- Faculty assignment
- Delete confirmations

**faculty.js**
- Profile loading
- Timetable display
- Leave request submission
- Request status tracking

**student.js**
- Profile loading
- Timetable display
- Batch-specific view

**styles.css**
- Global styles
- Login page styling
- Dashboard layout
- Form styling
- Table styling
- Button styles
- Responsive design
- Color scheme
- Animations

### Documentation Files

**README.md**
- Project overview
- Feature list
- Technology stack
- Installation instructions
- Usage guide
- API documentation
- Project structure
- Security features

**INSTALLATION.md**
- Detailed prerequisites
- Step-by-step installation
- OS-specific instructions
- Configuration guide
- Troubleshooting
- System requirements
- Security recommendations
- Production deployment

**QUICK_START.md**
- 5-minute installation
- 10-minute setup
- Test scenarios
- Common issues
- Quick tips
- Default credentials

**PROJECT_STRUCTURE.md**
- This file
- Complete file listing
- File descriptions
- Directory organization

### Utility Files

**verify-setup.js**
- Node.js version check
- Environment variable verification
- MongoDB connection test
- Setup validation
- Helpful error messages

**.gitignore**
- node_modules exclusion
- .env file protection
- Log file exclusion
- OS-specific files

## Directory Structure Visualization

```
sjbit-timetable-system/
│
├── 📄 Configuration Files
│   ├── package.json
│   ├── .env
│   ├── .gitignore
│   └── verify-setup.js
│
├── 📄 Documentation
│   ├── README.md
│   ├── INSTALLATION.md
│   ├── QUICK_START.md
│   └── PROJECT_STRUCTURE.md
│
├── 🖥️ Backend
│   ├── server.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Faculty.js
│   │   ├── Student.js
│   │   ├── Course.js
│   │   ├── LabCourse.js
│   │   ├── Room.js
│   │   ├── SemesterConfig.js
│   │   ├── Timetable.js
│   │   └── LeaveRequest.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── faculty.js
│   │   ├── student.js
│   │   └── timetable.js
│   └── middleware/
│       └── auth.js
│
└── 🌐 Frontend
    └── public/
        ├── 📄 HTML Pages
        │   ├── system-login.html
        │   ├── portal-selection.html
        │   ├── admin-login.html
        │   ├── faculty-login.html
        │   ├── student-login.html
        │   ├── admin-dashboard.html
        │   ├── faculty-dashboard.html
        │   └── student-dashboard.html
        ├── 📜 JavaScript
        │   ├── auth.js
        │   ├── admin.js
        │   ├── faculty.js
        │   └── student.js
        └── 🎨 Styles
            └── styles.css
```

## File Count Summary

- **Total Files**: 38
- **Backend Files**: 15
  - Models: 9
  - Routes: 5
  - Middleware: 1
- **Frontend Files**: 13
  - HTML: 8
  - JavaScript: 4
  - CSS: 1
- **Configuration**: 4
- **Documentation**: 4
- **Utilities**: 2

## Technology Distribution

### Backend Technologies
- **Node.js**: 15 files
- **Express.js**: Routes and middleware
- **MongoDB/Mongoose**: 9 model files
- **JWT**: Authentication
- **bcryptjs**: Password hashing

### Frontend Technologies
- **HTML5**: 8 pages
- **Vanilla JavaScript**: 4 files
- **CSS3**: 1 stylesheet
- **Fetch API**: AJAX requests
- **LocalStorage**: Token management

## Key Features by File

### Authentication Flow
1. `system-login.html` → System access
2. `portal-selection.html` → Portal choice
3. `*-login.html` → User authentication
4. `auth.js` (routes) → Token generation
5. `auth.js` (public) → Token management
6. `auth.js` (middleware) → Route protection

### Timetable Generation Flow
1. `admin-dashboard.html` → Configuration UI
2. `admin.js` (public) → Form handling
3. `admin.js` (routes) → Data storage
4. `timetable.js` (routes) → Generation algorithm
5. `Timetable.js` (model) → Data structure
6. `*-dashboard.html` → Display

### Data Flow
1. User Input → HTML Forms
2. JavaScript → Fetch API
3. Express Routes → Validation
4. Mongoose Models → MongoDB
5. Response → JSON
6. JavaScript → DOM Update

## Maintenance Guide

### Adding New Features

**New Model:**
1. Create file in `models/`
2. Define schema
3. Export model

**New Route:**
1. Create file in `routes/`
2. Define endpoints
3. Add middleware
4. Mount in `server.js`

**New Page:**
1. Create HTML in `public/`
2. Create JS file in `public/`
3. Link in navigation
4. Add styles in `styles.css`

### Modifying Existing Features

**Update Model:**
- Edit schema in `models/`
- Update related routes
- Update frontend forms

**Update Route:**
- Edit logic in `routes/`
- Update frontend API calls
- Test with Postman

**Update UI:**
- Edit HTML structure
- Update JavaScript logic
- Modify CSS styling

## Deployment Checklist

- [ ] All files present
- [ ] Dependencies installed
- [ ] MongoDB configured
- [ ] Environment variables set
- [ ] Verification passed
- [ ] Security configured
- [ ] Documentation reviewed
- [ ] Backup created

## Version Control

Recommended Git structure:
```
main/
├── feature/timetable-generation
├── feature/leave-management
├── feature/batch-creation
└── hotfix/security-patch
```

## Backup Strategy

Important files to backup:
1. `.env` - Configuration
2. `models/` - Database schemas
3. `routes/` - Business logic
4. `public/` - Frontend code
5. MongoDB database - Data

## Support Files

For questions about specific files:
- **Installation**: See INSTALLATION.md
- **Usage**: See QUICK_START.md
- **Features**: See README.md
- **Structure**: This file
