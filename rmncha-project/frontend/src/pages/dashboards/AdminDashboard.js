import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = ({ user }) => {
  const navigate = useNavigate();
  return (
    <Container>
      <SectionTitle>System Administration</SectionTitle>
      
      <StatsContainer>
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <StatIcon>👥</StatIcon>
          <StatValue>248</StatValue>
          <StatLabel>Total Users</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <StatIcon>🏥</StatIcon>
          <StatValue>12</StatValue>
          <StatLabel>Hospitals</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <StatIcon>📊</StatIcon>
          <StatValue>8</StatValue>
          <StatLabel>Active Schemes</StatLabel>
        </StatCard>
      </StatsContainer>
      
      <AdminActionsContainer>
        <ActionCard>
          <ActionTitle>User Management</ActionTitle>
          <ActionButtonGroup>
            <ActionButton onClick={() => navigate('/users/add')}>Add User</ActionButton>
            <ActionButton onClick={() => navigate('/users')}>View All</ActionButton>
          </ActionButtonGroup>
        </ActionCard>
        
        <ActionCard>
          <ActionTitle>Hospital Management</ActionTitle>
          <ActionButtonGroup>
            <ActionButton onClick={() => navigate('/hospitals/add')}>Add Hospital</ActionButton>
            <ActionButton onClick={() => navigate('/hospitals')}>View All</ActionButton>
          </ActionButtonGroup>
        </ActionCard>
        
        <ActionCard>
          <ActionTitle>Scheme Management</ActionTitle>
          <ActionButtonGroup>
            <ActionButton onClick={() => navigate('/schemes/add')}>Add Scheme</ActionButton>
            <ActionButton onClick={() => navigate('/schemes')}>View All</ActionButton>
          </ActionButtonGroup>
        </ActionCard>
      </AdminActionsContainer>
      
      <SectionTitle>System Overview</SectionTitle>
      
      <SystemOverview>
        <OverviewCard>
          <OverviewTitle>User Distribution</OverviewTitle>
          <DistributionContainer>
            <DistributionItem>
              <DistributionLabel>Patients</DistributionLabel>
              <DistributionBar value={70} color="#3a7bd5" />
              <DistributionValue>70%</DistributionValue>
            </DistributionItem>
            <DistributionItem>
              <DistributionLabel>Health Workers</DistributionLabel>
              <DistributionBar value={20} color="#00d2ff" />
              <DistributionValue>20%</DistributionValue>
            </DistributionItem>
            <DistributionItem>
              <DistributionLabel>Hospital Admins</DistributionLabel>
              <DistributionBar value={8} color="#6a11cb" />
              <DistributionValue>8%</DistributionValue>
            </DistributionItem>
            <DistributionItem>
              <DistributionLabel>System Admins</DistributionLabel>
              <DistributionBar value={2} color="#fc466b" />
              <DistributionValue>2%</DistributionValue>
            </DistributionItem>
          </DistributionContainer>
        </OverviewCard>
      </SystemOverview>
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

const AdminActionsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ActionCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const ActionTitle = styled.h3`
  font-size: 1.2rem;
  color: #333;
  margin-bottom: 1.5rem;
`;

const ActionButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
`;

const ActionButton = styled.button`
  flex: 1;
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const SystemOverview = styled.div`
  margin-bottom: 2rem;
`;

const OverviewCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const OverviewTitle = styled.h3`
  font-size: 1.2rem;
  color: #333;
  margin-bottom: 1.5rem;
`;

const DistributionContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const DistributionItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const DistributionLabel = styled.div`
  width: 120px;
  font-size: 0.9rem;
  color: #666;
`;

const DistributionBar = styled.div`
  flex: 1;
  height: 8px;
  background-color: ${props => props.color || '#3a7bd5'};
  border-radius: 4px;
  position: relative;
  
  &:before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: ${props => props.value}%;
    background-color: ${props => props.color || '#3a7bd5'};
    border-radius: 4px;
  }
  
  &:after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: 100%;
    background-color: #e0e0e0;
    border-radius: 4px;
    z-index: -1;
  }
`;

const DistributionValue = styled.div`
  width: 50px;
  text-align: right;
  font-weight: 500;
  color: #333;
`;

export default AdminDashboard;