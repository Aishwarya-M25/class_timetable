# Installation Guide - SJBIT Timetable Automation System

## Prerequisites

Before installing the application, ensure you have the following installed on your system:

### 1. Node.js (Required)
- **Version**: 14.x or higher
- **Download**: https://nodejs.org/
- **Verify Installation**:
  ```bash
  node --version
  npm --version
  ```

### 2. MongoDB (Required)
- **Version**: 4.4 or higher
- **Download**: https://www.mongodb.com/try/download/community

#### MongoDB Installation by OS:

**Windows:**
1. Download MongoDB Community Server MSI installer
2. Run installer with default settings
3. MongoDB will install as a Windows Service and start automatically
4. Default port: 27017

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

## Installation Steps

### Step 1: Extract/Clone Project
If you received a ZIP file, extract it to your desired location.

### Step 2: Open Terminal/Command Prompt
Navigate to the project directory:
```bash
cd path/to/sjbit-timetable-system
```

### Step 3: Install Dependencies
Run the following command to install all required Node.js packages:
```bash
npm install
```

This will install:
- express (Web framework)
- mongoose (MongoDB ODM)
- bcryptjs (Password hashing)
- jsonwebtoken (Authentication)
- cors (Cross-origin resource sharing)
- dotenv (Environment variables)
- nodemon (Development auto-reload)

**Expected Output:**
```
added 150 packages, and audited 151 packages in 15s
```

### Step 4: Verify Setup
Run the verification script to check if everything is configured correctly:
```bash
npm run verify
```

**Expected Output:**
```
🔍 Verifying SJBIT Timetable System Setup...

✓ Node.js Version: v16.x.x

📋 Environment Variables:
  PORT: 5000
  MONGODB_URI: mongodb://localhost:27017/sjbit_timetable
  JWT_SECRET: Set ✓
  SYSTEM_USERNAME: sjbit
  SYSTEM_PASSWORD: Set ✓

🔌 Testing MongoDB Connection...
✓ MongoDB Connected Successfully!
  Database: sjbit_timetable
  Host: localhost

✅ Setup Verification Complete!
```

### Step 5: Start the Application

**Production Mode:**
```bash
npm start
```

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Expected Output:**
```
MongoDB Connected
Server running on port 5000
Access the application at http://localhost:5000
```

### Step 6: Access the Application
Open your web browser and navigate to:
```
http://localhost:5000
```

You should see the SJBIT System Login page.

## Configuration

### Environment Variables (.env file)

The `.env` file contains all configuration settings:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sjbit_timetable
JWT_SECRET=sjbit_secret_key_2024
SYSTEM_USERNAME=sjbit
SYSTEM_PASSWORD=sjbit@123
```

**Customization Options:**

1. **Change Port:**
   ```env
   PORT=3000
   ```

2. **Change Database Name:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/your_database_name
   ```

3. **Change System Credentials:**
   ```env
   SYSTEM_USERNAME=your_username
   SYSTEM_PASSWORD=your_password
   ```

4. **Use MongoDB Atlas (Cloud):**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sjbit_timetable
   ```

## Troubleshooting

### Issue 1: MongoDB Connection Failed

**Error Message:**
```
MongoDB Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

1. **Check if MongoDB is running:**
   - Windows: Open Services → Find "MongoDB Server" → Start
   - Mac: `brew services list` → `brew services start mongodb-community`
   - Linux: `sudo systemctl status mongod` → `sudo systemctl start mongod`

2. **Check MongoDB port:**
   ```bash
   # Default port is 27017
   netstat -an | grep 27017
   ```

3. **Restart MongoDB:**
   - Windows: Services → MongoDB Server → Restart
   - Mac: `brew services restart mongodb-community`
   - Linux: `sudo systemctl restart mongod`

### Issue 2: Port Already in Use

**Error Message:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solutions:**

1. **Change port in .env:**
   ```env
   PORT=3000
   ```

