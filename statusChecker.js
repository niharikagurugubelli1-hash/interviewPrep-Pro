// ============================================
// Backend Status Checker
// ============================================

const http = require('http');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m',
  gray: '\x1b[90m'
};

async function checkBackendStatus() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET',
      timeout: 3000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            success: true,
            statusCode: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            success: true,
            statusCode: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', (e) => {
      resolve({
        success: false,
        error: e.message
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        success: false,
        error: 'Request timeout'
      });
    });

    req.end();
  });
}

async function displayStatus() {
  console.clear();
  console.log(colors.cyan + '\n╔════════════════════════════════════════╗' + colors.reset);
  console.log(colors.cyan + '║    InterviewPrep Pro - Status Check    ║' + colors.reset);
  console.log(colors.cyan + '╚════════════════════════════════════════╝\n' + colors.reset);

  console.log(colors.blue + '🔍 Checking Backend Status...\n' + colors.reset);

  const status = await checkBackendStatus();

  if (status.success) {
    const health = status.data;
    
    console.log(colors.green + '✅ Backend Server' + colors.reset);
    console.log(`   Status: ${colors.green}RUNNING${colors.reset}`);
    console.log(`   Port: 5000`);
    console.log(`   URL: http://localhost:5000`);
    console.log(`   API: http://localhost:5000/api\n`);

    console.log(colors.blue + '📊 Server Information' + colors.reset);
    console.log(`   Version: ${health.version}`);
    console.log(`   Environment: ${health.environment}`);
    console.log(`   Node Version: ${health.server.nodeVersion}`);
    console.log(`   Uptime: ${(health.uptime || 0).toFixed(2)}s\n`);

    console.log(colors.blue + '💾 Database Status' + colors.reset);
    if (health.database.connected) {
      console.log(`   Status: ${colors.green}CONNECTED${colors.reset}`);
      console.log(`   Host: ${health.database.host}`);
      console.log(`   Database: ${health.database.database}`);
    } else {
      console.log(`   Status: ${colors.yellow}DISCONNECTED${colors.reset}`);
      console.log(`   Mode: Demo (API works without database)`);
    }

    console.log('\n' + colors.blue + '🛠️  Quick Links' + colors.reset);
    console.log(`   Health Check: ${colors.cyan}http://localhost:5000/api/health${colors.reset}`);
    console.log(`   DB Status: ${colors.cyan}http://localhost:5000/api/db-status${colors.reset}`);
    console.log(`   API Docs: ${colors.cyan}http://localhost:5000/api${colors.reset}\n`);

    console.log(colors.green + '✅ Backend is ready!' + colors.reset);
    console.log(colors.gray + '   Run npm run diagnose to check MongoDB connection\n' + colors.reset);

  } else {
    console.log(colors.red + '❌ Backend Server' + colors.reset);
    console.log(`   Status: ${colors.red}NOT RUNNING${colors.reset}`);
    console.log(`   Error: ${status.error}\n`);
    console.log(colors.yellow + '💡 To start the backend:' + colors.reset);
    console.log(`   ${colors.cyan}npm start${colors.reset}\n`);
  }

  console.log(colors.gray + '═══════════════════════════════════════════\n' + colors.reset);
}

// Run if executed directly
if (require.main === module) {
  displayStatus().catch(err => {
    console.error(colors.red + '❌ Error:', err.message + colors.reset);
  });
}

module.exports = checkBackendStatus;
