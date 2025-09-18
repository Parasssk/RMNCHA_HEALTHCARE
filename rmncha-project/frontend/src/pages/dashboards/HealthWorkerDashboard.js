import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const HealthWorkerDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        
        // Fetch appointments assigned to this health worker
        const appointmentsResponse = await axios.get(
          '/api/appointments/health-worker', 
          { headers }
        );
        
        // Fetch patients assigned to this health worker
        const patientsResponse = await axios.get(
          '/api/patients/assigned', 
          { headers }
        );
        
        setAppointments(appointmentsResponse.data);
        setPatients(patientsResponse.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Container>
      <SectionTitle>Health Worker Dashboard</SectionTitle>
      
      <StatsContainer>
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <StatIcon>👥</StatIcon>
          <StatValue>{patients.length}</StatValue>
          <StatLabel>Assigned Patients</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <StatIcon>📅</StatIcon>
          <StatValue>{appointments.length}</StatValue>
          <StatLabel>Scheduled Appointments</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <StatIcon>✅</StatIcon>
          <StatValue>
            {appointments.filter(apt => apt.status === 'completed').length}
          </StatValue>
          <StatLabel>Completed Appointments</StatLabel>
        </StatCard>
      </StatsContainer>
      
      <SectionTitle>Today's Appointments</SectionTitle>
      
      {loading ? (
        <LoadingMessage>Loading appointments...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : appointments.length > 0 ? (
        <AppointmentsList>
          {appointments
            .filter(apt => {
              const today = new Date();
              const aptDate = new Date(apt.date);
              return aptDate.toDateString() === today.toDateString();
            })
            .map((appointment) => (
              <AppointmentCard key={appointment._id}>
                <AppointmentTime>
                  {new Date(appointment.date).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </AppointmentTime>
                <AppointmentDetails>
                  <AppointmentTitle>{appointment.title}</AppointmentTitle>
                  <PatientName>
                    {appointment.patient?.name || 'Patient name not available'}
                  </PatientName>
                  <AppointmentType>{appointment.type}</AppointmentType>
                </AppointmentDetails>
                <ActionButton onClick={() => navigate('/appointments')}>View</ActionButton>
              </AppointmentCard>
            ))}
        </AppointmentsList>
      ) : (
        <NoAppointments>
          No appointments scheduled for today.
        </NoAppointments>
      )}
      
      <SectionTitle>Assigned Patients</SectionTitle>
      
      {loading ? (
        <LoadingMessage>Loading patients...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : patients.length > 0 ? (
        <PatientsGrid>
          {patients.map((patient) => (
            <PatientCard key={patient._id}>
              <PatientInitial>
                {patient.name ? patient.name.charAt(0).toUpperCase() : 'P'}
              </PatientInitial>
              <PatientInfo>
                <PatientFullName>{patient.name}</PatientFullName>
                <PatientDetails>
                  {patient.age} years • {patient.gender}
                </PatientDetails>
                <PatientContact>{patient.phone}</PatientContact>
              </PatientInfo>
              <ViewPatientButton onClick={() => navigate('/patients')}>View Profile</ViewPatientButton>
            </PatientCard>
          ))}
        </PatientsGrid>
      ) : (
        <NoPatients>
          No patients assigned to you yet.
        </NoPatients>
      )}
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

const AppointmentTime = styled.div`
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

const PatientName = styled.div`
  color: #666;
  font-size: 0.9rem;
`;

const AppointmentType = styled.div`
  color: #888;
  font-size: 0.8rem;
`;

const ActionButton = styled.button`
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

const NoAppointments = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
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

const PatientsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const PatientCard = styled.div`
  display: flex;
  align-items: center;
  background: white;
  border-radius: 12px;
  padding: 1.2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const PatientInitial = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
`;

const PatientInfo = styled.div`
  flex: 1;
  padding: 0 1rem;
`;

const PatientFullName = styled.div`
  font-weight: bold;
  margin-bottom: 0.2rem;
`;

const PatientDetails = styled.div`
  color: #666;
  font-size: 0.8rem;
  margin-bottom: 0.2rem;
`;

const PatientContact = styled.div`
  color: #888;
  font-size: 0.8rem;
`;

const ViewPatientButton = styled.button`
  background: transparent;
  color: #3a7bd5;
  border: 1px solid #3a7bd5;
  border-radius: 20px;
  padding: 0.4rem 1rem;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  transition: all 0.2s ease;
  white-space: nowrap;
  
  &:hover {
    background: #3a7bd5;
    color: white;
  }
`;

const NoPatients = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
`;

export default HealthWorkerDashboard;