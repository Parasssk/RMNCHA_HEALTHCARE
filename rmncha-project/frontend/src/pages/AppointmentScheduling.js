import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import axios from 'axios';
import { format, addDays, startOfWeek } from 'date-fns';

const AppointmentScheduling = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [healthWorkers, setHealthWorkers] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    healthWorkerId: '',
    hospitalId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    purpose: '',
    status: 'scheduled'
  });
  const [weekDates, setWeekDates] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'list'
  const [showEditModal, setShowEditModal] = useState(false);
  const [editAppointment, setEditAppointment] = useState({
    patientId: '',
    healthWorkerId: '',
    hospitalId: '',
    date: '',
    time: '',
    purpose: '',
    status: 'scheduled'
  });
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleData, setRescheduleData] = useState({
    date: '',
    time: ''
  });

  useEffect(() => {
    fetchData();
    generateWeekDates(new Date());
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [appointmentsRes, patientsRes, healthWorkersRes, hospitalsRes] = await Promise.all([
        axios.get('http://localhost:3001/api/appointments/my-appointments', { headers }),
        axios.get('http://localhost:3001/api/patients', { headers }),
        axios.get('http://localhost:3001/api/health-workers', { headers }),
        axios.get('http://localhost:3001/api/hospitals', { headers })
      ]);
      
      // Debug logging to check response structure
      console.log('Appointments response:', appointmentsRes.data);
      console.log('Patients response:', patientsRes.data);
      console.log('Health Workers response:', healthWorkersRes.data);
      console.log('Hospitals response:', hospitalsRes.data);
      
      setAppointments(appointmentsRes.data.data || []);
      setPatients(patientsRes.data.data || []);
      setHealthWorkers(healthWorkersRes.data.data || []);
      setHospitals(hospitalsRes.data.hospitals || hospitalsRes.data.data || []);
      
      // Debug logging to verify data is loaded
      console.log('Appointments loaded:', (appointmentsRes.data.data || []).length);
      console.log('Patients loaded:', patientsRes.data.data?.length || 0);
      console.log('Health Workers loaded:', healthWorkersRes.data.data?.length || 0);
      console.log('Hospitals loaded:', hospitalsRes.data.hospitals?.length || 0);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      if (err.response?.status === 401) {
        // Token is invalid or expired, redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      setError('Failed to load data. Please try again.');
      setLoading(false);
    }
  };

  const generateWeekDates = (date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 }); // Start from Monday
    const days = [];
    
    for (let i = 0; i < 7; i++) {
      days.push(addDays(start, i));
    }
    
    setWeekDates(days);
  };

  const handlePreviousWeek = () => {
    const newDate = addDays(weekDates[0], -7);
    generateWeekDates(newDate);
  };

  const handleNextWeek = () => {
    const newDate = addDays(weekDates[0], 7);
    generateWeekDates(newDate);
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAppointment({
      ...newAppointment,
      [name]: value
    });
  };

  const handleAddAppointment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      // Transform frontend field names to match backend DTO
      const appointmentData = {
        patient: newAppointment.patientId,
        healthWorker: newAppointment.healthWorkerId,
        hospital: newAppointment.hospitalId,
        scheduledDate: newAppointment.date,
        scheduledTime: newAppointment.time,
        reason: newAppointment.purpose,
        type: 'general' // Default type
      };
      
      await axios.post('http://localhost:3001/api/appointments', appointmentData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAddModal(false);
      setNewAppointment({
        patientId: '',
        healthWorkerId: '',
        hospitalId: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '09:00',
        purpose: '',
        status: 'scheduled'
      });
      fetchData();
    } catch (err) {
      console.error('Error adding appointment:', err);
      setError('Failed to add appointment. Please try again.');
    }
  };

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`http://localhost:3001/api/appointments/${appointmentId}`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      fetchData();
      if (selectedAppointment && selectedAppointment._id === appointmentId) {
        setSelectedAppointment({...selectedAppointment, status: newStatus});
      }
    } catch (err) {
      console.error('Error updating appointment status:', err);
      setError('Failed to update appointment status. Please try again.');
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.patch(`http://localhost:3001/api/appointments/${appointmentId}`, 
        { status: 'cancelled' },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      fetchData();
      if (selectedAppointment && selectedAppointment._id === appointmentId) {
        setSelectedAppointment({...selectedAppointment, status: 'cancelled'});
      }
      setError('');
    } catch (err) {
      console.error('Error cancelling appointment:', err);
      if (err.response?.status === 400) {
        setError('Cannot cancel appointment: Cancellation must be done at least 2 hours before the scheduled time.');
      } else {
        setError('Failed to cancel appointment. Please try again.');
      }
    }
  };

  const handleRescheduleAppointment = (appointment) => {
    setRescheduleData({
      date: format(new Date(appointment.scheduledDate), 'yyyy-MM-dd'),
      time: appointment.scheduledTime
    });
    setShowRescheduleModal(true);
  };

  const handleRescheduleInputChange = (e) => {
    const { name, value } = e.target;
    setRescheduleData({
      ...rescheduleData,
      [name]: value
    });
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`http://localhost:3001/api/appointments/${selectedAppointment._id}`, 
        { 
          scheduledDate: rescheduleData.date,
          scheduledTime: rescheduleData.time,
          status: 'scheduled'
        },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setShowRescheduleModal(false);
      fetchData();
      setSelectedAppointment(null);
      setError('');
    } catch (err) {
      console.error('Error rescheduling appointment:', err);
      if (err.response?.status === 400) {
        setError('Cannot reschedule appointment: Only scheduled or confirmed appointments can be rescheduled.');
      } else {
        setError('Failed to reschedule appointment. Please try again.');
      }
     }
   };

  const handleEditAppointment = (appointment) => {
    setEditAppointment({
      patientId: typeof appointment.patient === 'object' ? appointment.patient._id : appointment.patient,
      healthWorkerId: typeof appointment.healthWorker === 'object' ? appointment.healthWorker._id : appointment.healthWorker,
      hospitalId: typeof appointment.hospital === 'object' ? appointment.hospital._id : appointment.hospital,
      date: format(new Date(appointment.scheduledDate), 'yyyy-MM-dd'),
      time: appointment.scheduledTime,
      purpose: appointment.reason || '',
      status: appointment.status
    });
    setShowEditModal(true);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditAppointment({
      ...editAppointment,
      [name]: value
    });
  };

  const handleUpdateAppointment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      const appointmentData = {
        patient: editAppointment.patientId,
        healthWorker: editAppointment.healthWorkerId,
        hospital: editAppointment.hospitalId,
        scheduledDate: editAppointment.date,
        scheduledTime: editAppointment.time,
        reason: editAppointment.purpose,
        status: editAppointment.status
      };
      
      await axios.patch(`http://localhost:3001/api/appointments/${selectedAppointment._id}`, appointmentData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowEditModal(false);
      fetchData();
      setSelectedAppointment(null);
    } catch (err) {
      console.error('Error updating appointment:', err);
      setError('Failed to update appointment. Please try again.');
     }
   };

  const getAppointmentsForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointments.filter(appointment => {
      const appointmentDate = format(new Date(appointment.scheduledDate), 'yyyy-MM-dd');
      return appointmentDate === dateStr;
    });
  };

  const getPatientName = (patient) => {
    // Handle populated object with nested user profile
    if (typeof patient === 'object' && patient?.user?.profile) {
      const { firstName, lastName } = patient.user.profile;
      return `${firstName || ''} ${lastName || ''}`.trim() || patient.user.username || 'Unknown Patient';
    }
    // Handle simple name field
    if (typeof patient === 'object' && patient?.name) {
      return patient.name;
    }
    // Handle ID string - look up in patients array
    if (typeof patient === 'string') {
      const foundPatient = patients.find(p => p._id === patient);
      if (foundPatient?.user?.profile) {
        const { firstName, lastName } = foundPatient.user.profile;
        return `${firstName || ''} ${lastName || ''}`.trim() || foundPatient.user.username || 'Unknown Patient';
      }
      return foundPatient?.name || 'Unknown Patient';
    }
    return 'Unknown Patient';
  };

  const getHealthWorkerName = (healthWorker) => {
    // Handle populated object with nested user profile
    if (typeof healthWorker === 'object' && healthWorker?.user?.profile) {
      const { firstName, lastName } = healthWorker.user.profile;
      return `${firstName || ''} ${lastName || ''}`.trim() || healthWorker.user.username || 'Unknown Health Worker';
    }
    // Handle simple name field
    if (typeof healthWorker === 'object' && healthWorker?.name) {
      return healthWorker.name;
    }
    // Handle ID string - look up in healthWorkers array
    if (typeof healthWorker === 'string') {
      const foundWorker = healthWorkers.find(hw => hw._id === healthWorker);
      if (foundWorker?.user?.profile) {
        const { firstName, lastName } = foundWorker.user.profile;
        return `${firstName || ''} ${lastName || ''}`.trim() || foundWorker.user.username || 'Unknown Health Worker';
      }
      return foundWorker?.name || 'Unknown Health Worker';
    }
    return 'Unknown Health Worker';
  };

  const getHospitalName = (hospital) => {
    // Handle both populated object and ID string
    if (typeof hospital === 'object' && hospital?.name) {
      return hospital.name;
    }
    if (typeof hospital === 'string') {
      const foundHospital = hospitals.find(h => h._id === hospital);
      return foundHospital ? foundHospital.name : 'Unknown Hospital';
    }
    return 'Unknown Hospital';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return '#3498db';
      case 'completed': return '#2ecc71';
      case 'cancelled': return '#e74c3c';
      case 'rescheduled': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  return (
    <Container>
      <Header>
        <Title>Appointment Scheduling</Title>
        <ActionButtons>
          <ViewToggle>
            <ViewButton 
              active={viewMode === 'calendar'} 
              onClick={() => setViewMode('calendar')}
            >
              Calendar View
            </ViewButton>
            <ViewButton 
              active={viewMode === 'list'} 
              onClick={() => setViewMode('list')}
            >
              List View
            </ViewButton>
          </ViewToggle>
          <AddButton onClick={() => setShowAddModal(true)}>
            Schedule New Appointment
          </AddButton>
        </ActionButtons>
      </Header>

      {loading ? (
        <LoadingMessage>Loading appointments...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : (
        <>
          {viewMode === 'calendar' ? (
            <CalendarView>
              <CalendarHeader>
                <NavButton onClick={handlePreviousWeek}>
                  &lt; Previous Week
                </NavButton>
                <WeekDisplay>
                  {format(weekDates[0], 'MMM d')} - {format(weekDates[6], 'MMM d, yyyy')}
                </WeekDisplay>
                <NavButton onClick={handleNextWeek}>
                  Next Week &gt;
                </NavButton>
              </CalendarHeader>
              
              <CalendarGrid>
                {weekDates.map((date, index) => (
                  <DayColumn 
                    key={index}
                    selected={format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')}
                    onClick={() => handleDateSelect(date)}
                  >
                    <DayHeader>
                      <DayName>{format(date, 'EEE')}</DayName>
                      <DayNumber>{format(date, 'd')}</DayNumber>
                    </DayHeader>
                    
                    <AppointmentsList>
                      {getAppointmentsForDate(date).map(appointment => (
                        <AppointmentCard 
                          key={appointment._id}
                          status={appointment.status}
                          statusColor={getStatusColor(appointment.status)}
                          onClick={() => setSelectedAppointment(appointment)}
                        >
                          <AppointmentTime>{appointment.scheduledTime}</AppointmentTime>
                          <AppointmentPatient>
                            {getPatientName(appointment.patient)}
                          </AppointmentPatient>
                          <AppointmentLocation>
                            {getHospitalName(appointment.hospital)}
                          </AppointmentLocation>
                        </AppointmentCard>
                      ))}
                      {getAppointmentsForDate(date).length === 0 && (
                        <NoAppointments>No appointments</NoAppointments>
                      )}
                    </AppointmentsList>
                  </DayColumn>
                ))}
              </CalendarGrid>
            </CalendarView>
          ) : (
            <ListView>
              <ListHeader>
                <ListHeaderItem width="15%">Date & Time</ListHeaderItem>
                <ListHeaderItem width="20%">Patient</ListHeaderItem>
                <ListHeaderItem width="20%">Health Worker</ListHeaderItem>
                <ListHeaderItem width="20%">Hospital</ListHeaderItem>
                <ListHeaderItem width="15%">Purpose</ListHeaderItem>
                <ListHeaderItem width="10%">Status</ListHeaderItem>
              </ListHeader>
              
              <ListBody>
                {appointments.length > 0 ? (
                  appointments.map(appointment => (
                    <ListRow 
                      key={appointment._id}
                      onClick={() => setSelectedAppointment(appointment)}
                      selected={selectedAppointment?._id === appointment._id}
                    >
                      <ListItem width="15%">
                        {format(new Date(appointment.scheduledDate), 'MMM d, yyyy')}
                        <br />
                        {appointment.scheduledTime}
                      </ListItem>
                      <ListItem width="20%">{getPatientName(appointment.patient)}</ListItem>
                      <ListItem width="20%">{getHealthWorkerName(appointment.healthWorker)}</ListItem>
                      <ListItem width="20%">{getHospitalName(appointment.hospital)}</ListItem>
                      <ListItem width="15%">{appointment.reason || appointment.purpose}</ListItem>
                      <ListItem width="10%">
                        <StatusBadge color={getStatusColor(appointment.status)}>
                          {appointment.status}
                        </StatusBadge>
                      </ListItem>
                    </ListRow>
                  ))
                ) : (
                  <NoAppointmentsMessage>No appointments found</NoAppointmentsMessage>
                )}
              </ListBody>
            </ListView>
          )}
        </>
      )}

      {selectedAppointment && (
        <AppointmentDetailsPanel>
          <DetailsPanelHeader>
            <DetailsPanelTitle>Appointment Details</DetailsPanelTitle>
            <CloseDetailsButton onClick={() => setSelectedAppointment(null)}>×</CloseDetailsButton>
          </DetailsPanelHeader>
          
          <DetailsPanelContent>
            <DetailSection>
              <DetailLabel>Patient</DetailLabel>
              <DetailValue>{getPatientName(selectedAppointment.patient)}</DetailValue>
            </DetailSection>
            
            <DetailSection>
              <DetailLabel>Health Worker</DetailLabel>
              <DetailValue>{getHealthWorkerName(selectedAppointment.healthWorker)}</DetailValue>
            </DetailSection>
            
            <DetailSection>
              <DetailLabel>Hospital</DetailLabel>
              <DetailValue>{getHospitalName(selectedAppointment.hospital)}</DetailValue>
            </DetailSection>
            
            <DetailSection>
              <DetailLabel>Date & Time</DetailLabel>
              <DetailValue>
                {format(new Date(selectedAppointment.scheduledDate), 'MMMM d, yyyy')} at {selectedAppointment.scheduledTime}
              </DetailValue>
            </DetailSection>
            
            <DetailSection>
              <DetailLabel>Purpose</DetailLabel>
              <DetailValue>{selectedAppointment.reason || selectedAppointment.purpose || 'Not specified'}</DetailValue>
            </DetailSection>
            
            <DetailSection>
              <DetailLabel>Status</DetailLabel>
              <StatusBadge color={getStatusColor(selectedAppointment.status)}>
                {selectedAppointment.status}
              </StatusBadge>
            </DetailSection>
            
            <DetailSection>
              <DetailLabel>Actions</DetailLabel>
              <ActionButtonsGroup>
                <ActionButton 
                  color="#3498db"
                  onClick={() => handleEditAppointment(selectedAppointment)}
                >
                  Edit Appointment
                </ActionButton>
                
                {selectedAppointment.status !== 'completed' && (
                  <ActionButton 
                    color="#2ecc71"
                    onClick={() => handleUpdateStatus(selectedAppointment._id, 'completed')}
                  >
                    Mark Completed
                  </ActionButton>
                )}
                
                {selectedAppointment.status !== 'cancelled' && selectedAppointment.status !== 'completed' && (
                  <ActionButton 
                    color="#e74c3c"
                    onClick={() => handleCancelAppointment(selectedAppointment._id)}
                  >
                    Cancel
                  </ActionButton>
                )}
                
                {(selectedAppointment.status === 'scheduled' || selectedAppointment.status === 'confirmed') && (
                  <ActionButton 
                    color="#f39c12"
                    onClick={() => handleRescheduleAppointment(selectedAppointment)}
                  >
                    Reschedule
                  </ActionButton>
                )}
              </ActionButtonsGroup>
            </DetailSection>
          </DetailsPanelContent>
        </AppointmentDetailsPanel>
      )}

      {showAddModal && (
        <ModalOverlay>
          <Modal
            as={motion.div}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ModalHeader>
              <ModalTitle>Schedule New Appointment</ModalTitle>
              <CloseButton onClick={() => setShowAddModal(false)}>×</CloseButton>
            </ModalHeader>
            
            <ModalContent>
              <Form onSubmit={handleAddAppointment}>
                <FormGroup>
                  <Label htmlFor="patientId">Patient</Label>
                  <Select
                    id="patientId"
                    name="patientId"
                    value={newAppointment.patientId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Patient ({patients.length} available)</option>
                    {patients.map(patient => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name}
                      </option>
                    ))}
                  </Select>
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="healthWorkerId">Health Worker</Label>
                  <Select
                    id="healthWorkerId"
                    name="healthWorkerId"
                    value={newAppointment.healthWorkerId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Health Worker ({healthWorkers.length} available)</option>
                    {healthWorkers.map(worker => (
                      <option key={worker._id} value={worker._id}>
                        {worker.name}
                      </option>
                    ))}
                  </Select>
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="hospitalId">Hospital</Label>
                  <Select
                    id="hospitalId"
                    name="hospitalId"
                    value={newAppointment.hospitalId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Hospital</option>
                    {(Array.isArray(hospitals) ? hospitals : []).map(hospital => (
                      <option key={hospital._id} value={hospital._id}>
                        {hospital.name}
                      </option>
                    ))}
                  </Select>
                </FormGroup>
                
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      type="date"
                      id="date"
                      name="date"
                      value={newAppointment.date}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="time">Time</Label>
                    <Input
                      type="time"
                      id="time"
                      name="time"
                      value={newAppointment.time}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>
                
                <FormGroup>
                  <Label htmlFor="purpose">Purpose</Label>
                  <Textarea
                    id="purpose"
                    name="purpose"
                    value={newAppointment.purpose}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Describe the purpose of this appointment"
                  />
                </FormGroup>
                
                <ButtonGroup>
                  <SubmitButton type="submit">Schedule Appointment</SubmitButton>
                  <CancelButton type="button" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </CancelButton>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        </ModalOverlay>
      )}

      {showEditModal && (
        <ModalOverlay>
          <Modal
            as={motion.div}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ModalHeader>
              <ModalTitle>Edit Appointment</ModalTitle>
              <CloseButton onClick={() => setShowEditModal(false)}>×</CloseButton>
            </ModalHeader>
            
            <ModalContent>
              <Form onSubmit={handleUpdateAppointment}>
                <FormGroup>
                  <Label htmlFor="editPatientId">Patient</Label>
                  <Select
                    id="editPatientId"
                    name="patientId"
                    value={editAppointment.patientId}
                    onChange={handleEditInputChange}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map(patient => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name}
                      </option>
                    ))}
                  </Select>
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="editHealthWorkerId">Health Worker</Label>
                  <Select
                    id="editHealthWorkerId"
                    name="healthWorkerId"
                    value={editAppointment.healthWorkerId}
                    onChange={handleEditInputChange}
                    required
                  >
                    <option value="">Select Health Worker</option>
                    {healthWorkers.map(worker => (
                      <option key={worker._id} value={worker._id}>
                        {worker.name}
                      </option>
                    ))}
                  </Select>
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="editHospitalId">Hospital</Label>
                  <Select
                    id="editHospitalId"
                    name="hospitalId"
                    value={editAppointment.hospitalId}
                    onChange={handleEditInputChange}
                    required
                  >
                    <option value="">Select Hospital</option>
                    {(Array.isArray(hospitals) ? hospitals : []).map(hospital => (
                      <option key={hospital._id} value={hospital._id}>
                        {hospital.name}
                      </option>
                    ))}
                  </Select>
                </FormGroup>
                
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="editDate">Date</Label>
                    <Input
                      type="date"
                      id="editDate"
                      name="date"
                      value={editAppointment.date}
                      onChange={handleEditInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="editTime">Time</Label>
                    <Input
                      type="time"
                      id="editTime"
                      name="time"
                      value={editAppointment.time}
                      onChange={handleEditInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>
                
                <FormGroup>
                  <Label htmlFor="editStatus">Status</Label>
                  <Select
                    id="editStatus"
                    name="status"
                    value={editAppointment.status}
                    onChange={handleEditInputChange}
                    required
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="rescheduled">Rescheduled</option>
                  </Select>
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="editPurpose">Purpose</Label>
                  <Textarea
                    id="editPurpose"
                    name="purpose"
                    value={editAppointment.purpose}
                    onChange={handleEditInputChange}
                    rows="3"
                    placeholder="Describe the purpose of this appointment"
                  />
                </FormGroup>
                
                <ButtonGroup>
                  <SubmitButton type="submit">Update Appointment</SubmitButton>
                  <CancelButton type="button" onClick={() => setShowEditModal(false)}>
                    Cancel
                  </CancelButton>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        </ModalOverlay>
      )}

      {showRescheduleModal && (
        <ModalOverlay>
          <Modal
            as={motion.div}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ModalHeader>
              <ModalTitle>Reschedule Appointment</ModalTitle>
              <CloseButton onClick={() => setShowRescheduleModal(false)}>×</CloseButton>
            </ModalHeader>
            
            <ModalContent>
              <Form onSubmit={handleConfirmReschedule}>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="rescheduleDate">New Date</Label>
                    <Input
                      type="date"
                      id="rescheduleDate"
                      name="date"
                      value={rescheduleData.date}
                      onChange={handleRescheduleInputChange}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="rescheduleTime">New Time</Label>
                    <Input
                      type="time"
                      id="rescheduleTime"
                      name="time"
                      value={rescheduleData.time}
                      onChange={handleRescheduleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>
                
                <ButtonGroup>
                  <SubmitButton type="submit">Confirm Reschedule</SubmitButton>
                  <CancelButton type="button" onClick={() => setShowRescheduleModal(false)}>
                    Cancel
                  </CancelButton>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        </ModalOverlay>
      )}
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  padding: 2rem;
  height: 100%;
  position: relative;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 1.8rem;
  color: #333;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const ViewToggle = styled.div`
  display: flex;
  background-color: #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
`;

const ViewButton = styled.button`
  padding: 0.5rem 1rem;
  border: none;
  background-color: ${props => props.active ? '#3a7bd5' : 'transparent'};
  color: ${props => props.active ? 'white' : '#666'};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${props => props.active ? '#3a7bd5' : '#e0e0e0'};
  }
`;

const AddButton = styled.button`
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1.2rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const CalendarView = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  height: calc(100vh - 200px);
  display: flex;
  flex-direction: column;
`;

const CalendarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const NavButton = styled.button`
  background: transparent;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  color: #666;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f9f9f9;
    color: #333;
  }
`;

const WeekDisplay = styled.div`
  font-size: 1.2rem;
  font-weight: 500;
  color: #333;
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1rem;
  flex: 1;
  overflow-y: auto;
`;

const DayColumn = styled.div`
  background-color: ${props => props.selected ? '#f0f7ff' : '#f9f9f9'};
  border-radius: 8px;
  padding: 1rem;
  border: 1px solid ${props => props.selected ? '#3a7bd5' : '#eee'};
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #3a7bd5;
  }
`;

const DayHeader = styled.div`
  text-align: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
`;

const DayName = styled.div`
  font-size: 0.9rem;
  color: #666;
`;

const DayNumber = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
`;

const AppointmentsList = styled.div`
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const AppointmentCard = styled.div`
  background-color: white;
  border-radius: 8px;
  padding: 0.8rem;
  border-left: 3px solid ${props => props.statusColor};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

const AppointmentTime = styled.div`
  font-weight: 500;
  color: #333;
  margin-bottom: 0.3rem;
`;

const AppointmentPatient = styled.div`
  font-size: 0.9rem;
  color: #333;
  margin-bottom: 0.3rem;
`;

const AppointmentLocation = styled.div`
  font-size: 0.8rem;
  color: #666;
`;

const NoAppointments = styled.div`
  text-align: center;
  padding: 1rem;
  color: #888;
  font-style: italic;
  font-size: 0.9rem;
`;

const ListView = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  height: calc(100vh - 200px);
  display: flex;
  flex-direction: column;
`;

const ListHeader = styled.div`
  display: flex;
  padding: 1rem;
  background-color: #f9f9f9;
  border-radius: 8px 8px 0 0;
  font-weight: 500;
  color: #333;
`;

const ListHeaderItem = styled.div`
  width: ${props => props.width};
`;

const ListBody = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const ListRow = styled.div`
  display: flex;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  background-color: ${props => props.selected ? '#f0f7ff' : 'transparent'};
  
  &:hover {
    background-color: #f9f9f9;
  }
`;

const ListItem = styled.div`
  width: ${props => props.width};
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  color: white;
  background-color: ${props => props.color};
`;

const NoAppointmentsMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #888;
  font-style: italic;
`;

const AppointmentDetailsPanel = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: 350px;
  height: 100%;
  background: white;
  box-shadow: -4px 0 12px rgba(0, 0, 0, 0.1);
  z-index: 10;
  padding: 1.5rem;
  animation: slideIn 0.3s ease;
  
  @keyframes slideIn {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
  }
`;

const DetailsPanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const DetailsPanelTitle = styled.h2`
  font-size: 1.5rem;
  color: #333;
`;

const CloseDetailsButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.8rem;
  cursor: pointer;
  color: #888;
  
  &:hover {
    color: #333;
  }
`;

const DetailsPanelContent = styled.div``;

const DetailSection = styled.div`
  margin-bottom: 1.5rem;
`;

const DetailLabel = styled.div`
  font-size: 0.9rem;
  color: #888;
  margin-bottom: 0.3rem;
`;

const DetailValue = styled.div`
  font-size: 1rem;
  color: #333;
`;

const ActionButtonsGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  background-color: ${props => props.color};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    opacity: 0.9;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #3a7bd5;
  font-size: 1.2rem;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #e74c3c;
  font-size: 1.2rem;
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const Modal = styled.div`
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
`;

const ModalTitle = styled.h2`
  font-size: 1.5rem;
  color: #333;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.8rem;
  cursor: pointer;
  color: #888;
  
  &:hover {
    color: #333;
  }
`;

const ModalContent = styled.div`
  padding: 1.5rem;
`;

const Form = styled.form``;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  background-color: white;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
`;

const SubmitButton = styled.button`
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const CancelButton = styled.button`
  background: white;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f5f5f5;
  }
`;

export default AppointmentScheduling;