// WinCC OA Part Number Scanner - Node.js Server
// Clean, simple version with stable code

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const { WinccoaManager } = require('winccoa-manager');

// Configuration
const CONFIG = {
  webPort: 3009,
  dataPoint: 'System1:PN1.VALUE',
  reconnectInterval: 5000
};

// Initialize Express and WebSocket
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Initialize WinCC OA Manager
let manager = null;

function initManager() {
  try {
    console.log('Initializing WinCC OA Manager...');
    manager = new WinccoaManager();
    console.log('✓ WinCC OA Manager connected');
    return true;
  } catch (error) {
    console.error('✗ Failed to connect to WinCC OA:', error.message);
    return false;
  }
}

// Validate part number format
function validatePartNumber(partNumber) {
  // Format: PN-####-AAAA
  const pattern = /^PN-\d{4}-[A-Z]{4}$/;
  return pattern.test(partNumber);
}

// Write part number to WinCC OA
async function writePartNumber(partNumber) {
  try {
    if (!manager) {
      throw new Error('Manager not initialized');
    }

    // Validate format
    if (!validatePartNumber(partNumber)) {
      throw new Error(`Invalid format. Expected: PN-####-AAAA, Got: ${partNumber}`);
    }

    // Check if data point exists
    const exists = await manager.dpExists(CONFIG.dataPoint);
    if (!exists) {
      throw new Error(`Data point ${CONFIG.dataPoint} does not exist`);
    }

    // Write value
    await manager.dpSet(CONFIG.dataPoint + ':_original.._value', partNumber);
    console.log(`✓ Successfully wrote "${partNumber}" to ${CONFIG.dataPoint}`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to write part number:`, error.message);
    throw error;
  }
}

// Handle WebSocket connections
wss.on('connection', (ws) => {
  console.log('Client connected');

  // Send connection status
  ws.send(JSON.stringify({
    type: 'status',
    connected: manager !== null,
    dataPoint: CONFIG.dataPoint
  }));

  // Handle messages from client
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'partnumber') {
        console.log(`Received part number (OCR): ${data.value}`);
        
        // Write to WinCC OA
        await writePartNumber(data.value);

        // Send success response
        ws.send(JSON.stringify({
          type: 'result',
          success: true,
          partNumber: data.value,
          dataPoint: CONFIG.dataPoint,
          timestamp: new Date().toISOString()
        }));
      }
    } catch (error) {
      console.error('Error processing message:', error);
      
      // Send error response
      ws.send(JSON.stringify({
        type: 'result',
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }));
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Start server
function startServer() {
  // Initialize WinCC OA Manager
  if (!initManager()) {
    console.error('Failed to initialize Manager. Retrying in 5 seconds...');
    setTimeout(startServer, CONFIG.reconnectInterval);
    return;
  }

  // Start HTTP server
  server.listen(CONFIG.webPort, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║  WinCC OA Part Number Scanner                              ║
║  Server running on: http://localhost:${CONFIG.webPort}              ║
║  Data Point: ${CONFIG.dataPoint}                        ║
╚════════════════════════════════════════════════════════════╝
    `);
  });
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  wss.clients.forEach(client => client.close());
  server.close(() => {
    console.log('Server stopped');
    process.exit(0);
  });
});

// Start the application
startServer();
