const sequelize = require('./utils/db-connection');
const Appointment = require('./models/appointment');

const sampleAppointments = [
  {
    username: 'Alice Johnson',
    phone: '555-0101',
    email: 'alice@example.com',
  },
  {
    username: 'Bob Smith',
    phone: '555-0102',
    email: 'bob@example.com',
  },
  {
    username: 'Charlie Davis',
    phone: '555-0103',
    email: 'charlie@example.com',
  },
  {
    username: 'Diana Patel',
    phone: '555-0104',
    email: 'diana@example.com',
  },
];

async function seedDatabase() {
  try {
    // Ensure the appointments table exists before inserting data
    await sequelize.sync();

    // ignoreDuplicates skips records whose unique email already exists
    await Appointment.bulkCreate(sampleAppointments, {
      ignoreDuplicates: true,
    });

    const totalCount = await Appointment.count();
    console.log(`Sample data seeded successfully. Total appointments: ${totalCount}`);
  } catch (error) {
    console.error('Error seeding sample data:', error.message);
  } finally {
    await sequelize.close();
  }
}

seedDatabase();
