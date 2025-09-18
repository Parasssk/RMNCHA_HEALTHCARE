import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const PatientDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/appointments/patient', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAppointments(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching appointments:', err);
        setError('Failed to load appointments');
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  return (
    <Container>
      <SectionTitle>Patient Dashboard</SectionTitle>
      
      <StatsContainer>
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <StatIcon>📅</StatIcon>
          <StatValue>{appointments.length}</StatValue>
          <StatLabel>Appointments</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <StatIcon>🏥</StatIcon>
          <StatValue>3</StatValue>
          <StatLabel>Hospital Visits</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <StatIcon>💊</StatIcon>
          <StatValue>2</StatValue>
          <StatLabel>Active Prescriptions</StatLabel>
        </StatCard>
      </StatsContainer>
      
      <SectionTitle>Upcoming Appointments</SectionTitle>
      
      {loading ? (
        <LoadingMessage>Loading appointments...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : appointments.length > 0 ? (
        <AppointmentsList>
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment._id}>
              <AppointmentDate>
                {new Date(appointment.date).toLocaleDateString()}
              </AppointmentDate>
              <AppointmentDetails>
                <AppointmentTitle>{appointment.title}</AppointmentTitle>
                <AppointmentDoctor>
                  Dr. {appointment.healthWorker?.name || 'Not assigned'}
                </AppointmentDoctor>
                <AppointmentHospital>
                  {appointment.hospital?.name || 'Hospital not specified'}
                </AppointmentHospital>
              </AppointmentDetails>
              <AppointmentStatus status={appointment.status}>
                {appointment.status}
              </AppointmentStatus>
            </AppointmentCard>
          ))}
        </AppointmentsList>
      ) : (
        <NoAppointments>
          You have no upcoming appointments. 
          <BookButton onClick={() => navigate('/appointments')}>Book Appointment</BookButton>
        </NoAppointments>
      )}
      
      <SectionTitle>Health Records</SectionTitle>
      <RecordsContainer>
        <RecordCard>
          <RecordIcon>📄</RecordIcon>
          <RecordTitle>Medical History</RecordTitle>
          <ViewButton onClick={() => navigate('/medical-history')}>View</ViewButton>
        </RecordCard>
        
        <RecordCard>
          <RecordIcon>💉</RecordIcon>
          <RecordTitle>Vaccination Records</RecordTitle>
          <ViewButton onClick={() => navigate('/vaccinations')}>View</ViewButton>
        </RecordCard>
        
        <RecordCard>
          <RecordIcon>📊</RecordIcon>
          <RecordTitle>Lab Results</RecordTitle>
          <ViewButton onClick={() => navigate('/lab-results')}>View</ViewButton>
        </RecordCard>
      </RecordsContainer>
    </Container>
  );
};

// Styled Components
const Container = styled.div``;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 1.5rem;
  margin-top: 2rem;
  
  &:first-child {
    margin-top: 0;
  }
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;

const StatIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 0.5rem;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #3a7bd5;
`;

const StatLabel = styled.div`
  color: #666;
  margin-top: 0.5rem;
`;

const AppointmentsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const AppointmentCard = styled.div`
  display: flex;
  align-items: center;
  background: white;
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const AppointmentDate = styled.div`
  background: #3a7bd5;
  color: white;
  padding: 0.8rem;
  border-radius: 8px;
  text-align: center;
  min-width: 80px;
`;

const AppointmentDetails = styled.div`
  flex: 1;
  padding: 0 1.5rem;
`;

const AppointmentTitle = styled.div`
  font-weight: bold;
  margin-bottom: 0.3rem;
`;

const AppointmentDoctor = styled.div`
  color: #666;
  font-size: 0.9rem;
`;

const AppointmentHospital = styled.div`
  color: #888;
  font-size: 0.8rem;
`;

const AppointmentStatus = styled.div`
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  background-color: ${props => {
    switch (props.status) {
      case 'scheduled': return '#e3f2fd';
      case 'completed': return '#e8f5e9';
      case 'cancelled': return '#ffebee';
      default: return '#f5f5f5';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'scheduled': return '#1976d2';
      case 'completed': return '#388e3c';
      case 'cancelled': return '#d32f2f';
      default: return '#757575';
    }
  }};
`;

const NoAppointments = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
`;

const BookButton = styled.button`
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  border: none;
  border-radius: 20px;
  padding: 0.5rem 1.5rem;
  margin-top: 1rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #3a7bd5;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #e74c3c;
`;

const RecordsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
`;

const RecordCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;

const RecordIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 1rem;
`;

const RecordTitle = styled.div`
  font-weight: 500;
  margin-bottom: 1rem;
`;

const ViewButton = styled.button`
  background: transparent;
  color: #3a7bd5;
  border: 1px solid #3a7bd5;
  border-radius: 20px;
  padding: 0.4rem 1.2rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    background: #3a7bd5;
    color: white;
  }
`;

export default PatientDashboard;