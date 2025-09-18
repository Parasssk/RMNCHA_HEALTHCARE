const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rmncha', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define user schema
const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  role: String,
  profile: {
    firstName: String,
    lastName: String,
    phone: String,
    dateOfBirth: Date,
    gender: String,
    address: {
      street: String,
      city: String,
      district: String,
      state: String,
      pincode: String
    }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

async function createAdminUser() {
  try {
    console.log('Creating admin user...');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@rmncha.com' });
    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Email: admin@rmncha.com');
      console.log('Password: admin123');
      return;
    }

    // Create admin user with common credentials
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const adminUser = new User({
      username: 'admin',
      email: 'admin@rmncha.com',
      password: hashedPassword,
      role: 'admin',
      profile: {
        firstName: 'System',
        lastName: 'Administrator',
        phone: '+91-9999999999',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'other',
        address: {
          street: 'Admin Office',
          city: 'Patna',
          district: 'Patna',
          state: 'Bihar',
          pincode: '800001'
        }
      }
    });

    await adminUser.save();

    console.log('Admin user created successfully!');
    console.log('Login credentials:');
    console.log('Email: admin@rmncha.com');
    console.log('Password: admin123');
    console.log('');
    console.log('Other available test accounts:');
    console.log('Patient: patient1@example.com / password123');
    console.log('Health Worker: asha1@example.com / password123');

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    mongoose.connection.close();
  }
}

createAdminUser();