const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

console.log('🔍 Verifying SJBIT Timetable System Setup...\n');

// Check Node.js version
const nodeVersion = process.version;
console.log(`✓ Node.js Version: ${nodeVersion}`);

// Check environment variables
console.log('\n📋 Environment Variables:');
console.log(`  PORT: ${process.env.PORT || 'Not set (will use 5000)'}`);
console.log(`  MONGODB_URI: ${process.env.MONGODB_URI || 'Not set'}`);
console.log(`  JWT_SECRET: ${process.env.JWT_SECRET ? 'Set ✓' : 'Not set ✗'}`);
console.log(`  SYSTEM_USERNAME: ${process.env.SYSTEM_USERNAME || 'Not set'}`);
console.log(`  SYSTEM_PASSWORD: ${process.env.SYSTEM_PASSWORD ? 'Set ✓' : 'Not set ✗'}`);

// Check MongoDB connection
console.log('\n🔌 Testing MongoDB Connection...');
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✓ MongoDB Connected Successfully!');
  console.log(`  Database: ${mongoose.connection.name}`);
  console.log(`  Host: ${mongoose.connection.host}`);
  
  console.log('\n✅ Setup Verification Complete!');
  console.log('\n🚀 You can now start the application:');
  console.log('   npm start');
  console.log('\n🌐 Then open your browser to:');
  console.log(`   http://localhost:${process.env.PORT || 5000}`);
  console.log('\n🔐 System Login Credentials:');
  console.log(`   Username: ${process.env.SYSTEM_USERNAME}`);
  console.log(`   Password: ${process.env.SYSTEM_PASSWORD}`);
  
  mongoose.connection.close();
  process.exit(0);
})
.catch(err => {
  console.log('✗ MongoDB Connection Failed!');
  console.log(`  Error: ${err.message}`);
  console.log('\n⚠️  Please ensure MongoDB is installed and running:');
  console.log('   - Windows: Check Services → MongoDB Server');
  console.log('   - Mac: brew services start mongodb-community');
  console.log('   - Linux: sudo systemctl start mongod');
  console.log('\n📖 See QUICK_START.md for installation instructions');
  process.exit(1);
});
