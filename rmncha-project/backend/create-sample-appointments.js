const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rmncha', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define schemas (simplified versions)
const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  healthWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'HealthWorker' },
  type: { type: String, enum: ['antenatal', 'postnatal', 'general', 'emergency', 'followup', 'immunization', 'family_planning'] },
  category: { type: String, enum: ['routine', 'urgent', 'emergency'], default: 'routine' },
  scheduledDate: Date,
  scheduledTime: String,
  duration: { type: Number, default: 30 },
  status: { type: String, enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'], default: 'scheduled' },
  reason: String,
  symptoms: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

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
    email: String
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
const Appointment = mongoose.model('Appointment', appointmentSchema);

async function createSampleAppointments() {
  try {
    console.log('Creating sample appointments...');

    // Get existing data
    const patients = await Patient.find().populate('user');
    const healthWorkers = await HealthWorker.find().populate('user');
    const hospitals = await Hospital.find();
    const adminUser = await User.findOne({ role: 'admin' });

    if (patients.length === 0 || healthWorkers.length === 0 || hospitals.length === 0) {
      console.log('No patients, health workers, or hospitals found. Please run seed-data.js first.');
      return;
    }

    // Use existing admin user or first user as creator
    let admin = adminUser || await User.findOne();
    if (!admin) {
      console.log('No users found. Please run seed-data.js first.');
      return;
    }

    // Clear existing appointments
    await Appointment.deleteMany({});

    // Create sample appointments
    const sampleAppointments = [
      {
        patient: patients[0]._id,
        hospital: hospitals[0]._id,
        healthWorker: healthWorkers[0]._id,
        type: 'antenatal',
        category: 'routine',
        scheduledDate: new Date('2024-12-20'),
        scheduledTime: '10:00',
        duration: 45,
        status: 'scheduled',
        reason: 'Regular antenatal checkup',
        symptoms: ['morning sickness', 'fatigue'],
        createdBy: admin._id
      },
      {
        patient: patients[1]._id,
        hospital: hospitals[1]._id,
        healthWorker: healthWorkers[1]._id,
        type: 'general',
        category: 'routine',
        scheduledDate: new Date('2024-12-21'),
        scheduledTime: '14:30',
        duration: 30,
        status: 'confirmed',
        reason: 'General health checkup',
        symptoms: ['headache', 'fever'],
        createdBy: admin._id
      },
      {
        patient: patients[2]._id,
        hospital: hospitals[2]._id,
        healthWorker: healthWorkers[2]._id,
        type: 'immunization',
        category: 'routine',
        scheduledDate: new Date('2024-12-22'),
        scheduledTime: '09:00',
        duration: 20,
        status: 'scheduled',
        reason: 'Child immunization',
        symptoms: [],
        createdBy: admin._id
      },
      {
        patient: patients[0]._id,
        hospital: hospitals[0]._id,
        healthWorker: healthWorkers[1]._id,
        type: 'followup',
        category: 'routine',
        scheduledDate: new Date('2024-12-23'),
        scheduledTime: '11:15',
        duration: 30,
        status: 'scheduled',
        reason: 'Follow-up consultation',
        symptoms: ['mild pain'],
        createdBy: admin._id
      },
      {
        patient: patients[1]._id,
        hospital: hospitals[1]._id,
        healthWorker: healthWorkers[0]._id,
        type: 'postnatal',
        category: 'routine',
        scheduledDate: new Date('2024-12-24'),
        scheduledTime: '15:45',
        duration: 40,
        status: 'scheduled',
        reason: 'Postnatal care visit',
        symptoms: ['breast feeding issues'],
        createdBy: admin._id
      }
    ];

    const appointments = await Appointment.insertMany(sampleAppointments);
    console.log('Sample appointments created:', appointments.length);

    console.log('Sample appointments creation completed successfully!');
    console.log('Created appointments:');
    appointments.forEach((apt, index) => {
      console.log(`${index + 1}. ${apt.type} - ${apt.scheduledDate.toDateString()} at ${apt.scheduledTime}`);
    });

  } catch (error) {
    console.error('Error creating sample appointments:', error);
  } finally {
    mongoose.connection.close();
  }
}

createSampleAppointments();