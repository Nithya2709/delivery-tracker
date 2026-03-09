const axios = require('axios');

async function testLogin() {
  try {
    const response = await axios.post('http://localhost:5003/api/auth/login', {
      email: 'ahmad@example.com',
      password: 'password'
    });
    console.log('✅ Login successful:', response.data.message);
    console.log('User:', response.data.user.name);
  } catch (error) {
    console.log('❌ Login failed:', error.response?.data?.message || error.message);
  }
}

testLogin();