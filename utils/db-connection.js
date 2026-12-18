const { Sequelize } = require('sequelize');

// Update these values with your local MySQL credentials,
// or set DB_NAME, DB_USER, DB_PASSWORD, and DB_HOST in your environment.
const sequelize = new Sequelize(
  process.env.DB_NAME || 'booking_app',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || 'root123',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false, // Set to console.log if you want to see raw SQL queries
  }
);

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL database successfully.');
  } catch (error) {
    console.error('Unable to connect to the MySQL database:', error.message);
  }
}

testConnection();

module.exports = sequelize;
