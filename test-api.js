const http = require('http');

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const response = {
            status: res.statusCode,
            data: body ? JSON.parse(body) : null
          };
          resolve(response);
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testAPI() {
  try {
    console.log('Testing health endpoint...');
    const healthResponse = await makeRequest({
      hostname: 'localhost',
      port: 5003,
      path: '/api/health',
      method: 'GET'
    });
    console.log('✅ Health check:', healthResponse.status, healthResponse.data);

    console.log('Testing login...');
    const loginResponse = await makeRequest({
      hostname: 'localhost',
      port: 5003,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    }, {
      email: 'ahmad@example.com',
      password: 'password'
    });
    console.log('✅ Login response:', loginResponse.status, loginResponse.data);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAPI();