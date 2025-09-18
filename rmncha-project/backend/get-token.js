const axios = require('axios');

async function getToken() {
  try {
    // Try to login with one of the seeded users
    const response = await axios.post('http://localhost:3001/api/auth/login', {
      username: 'asha001',
      password: 'password123'
    });
    
    console.log('Login successful!');
    console.log('Token:', response.data.token);
    console.log('User:', response.data.user);
    
    // Test the appointments endpoint
    const appointmentsResponse = await axios.get('http://localhost:3001/api/appointments/my-appointments', {
      headers: {
        'Authorization': `Bearer ${response.data.token}`
      }
    });
    
    console.log('\nAppointments API Response:');
    console.log('Status:', appointmentsResponse.status);
    console.log('Data:', JSON.stringify(appointmentsResponse.data, null, 2));
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

getToken();