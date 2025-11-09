# Quick Start Guide - SJBIT Timetable System

## Installation (5 minutes)

### Step 1: Install MongoDB
1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Install with default settings
3. MongoDB will start automatically

### Step 2: Install Node.js Dependencies
Open terminal in project folder and run:
```bash
npm install
```

### Step 3: Start the Application
```bash
npm start
```

You should see:
```
MongoDB Connected
Server running on port 5000
Access the application at http://localhost:5000
```

## First Time Setup (10 minutes)

### 1. System Access
- Open browser: `http://localhost:5000`
- Username: `sjbit`
- Password: `sjbit@123`

### 2. Create Admin Account
- Click "Admin Portal"
- Click "Register" tab
- Fill in your details
- Click Register

### 3. Configure Semester
- Go to "Semester Config"
- Example:
  - Semester: `3rd Sem`
  - Total Students: `60`
  - Sections: `1`
  - Start Time: `09:00`
  - End Time: `17:00`
- Click "Save Configuration"

### 4. Add Rooms
- Go to "Manage Rooms"
- Add Lecture Halls:
  - Room Number: `LH-101`, Type: `Lecture Hall`, Capacity: `60`
  - Room Number: `LH-102`, Type: `Lecture Hall`, Capacity: `60`
- Add Labs:
  - Room Number: `LAB-1`, Type: `Laboratory`, Capacity: `20`
  - Room Number: `LAB-2`, Type: `Laboratory`, Capacity: `20`
  - Room Number: `LAB-3`, Type: `Laboratory`, Capacity: `20`

### 5. Register Faculty
- Logout from admin
- Go back to portal selection
- Click "Faculty Portal"
- Register 3-4 faculty members with different usernames

### 6. Add Courses (Login as Admin)
- Login as admin again
- Go to "Manage Courses"
- Add courses:
  - Course Code: `CS301`, Name: `Data Structures`, Hours/Week: `4`
  - Course Code: `CS302`, Name: `Database Systems`, Hours/Week: `4`
  - Course Code: `CS303`, Name: `Operating Systems`, Hours/Week: `3`
- Assign faculty to each course from dropdown

### 7. Add Labs
- Go to "Manage Labs"
- Add labs:
  - Lab Code: `CS301L`, Name: `DS Lab`, Hours/Session: `2`, Hours/Week: `2`
  - Lab Code: `CS302L`, Name: `DBMS Lab`, Hours/Session: `2`, Hours/Week: `2`
  - Lab Code: `CS303L`, Name: `OS Lab`, Hours/Session: `2`, Hours/Week: `2`
- Assign faculty to each lab

### 8. Generate Timetable
- Go to "Generate Timetable"
- Enter semester: `3rd Sem`
- Click "Generate Timetable"
- Review the preview
- Click "Publish Timetable"

### 9. Test Faculty View
- Logout
- Login as faculty
- Go to "My Timetable"
- Enter semester: `3rd Sem`
- Click "Load Timetable"

### 10. Test Student View
- Logout
- Register as student
- View timetable with batch assignments

## Common Issues

### MongoDB Connection Error
**Problem**: `MongoDB Error: connect ECONNREFUSED`
**Solution**: Make sure MongoDB service is running
- Windows: Check Services → MongoDB Server
- Mac/Linux: Run `sudo systemctl start mongod`

### Port Already in Use
**Problem**: `Error: listen EADDRINUSE: address already in use :::5000`
**Solution**: Change port in `.env` file:
```
PORT=3000
```

### Cannot Find Module
**Problem**: `Error: Cannot find module 'express'`
**Solution**: Run `npm install` again

## Testing the System

### Test Scenario 1: Complete Workflow
1. Admin creates semester config
2. Admin adds 3 courses and 3 labs
3. Admin adds 3 rooms (1 lecture, 2 labs)
4. Faculty registers (3 people)
5. Admin assigns courses to faculty
6. Admin generates timetable
7. Admin publishes timetable
8. Faculty views timetable
9. Student registers and views timetable

### Test Scenario 2: Leave Request
1. Faculty submits leave request
2. Admin views leave requests
3. Admin approves/rejects
4. Faculty checks status

### Test Scenario 3: Batch Management
1. Set total students to 60
2. Add lab with capacity 20
3. Generate timetable
4. Verify 3 batches (A, B, C) are created
5. Verify each batch gets all labs in the week

## Tips

1. **Always set semester config first** before adding courses/labs
2. **Use consistent semester names** (e.g., "3rd Sem" everywhere)
3. **Add enough rooms** for the number of courses and labs
4. **Register faculty before assigning** courses to them
5. **Lab capacity** determines batch size (students ÷ capacity = batches)
6. **Preview before publishing** - you can regenerate if needed

## Default Credentials

**System Access:**
- Username: `sjbit`
- Password: `sjbit@123`

**Admin/Faculty/Student:**
- Create your own during registration

## Next Steps

After setup, you can:
- Add more courses and labs
- Manage faculty assignments
- Handle leave requests
- Regenerate timetables as needed
- Delete and modify resources

## Need Help?

Check the main README.md for:
- Complete API documentation
- Project structure
- Advanced features
- Troubleshooting guide
