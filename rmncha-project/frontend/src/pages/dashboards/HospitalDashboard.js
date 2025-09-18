import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const HospitalDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    patients: 0,
    healthWorkers: 0,
    appointments: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        
        // In a real implementation, these would be actual API calls
        // For now, we'll simulate with placeholder data
        setStats({
          patients: 124,
          healthWorkers: 18,
          appointments: 37
        });
        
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
      <SectionTitle>Hospital Administration Dashboard</SectionTitle>
      
      <StatsContainer>
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <StatIcon>👥</StatIcon>
          <StatValue>{stats.patients}</StatValue>
          <StatLabel>Registered Patients</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <StatIcon>👨‍⚕️</StatIcon>
          <StatValue>{stats.healthWorkers}</StatValue>
          <StatLabel>Health Workers</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <StatIcon>📅</StatIcon>
          <StatValue>{stats.appointments}</StatValue>
          <StatLabel>Appointments Today</StatLabel>
        </StatCard>
      </StatsContainer>
      
      <SectionTitle>Hospital Performance</SectionTitle>
      
      <PerformanceGrid>
        <PerformanceCard>
          <PerformanceTitle>Patient Satisfaction</PerformanceTitle>
          <PerformanceChart>
            <ProgressBar value={85} />
            <ProgressValue>85%</ProgressValue>
          </PerformanceChart>
        </PerformanceCard>
        
        <PerformanceCard>
          <PerformanceTitle>Staff Utilization</PerformanceTitle>
          <PerformanceChart>
            <ProgressBar value={72} />
            <ProgressValue>72%</ProgressValue>
          </PerformanceChart>
        </PerformanceCard>
        
        <PerformanceCard>
          <PerformanceTitle>Appointment Completion</PerformanceTitle>
          <PerformanceChart>
            <ProgressBar value={93} />
            <ProgressValue>93%</ProgressValue>
          </PerformanceChart>
        </PerformanceCard>
      </PerformanceGrid>
      
      <SectionTitle>Staff Management</SectionTitle>
      
      <ActionButtonsContainer>
        <ActionButton onClick={() => navigate('/health-workers')}>
          <ActionIcon>➕</ActionIcon>
          <ActionText>Add Health Worker</ActionText>
        </ActionButton>
        
        <ActionButton onClick={() => navigate('/health-workers')}>
          <ActionIcon>👥</ActionIcon>
          <ActionText>View All Staff</ActionText>
        </ActionButton>
        
        <ActionButton onClick={() => navigate('/appointments')}>
          <ActionIcon>📋</ActionIcon>
          <ActionText>Manage Schedules</ActionText>
        </ActionButton>
      </ActionButtonsContainer>
      
      <SectionTitle>Recent Patients</SectionTitle>
      
      <RecentTable>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Patient Name</TableHeaderCell>
            <TableHeaderCell>Registration Date</TableHeaderCell>
            <TableHeaderCell>Health Worker</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Actions</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Priya Sharma</TableCell>
            <TableCell>12 Jun 2023</TableCell>
            <TableCell>Dr. Anand Kumar</TableCell>
            <TableCell><StatusBadge status="active">Active</StatusBadge></TableCell>
            <TableCell><ViewButton onClick={() => navigate('/patients')}>View</ViewButton></TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Rahul Verma</TableCell>
            <TableCell>10 Jun 2023</TableCell>
            <TableCell>Dr. Meera Patel</TableCell>
            <TableCell><StatusBadge status="active">Active</StatusBadge></TableCell>
            <TableCell><ViewButton onClick={() => navigate('/patients')}>View</ViewButton></TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Aisha Khan</TableCell>
            <TableCell>8 Jun 2023</TableCell>
            <TableCell>Dr. Sanjay Gupta</TableCell>
            <TableCell><StatusBadge status="inactive">Inactive</StatusBadge></TableCell>
            <TableCell><ViewButton onClick={() => navigate('/patients')}>View</ViewButton></TableCell>
          </TableRow>
        </TableBody>
      </RecentTable>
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

const PerformanceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const PerformanceCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const PerformanceTitle = styled.div`
  font-weight: 500;
  margin-bottom: 1.5rem;
  color: #333;
`;

const PerformanceChart = styled.div`
  position: relative;
  height: 8px;
  background-color: #e0e0e0;
  border-radius: 4px;
  margin-bottom: 1rem;
`;

const ProgressBar = styled.div`
  position: absolute;
  height: 100%;
  background: linear-gradient(90deg, #3a7bd5, #00d2ff);
  border-radius: 4px;
  width: ${props => props.value}%;
`;

const ProgressValue = styled.div`
  text-align: right;
  font-weight: bold;
  color: #3a7bd5;
`;

const ActionButtonsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ActionButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: white;
  border: none;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  }
`;

const ActionIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 1rem;
`;

const ActionText = styled.div`
  font-weight: 500;
  color: #333;
`;

const RecentTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const TableHeader = styled.thead`
  background-color: #f5f7fa;
`;

const TableBody = styled.tbody``;

const TableRow = styled.tr`
  border-bottom: 1px solid #eee;
  
  &:last-child {
    border-bottom: none;
  }
`;

const TableHeaderCell = styled.th`
  text-align: left;
  padding: 1rem;
  color: #666;
  font-weight: 500;
`;

const TableCell = styled.td`
  padding: 1rem;
  color: #333;
`;

const StatusBadge = styled.span`
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  background-color: ${props => props.status === 'active' ? '#e8f5e9' : '#ffebee'};
  color: ${props => props.status === 'active' ? '#388e3c' : '#d32f2f'};
`;

const ViewButton = styled.button`
  background: transparent;
  color: #3a7bd5;
  border: 1px solid #3a7bd5;
  border-radius: 20px;
  padding: 0.3rem 0.8rem;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    background: #3a7bd5;
    color: white;
  }
`;

export default HospitalDashboard;