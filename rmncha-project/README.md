# RMNCHA (Reproductive, Maternal, Newborn, Child & Adolescent Health) Management System

A comprehensive healthcare management system designed to streamline RMNCHA services with separate backend and frontend applications.

## Project Structure
The RMNCHA system is designed to:
- Connect rural healthcare facilities with patients
- Manage maternal and child health records
- Track government healthcare schemes and benefits
- Coordinate between ASHA workers, ANMs, and hospitals
- Provide comprehensive healthcare data management

## 🚀 Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator
- **Security**: Helmet, CORS, Rate limiting
- **Password Hashing**: bcryptjs

## 📁 Project Structure

```
rmncha-project/
├── models/                 # Database models
│   ├── User.js            # User authentication and profiles
│   ├── Hospital.js        # Hospital information and facilities
│   ├── Patient.js         # Patient health records
│   ├── HealthWorker.js    # ASHA workers, ANMs, etc.
│   ├── Appointment.js     # Patient appointments
│   └── Scheme.js          # Government healthcare schemes
├── routes/                 # API endpoints
│   ├── auth.js            # Authentication routes
│   ├── hospitals.js       # Hospital management
│   ├── patients.js        # Patient management
│   ├── appointments.js    # Appointment management
│   ├── healthWorkers.js   # Health worker management
│   └── schemes.js         # Scheme management
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
└── README.md              # Project documentation
```

## 🗄️ Database Models

### User Model
- Authentication and authorization
- Role-based access control (admin, hospital_admin, health_worker, patient)
- Profile information management

### Hospital Model
- Hospital registration and details
- Facility information (maternity ward, ICU, etc.)
- Staff and capacity management
- Location and contact details

### Patient Model
- Comprehensive health records
- Maternal health tracking
- Child health monitoring
- Family planning and nutrition data

### HealthWorker Model
- ASHA workers, ANMs, LHVs
- Work area assignments
- Skills and training records
- Performance metrics

### Appointment Model
- Patient consultation scheduling
- Medical examination records
- Treatment and prescription tracking
- Follow-up management

### Scheme Model
- Government healthcare schemes
- Eligibility criteria
- Benefits and coverage
- Implementation tracking

## 🔐 Authentication & Authorization

The system uses JWT-based authentication with role-based access control:

- **Admin**: Full system access
- **Hospital Admin**: Hospital-specific operations
- **Health Worker**: Patient and appointment management
- **Patient**: Personal health records and appointments

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rmncha-project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/rmncha
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # Start MongoDB service
   mongod
   ```

5. **Run the application**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Verify installation**
   ```bash
   curl http://localhost:5000/api/health
   ```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Hospitals
- `GET /api/hospitals` - List all hospitals
- `GET /api/hospitals/:id` - Get hospital details
- `POST /api/hospitals` - Create new hospital
- `PUT /api/hospitals/:id` - Update hospital
- `DELETE /api/hospitals/:id` - Deactivate hospital
- `GET /api/hospitals/:id/patients` - Get hospital patients
- `GET /api/hospitals/:id/appointments` - Get hospital appointments
- `GET /api/hospitals/:id/stats` - Get hospital statistics

### Patients
- `GET /api/patients` - List patients
- `GET /api/patients/:id` - Get patient details
- `POST /api/patients` - Create patient record
- `PUT /api/patients/:id` - Update patient record
- `GET /api/patients/:id/appointments` - Get patient appointments

### Appointments
- `GET /api/appointments` - List appointments
- `GET /api/appointments/:id` - Get appointment details
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Health Workers
- `GET /api/health-workers` - List health workers
- `GET /api/health-workers/:id` - Get worker details
- `POST /api/health-workers` - Create worker record
- `PUT /api/health-workers/:id` - Update worker record

### Schemes
- `GET /api/schemes` - List government schemes
- `GET /api/schemes/:id` - Get scheme details
- `POST /api/schemes` - Create new scheme
- `PUT /api/schemes/:id` - Update scheme

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: Express-validator for request validation
- **Rate Limiting**: Prevent API abuse
- **CORS Protection**: Cross-origin request security
- **Helmet**: Security headers middleware

## 📊 Data Validation

All API endpoints include comprehensive validation:
- Required field validation
- Data type validation
- Format validation (email, phone, etc.)
- Business logic validation
- Input sanitization

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📈 Performance Features

- **Database Indexing**: Optimized queries with MongoDB indexes
- **Pagination**: Efficient data retrieval with pagination
- **Population**: Smart data population for related documents
- **Compression**: Response compression for better performance

## 🚀 Deployment

### Production Environment Variables
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-production-secret
FRONTEND_URL=https://your-frontend-domain.com
```

### PM2 Deployment
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name "rmncha-backend"

# Monitor application
pm2 monit

# View logs
pm2 logs rmncha-backend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation

## 🔮 Future Enhancements

- **Real-time Notifications**: WebSocket integration for live updates
- **File Upload**: Document and image management
- **SMS Integration**: Automated reminders and notifications
- **Analytics Dashboard**: Advanced reporting and insights
- **Mobile App**: React Native mobile application
- **AI Integration**: Predictive analytics and health insights

## 📚 Additional Resources

- [RMNCHA Government Guidelines](https://nhm.gov.in/rmncha)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Guide](https://expressjs.com/)
- [JWT.io](https://jwt.io/)

---

**Note**: This is a backend-only implementation. The frontend application should be developed separately using React/Next.js to consume these APIs.
