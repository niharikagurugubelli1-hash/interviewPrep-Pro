// Test authentication endpoints
const http = require('http');

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api/${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          console.log(`\n✅ ${method} ${path}`);
          console.log(`Status: ${res.statusCode}`);
          console.log(JSON.stringify(result, null, 2));
          resolve({ statusCode: res.statusCode, data: result });
        } catch (e) {
          console.log(body);
          resolve({ statusCode: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing InterviewPrep Pro Authentication\n');

  // Test 1: Register
  const registerData = {
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'TestPass123',
    targetRole: 'Developer',
    skills: ['JavaScript', 'Node.js']
  };

  const registerResult = await makeRequest('POST', 'auth/register', registerData);
  const token = registerResult.data.token;
  const userId = registerResult.data.user?._id;

  // Test 2: Login
  const loginData = {
    email: registerData.email,
    password: registerData.password
  };

  const loginResult = await makeRequest('POST', 'auth/login', loginData);
  const loginToken = loginResult.data.token;

  // Test 3: Get current user (with token)
  if (loginToken) {
    console.log('\n📝 Testing protected endpoints with token...');
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/me',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${loginToken}`,
        'Content-Type': 'application/json'
      }
    };

    await new Promise((resolve) => {
      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const result = JSON.parse(body);
            console.log('\n✅ GET auth/me (Protected Route)');
            console.log(`Status: ${res.statusCode}`);
            console.log(JSON.stringify(result, null, 2));
          } catch (e) {
            console.log(body);
          }
          resolve();
        });
      });
      req.on('error', (err) => {
        console.error('Error:', err.message);
        resolve();
      });
      req.end();
    });
  }

  console.log('\n✨ Authentication tests completed!');
  process.exit(0);
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