2. **Kill process using the port:**
   - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
   - Mac/Linux: `lsof -ti:5000 | xargs kill -9`

### Issue 3: Module Not Found

**Error Message:**
```
Error: Cannot find module 'express'
```

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Issue 4: Permission Denied (Linux/Mac)

**Error Message:**
```
EACCES: permission denied
```

**Solution:**
```bash
# Fix npm permissions
sudo chown -R $USER:$GROUP ~/.npm
sudo chown -R $USER:$GROUP ~/.config
```

### Issue 5: MongoDB Authentication Failed

**Error Message:**
```
MongoServerError: Authentication failed
```

**Solution:**
If you have authentication enabled on MongoDB, update .env:
```env
MONGODB_URI=mongodb://username:password@localhost:27017/sjbit_timetable
```

## Verification Checklist

Before using the application, verify:

- [ ] Node.js is installed (v14+)
- [ ] MongoDB is installed and running
- [ ] `npm install` completed successfully
- [ ] `npm run verify` shows all checks passed
- [ ] Application starts without errors
- [ ] Browser can access http://localhost:5000
- [ ] System login page loads correctly

## Post-Installation

After successful installation:

1. **Create Admin Account:**
   - Access system with sjbit/sjbit@123
   - Go to Admin Portal
   - Register as admin

2. **Configure First Semester:**
   - Follow QUICK_START.md for initial setup

3. **Backup Configuration:**
   - Keep a copy of your .env file
   - Document your system credentials

## System Requirements

### Minimum Requirements:
- **CPU**: Dual-core processor
- **RAM**: 2 GB
- **Storage**: 500 MB free space
- **OS**: Windows 10, macOS 10.14+, Ubuntu 18.04+
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

### Recommended Requirements:
- **CPU**: Quad-core processor
- **RAM**: 4 GB
- **Storage**: 1 GB free space
- **Network**: Stable internet for MongoDB Atlas (if using cloud)

## Security Recommendations

1. **Change Default Credentials:**
   - Update SYSTEM_USERNAME and SYSTEM_PASSWORD in .env
   - Use strong passwords for admin accounts

2. **Secure JWT Secret:**
   - Generate a random JWT_SECRET:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - Update in .env file

3. **Enable MongoDB Authentication:**
   - Create MongoDB users with specific roles
   - Update connection string with credentials

4. **Use HTTPS in Production:**
   - Set up SSL/TLS certificates
   - Use reverse proxy (nginx/Apache)

## Production Deployment

For production deployment:

1. **Use Process Manager:**
   ```bash
   npm install -g pm2
   pm2 start server.js --name sjbit-timetable
   pm2 startup
   pm2 save
   ```

2. **Set NODE_ENV:**
   ```env
   NODE_ENV=production
   ```

3. **Use MongoDB Atlas:**
   - Create cluster at mongodb.com
   - Update MONGODB_URI with Atlas connection string

4. **Enable Logging:**
   - Configure application logging
   - Monitor error logs

## Getting Help

If you encounter issues:

1. Check this installation guide
2. Review QUICK_START.md
3. Check README.md for API documentation
4. Verify all prerequisites are met
5. Check MongoDB and Node.js logs

## Next Steps

After installation:
- Read QUICK_START.md for first-time setup
- Review README.md for feature documentation
- Start with test data to understand the system
- Configure your actual semester data

## Uninstallation

To remove the application:

1. **Stop the application:**
   ```bash
   # If using pm2
   pm2 stop sjbit-timetable
   pm2 delete sjbit-timetable
   ```

2. **Remove database (optional):**
   ```bash
   # Connect to MongoDB
   mongo
   use sjbit_timetable
   db.dropDatabase()
   ```

3. **Delete project folder:**
   - Simply delete the project directory

4. **Uninstall MongoDB (optional):**
   - Windows: Control Panel → Uninstall Programs
   - Mac: `brew uninstall mongodb-community`
   - Linux: `sudo apt-get remove mongodb-org`
