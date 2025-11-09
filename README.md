# SJBIT Timetable Automation System

A comprehensive fullstack web application for automating class timetable generation with intelligent scheduling, conflict resolution, and batch management for labs.

## Features

### System Access
- Protected system login (Username: `sjbit`, Password: `sjbit@123`)
- Separate portals for Admin, Faculty, and Students

### Admin Features
- **Semester Configuration**: Set up semester details, timings, and student count
- **Course Management**: Add theory courses with hours per week
- **Lab Management**: Add lab courses with session duration and weekly hours
- **Faculty Management**: View registered faculty and assign courses/labs
- **Room Management**: Add lecture halls and labs with capacity
- **Timetable Generation**: 
  - Automatic scheduling Monday-Friday
  - Intelligent batch creation for labs
  - No conflicts (faculty, room, student)
  - Varied lab timings (morning/afternoon rotation)
  - Break and lunch management
- **Leave Management**: Approve/reject faculty leave requests
- **CRUD Operations**: Full delete functionality for all resources

### Faculty Features
- Register and login
- View assigned courses and labs
- View published timetable
- Submit leave requests
- Track leave request status

### Student Features
- Register and login
- View profile with batch assignment
- View published timetable with batch-specific labs

## Technology Stack

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- Vanilla JavaScript
- HTML5 & CSS3
- Responsive design
- Modern gradient UI

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)

### Setup Steps

1. **Install MongoDB**
   - Download from https://www.mongodb.com/try/download/community
   - Install and start MongoDB service

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   - The `.env` file is already configured with default settings
   - MongoDB URI: `mongodb://localhost:27017/sjbit_timetable`
   - Port: `5000`

4. **Start the Application**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Access the Application**
   - Open browser and navigate to: `http://localhost:5000`
   - System Login: Username: `sjbit`, Password: `sjbit@123`

## Usage Guide

### For Administrators

1. **System Login**
   - Enter system credentials (sjbit/sjbit@123)
   - Select Admin Portal
   - Login or Register as admin

2. **Setup Semester**
   - Go to "Semester Config"
   - Enter semester name, student count, timings
   - Save configuration

3. **Add Courses**
   - Go to "Manage Courses"
   - Add theory courses with hours per week
   - Optionally assign faculty

4. **Add Labs**
   - Go to "Manage Labs"
   - Add lab courses with session duration
   - Specify hours per week
   - Optionally assign faculty

5. **Add Rooms**
   - Go to "Manage Rooms"
   - Add lecture halls and labs with capacity

6. **Manage Faculty**
   - View all registered faculty
   - Assign courses and labs to faculty
   - Delete faculty if needed

7. **Generate Timetable**
   - Go to "Generate Timetable"
   - Enter semester name
   - Click "Generate Timetable"
   - Preview the generated schedule
   - Publish or Regenerate

8. **Handle Leave Requests**
   - Go to "Leave Requests"
   - Approve or reject faculty requests

### For Faculty

1. **Register/Login**
   - System login → Faculty Portal
   - Register with details or login
   - Registration automatically adds you to admin's faculty list

2. **View Profile**
   - See assigned courses and labs

3. **View Timetable**
   - Enter semester
   - Load published timetable

4. **Submit Leave**
   - Go to "Leave Request"
   - Select date and enter reason
   - Submit request

### For Students

1. **Register/Login**
   - System login → Student Portal
   - Register with USN and details or login

2. **View Profile**
   - See semester, section, and batch assignment

3. **View Timetable**
   - Enter semester
   - Load published timetable
   - See batch-specific lab schedules

## Timetable Generation Algorithm

The system uses an intelligent scheduling algorithm that:

1. **Batch Creation**: Divides students into batches based on lab capacity
2. **Lab Scheduling**: 
   - Assigns different labs to different batches simultaneously
   - Ensures all batches complete all labs within the week
   - Rotates lab timings between morning and afternoon
3. **Theory Scheduling**: Fills remaining slots with theory courses
4. **Break Management**: Adds 15-min breaks after 2 hours and 45-min lunch
5. **Conflict Resolution**: Ensures no faculty, room, or student conflicts

## Project Structure

```
sjbit-timetable-system/
├── models/              # MongoDB schemas
│   ├── Admin.js
│   ├── Faculty.js
│   ├── Student.js
│   ├── Course.js
│   ├── LabCourse.js
│   ├── Room.js
│   ├── SemesterConfig.js
│   ├── Timetable.js
│   └── LeaveRequest.js
├── routes/              # API routes
│   ├── auth.js
│   ├── admin.js
│   ├── faculty.js
│   ├── student.js
│   └── timetable.js
├── middleware/          # Authentication middleware
│   └── auth.js
├── public/              # Frontend files
│   ├── system-login.html
│   ├── portal-selection.html
│   ├── admin-login.html
│   ├── faculty-login.html
│   ├── student-login.html
│   ├── admin-dashboard.html
│   ├── faculty-dashboard.html
│   ├── student-dashboard.html
│   ├── auth.js
│   ├── admin.js
│   ├── faculty.js
│   ├── student.js
│   └── styles.css
├── server.js            # Main server file
├── package.json
├── .env
└── README.md
```

## API Endpoints

### Authentication
- POST `/api/auth/system-login` - System access
- POST `/api/auth/admin/register` - Admin registration
- POST `/api/auth/admin/login` - Admin login
- POST `/api/auth/faculty/register` - Faculty registration
- POST `/api/auth/faculty/login` - Faculty login
- POST `/api/auth/student/register` - Student registration
- POST `/api/auth/student/login` - Student login

### Admin Routes (Protected)
- POST `/api/admin/semester-config` - Save semester configuration
- GET `/api/admin/semester-config/:semester` - Get semester config
- POST `/api/admin/courses` - Add course
- GET `/api/admin/courses/:semester` - Get courses
- DELETE `/api/admin/courses/:id` - Delete course
- POST `/api/admin/lab-courses` - Add lab course
- GET `/api/admin/lab-courses/:semester` - Get lab courses
- DELETE `/api/admin/lab-courses/:id` - Delete lab course
- GET `/api/admin/faculty` - Get all faculty
- DELETE `/api/admin/faculty/:id` - Delete faculty
- POST `/api/admin/rooms` - Add room
- GET `/api/admin/rooms/:semester` - Get rooms
- DELETE `/api/admin/rooms/:id` - Delete room
- GET `/api/admin/leave-requests` - Get leave requests
- PUT `/api/admin/leave-requests/:id` - Update leave status

### Faculty Routes (Protected)
- GET `/api/faculty/profile` - Get profile
- POST `/api/faculty/leave-request` - Submit leave request
- GET `/api/faculty/leave-requests` - Get my leave requests

### Student Routes (Protected)
- GET `/api/student/profile` - Get profile

### Timetable Routes (Protected)
- POST `/api/timetable/generate` - Generate timetable (Admin)
- PUT `/api/timetable/publish/:id` - Publish timetable (Admin)
- GET `/api/timetable/:semester` - Get published timetable
- GET `/api/timetable/draft/:semester` - Get draft timetable (Admin)

## Security Features

- System-level access control
- JWT-based authentication
- Password hashing with bcryptjs
- Role-based authorization
- Protected API routes

## Future Enhancements

- Email notifications for timetable publication
- PDF export of timetables
- Mobile app version
- Advanced analytics dashboard
- Automated conflict detection alerts
- Multi-section support
- Elective course management

## Support

For issues or questions, please contact the system administrator.

## License

ISC
