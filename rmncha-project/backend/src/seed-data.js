const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rmncha', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define schemas (simplified versions)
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

const hospitalSchema = new mongoose.Schema({
  name: String,
  registrationNumber: String,
  type: String,
  level: String,
  address: {
    street: String,
    city: String,
    district: String,
    state: String,
    pincode: String
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const healthWorkerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  workerId: String,
  type: String,
  designation: String,
  workArea: {
    district: String,
    block: String,
    villages: [String]
  },
  employment: {
    status: String,
    joinDate: Date,
    salary: Number
  },
  assignedHospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const patientSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  aadharNumber: String,
  healthId: String,
  assignedHealthWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'HealthWorker' },
  preferredHospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Hospital = mongoose.model('Hospital', hospitalSchema);
const HealthWorker = mongoose.model('HealthWorker', healthWorkerSchema);
const Patient = mongoose.model('Patient', patientSchema);

async function seedData() {
  try {
    console.log('Starting data seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Hospital.deleteMany({});
    await HealthWorker.deleteMany({});
    await Patient.deleteMany({});

    // Create sample hospitals
    const hospitals = await Hospital.insertMany([
      {
        name: 'District Hospital Patna',
        registrationNumber: 'DH001',
        type: 'government',
        level: 'secondary',
        address: {
          street: 'Hospital Road',
          city: 'Patna',
          district: 'Patna',
          state: 'Bihar',
          pincode: '800001'
        },
        contact: {
          phone: '+91-612-2345678',
          email: 'admin@dhpatna.gov.in'
        }
      },
      {
        name: 'Primary Health Center Danapur',
        registrationNumber: 'PHC002',
        type: 'government',
        level: 'primary',
        address: {
          street: 'Main Road',
          city: 'Danapur',
          district: 'Patna',
          state: 'Bihar',
          pincode: '801503'
        },
        contact: {
          phone: '+91-612-2987654',
          email: 'phc@danapur.gov.in'
        }
      },
      {
        name: 'Community Health Center Masaurhi',
        registrationNumber: 'CHC003',
        type: 'government',
        level: 'primary',
        address: {
          street: 'Block Road',
          city: 'Masaurhi',
          district: 'Patna',
          state: 'Bihar',
          pincode: '804453'
        },
        contact: {
          phone: '+91-612-2876543',
          email: 'chc@masaurhi.gov.in'
        }
      }
    ]);

    console.log('Hospitals created:', hospitals.length);

    // Create sample users for health workers
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const healthWorkerUsers = await User.insertMany([
      {
        username: 'asha001',
        email: 'asha1@example.com',
        password: hashedPassword,
        role: 'health_worker',
        profile: {
          firstName: 'Sunita',
          lastName: 'Devi',
          phone: '+91-9876543210',
          dateOfBirth: new Date('1985-05-15'),
          gender: 'female',
          address: {
            street: 'Village Road',
            city: 'Danapur',
            district: 'Patna',
            state: 'Bihar',
            pincode: '801503'
          }
        }
      },
      {
        username: 'anm001',
        email: 'anm1@example.com',
        password: hashedPassword,
        role: 'health_worker',
        profile: {
          firstName: 'Meera',
          lastName: 'Sharma',
          phone: '+91-9876543211',
          dateOfBirth: new Date('1982-08-20'),
          gender: 'female',
          address: {
            street: 'Hospital Colony',
            city: 'Patna',
            district: 'Patna',
            state: 'Bihar',
            pincode: '800001'
          }
        }
      },
      {
        username: 'lhv001',
        email: 'lhv1@example.com',
        password: hashedPassword,
        role: 'health_worker',
        profile: {
          firstName: 'Priya',
          lastName: 'Singh',
          phone: '+91-9876543212',
          dateOfBirth: new Date('1988-12-10'),
          gender: 'female',
          address: {
            street: 'Block Office Road',
            city: 'Masaurhi',
            district: 'Patna',
            state: 'Bihar',
            pincode: '804453'
          }
        }
      }
    ]);

    console.log('Health worker users created:', healthWorkerUsers.length);

    // Create health workers
    const healthWorkers = await HealthWorker.insertMany([
      {
        user: healthWorkerUsers[0]._id,
        workerId: 'ASHA001',
        type: 'asha',
        designation: 'ASHA Worker',
        workArea: {
          district: 'Patna',
          block: 'Danapur',
          villages: ['Danapur', 'Bihta', 'Maner']
        },
        employment: {
          status: 'active',
          joinDate: new Date('2020-01-15'),
          salary: 5000
        },
        assignedHospital: hospitals[1]._id
      },
      {
        user: healthWorkerUsers[1]._id,
        workerId: 'ANM001',
        type: 'anm',
        designation: 'Auxiliary Nurse Midwife',
        workArea: {
          district: 'Patna',
          block: 'Patna Sadar',
          villages: ['Patna City', 'Kankarbagh']
        },
        employment: {
          status: 'active',
          joinDate: new Date('2019-06-01'),
          salary: 15000
        },
        assignedHospital: hospitals[0]._id
      },
      {
        user: healthWorkerUsers[2]._id,
        workerId: 'LHV001',
        type: 'lhv',
        designation: 'Lady Health Visitor',
        workArea: {
          district: 'Patna',
          block: 'Masaurhi',
          villages: ['Masaurhi', 'Paliganj']
        },
        employment: {
          status: 'active',
          joinDate: new Date('2018-03-10'),
          salary: 20000
        },
        assignedHospital: hospitals[2]._id
      }
    ]);

    console.log('Health workers created:', healthWorkers.length);

    // Create sample patient users
    const patientUsers = await User.insertMany([
      {
        username: 'patient001',
        email: 'patient1@example.com',
        password: hashedPassword,
        role: 'patient',
        profile: {
          firstName: 'Radha',
          lastName: 'Kumari',
          phone: '+91-9876543213',
          dateOfBirth: new Date('1990-03-25'),
          gender: 'female',
          address: {
            street: 'Village Street',
            city: 'Danapur',
            district: 'Patna',
            state: 'Bihar',
            pincode: '801503'
          }
        }
      },
      {
        username: 'patient002',
        email: 'patient2@example.com',
        password: hashedPassword,
        role: 'patient',
        profile: {
          firstName: 'Sita',
          lastName: 'Devi',
          phone: '+91-9876543214',
          dateOfBirth: new Date('1992-07-18'),
          gender: 'female',
          address: {
            street: 'Main Road',
            city: 'Patna',
            district: 'Patna',
            state: 'Bihar',
            pincode: '800001'
          }
        }
      },
      {
        username: 'patient003',
        email: 'patient3@example.com',
        password: hashedPassword,
        role: 'patient',
        profile: {
          firstName: 'Geeta',
          lastName: 'Singh',
          phone: '+91-9876543215',
          dateOfBirth: new Date('1988-11-05'),
          gender: 'female',
          address: {
            street: 'Block Road',
            city: 'Masaurhi',
            district: 'Patna',
            state: 'Bihar',
            pincode: '804453'
          }
        }
      }
    ]);

    console.log('Patient users created:', patientUsers.length);

    // Create patients
    const patients = await Patient.insertMany([
      {
        user: patientUsers[0]._id,
        aadharNumber: '123456789012',
        healthId: 'HID001',
        assignedHealthWorker: healthWorkers[0]._id,
        preferredHospital: hospitals[1]._id
      },
      {
        user: patientUsers[1]._id,
        aadharNumber: '123456789013',
        healthId: 'HID002',
        assignedHealthWorker: healthWorkers[1]._id,
        preferredHospital: hospitals[0]._id
      },
      {
        user: patientUsers[2]._id,
        aadharNumber: '123456789014',
        healthId: 'HID003',
        assignedHealthWorker: healthWorkers[2]._id,
        preferredHospital: hospitals[2]._id
      }
    ]);

    console.log('Patients created:', patients.length);

    console.log('Data seeding completed successfully!');
    console.log('Summary:');
    console.log('- Hospitals:', hospitals.length);
    console.log('- Health Workers:', healthWorkers.length);
    console.log('- Patients:', patients.length);
    console.log('- Total Users:', healthWorkerUsers.length + patientUsers.length);

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    mongoose.connection.close();
  }
}

seedData();