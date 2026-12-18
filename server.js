const path = require('path');
const express = require('express');
const cors = require('cors');
const sequelize = require('./utils/db-connection');
const appointmentRoutes = require('./routes/appointmentRoutes');

// Ensure the Appointment model is registered before sequelize.sync()
require('./models/appointment');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/appointments', appointmentRoutes);

// Sync database tables (without force: true so existing data persists) and start server
async function startServer() {
  try {
    await sequelize.sync();
    console.log('Database tables synced.');
    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
  }
}

startServer();
