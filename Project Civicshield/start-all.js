const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../mongodb_data');

function startDatabase(onReady) {
  console.log('🔌 Starting local MongoDB database...');
  
  // Spawn mongod pointing to the local data directory
  const mongod = spawn('mongod', ['--dbpath', dbPath]);
  
  let crashed = false;
  
  const exitHandler = (code) => {
    if (code !== 0 && !crashed) {
      crashed = true;
      console.log('⚠️ Local MongoDB crashed (possibly due to an unclean shutdown or AVX instruction mismatch).');
      console.log('🔄 Automatically resetting the database to ensure a clean launch...');
      
      // Wipe the db folder
      try {
        if (fs.existsSync(dbPath)) {
          fs.rmSync(dbPath, { recursive: true, force: true });
        }
        fs.mkdirSync(dbPath, { recursive: true });
      } catch (e) {
        console.log('Failed to reset folder, trying to delete lock file only...');
        const lockFile = path.join(dbPath, 'mongod.lock');
        if (fs.existsSync(lockFile)) fs.unlinkSync(lockFile);
      }
      
      // Try launching again
      console.log('🔌 Retrying database launch...');
      const retryMongod = spawn('mongod', ['--dbpath', dbPath]);
      
      retryMongod.on('error', (err) => {
        console.log('Could not start MongoDB on retry.');
      });
      
      // Give it 1.5 seconds to start, then seed it
      setTimeout(() => {
        console.log('🌱 Database reset successful! Seeding default data...');
        try {
          execSync('npm run seed', { stdio: 'inherit' });
        } catch (err) {
          console.log('Failed to seed automatically. Please run npm run seed manually.');
        }
        onReady(retryMongod);
      }, 1500);
    }
  };
  
  mongod.on('exit', exitHandler);
  mongod.on('error', (err) => {
    console.log('⚠️ Local MongoDB server could not be started automatically. It might already be running as a system service.');
    onReady(null);
  });
  
  // If it doesn't crash within 1.2 seconds, assume it is running successfully
  setTimeout(() => {
    if (!crashed) {
      // Remove exit listener so it doesn't trigger on manual exit (Ctrl+C)
      mongod.removeListener('exit', exitHandler);
      onReady(mongod);
    }
  }, 1200);
}

// Helper to manually load environment variables from backend/.env without package dependency
function loadEnv() {
  const envPath = path.join(__dirname, 'backend', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split(/\r?\n/).forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        // Remove quotes if present
        if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
          value = value.substring(1, value.length - 1);
        }
        process.env[key] = value.trim();
      }
    });
  }
}

loadEnv();

const isLocalDB = !process.env.MONGODB_URI || 
                   process.env.MONGODB_URI.includes('127.0.0.1') || 
                   process.env.MONGODB_URI.includes('localhost');

function startServers(activeMongod) {
  console.log('🚀 Starting CivicShield Backend and Frontend...');

  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

  // Start Backend
  const backend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'inherit',
    shell: true
  });

  backend.on('error', (err) => {
    console.error('Failed to start backend process:', err);
  });

  // Start Frontend
  const frontend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: 'inherit',
    shell: true
  });

  frontend.on('error', (err) => {
    console.error('Failed to start frontend process:', err);
  });

  // Handle termination safely
  process.on('SIGINT', () => {
    console.log('\nStopping backend, frontend and database servers...');
    backend.kill();
    frontend.kill();
    if (activeMongod) activeMongod.kill();
    process.exit();
  });
}

if (!isLocalDB) {
  console.log('☁️ Using MongoDB Atlas Cloud database. Skipping local database launch.');
  startServers(null);
} else {
  startDatabase((activeMongod) => {
    startServers(activeMongod);
  });
}

