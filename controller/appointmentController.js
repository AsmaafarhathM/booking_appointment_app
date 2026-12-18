const Appointment = require('../models/appointment');

// Helper to handle Sequelize validation/unique errors consistently
function handleControllerError(res, error, fallbackMessage) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ error: 'An appointment with this email already exists.' });
  }
  if (error.name === 'SequelizeValidationError') {
    const message = error.errors.map((err) => err.message).join(', ');
    return res.status(400).json({ error: message });
  }
  console.error(fallbackMessage, error);
  return res.status(500).json({ error: fallbackMessage });
}

// GET /appointments - Fetch all appointments
async function getAppointments(req, res) {
  try {
    const appointments = await Appointment.findAll({
      order: [['id', 'ASC']],
    });
    return res.status(200).json(appointments);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to fetch appointments.');
  }
}

// POST /appointments - Create a new appointment
async function addAppointment(req, res) {
  try {
    const username = req.body.username?.trim();
    const phone = req.body.phone?.trim();
    const email = req.body.email?.trim();

    if (!username || !phone || !email) {
      return res.status(400).json({ error: 'Username, phone, and email are required.' });
    }

    const newAppointment = await Appointment.create({ username, phone, email });
    return res.status(201).json(newAppointment);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to create appointment.');
  }
}

// PUT /appointments/:id - Update an existing appointment
async function updateAppointment(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid appointment ID.' });
    }

    const username = req.body.username?.trim();
    const phone = req.body.phone?.trim();
    const email = req.body.email?.trim();

    if (!username || !phone || !email) {
      return res.status(400).json({ error: 'Username, phone, and email are required.' });
    }

    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    appointment.username = username;
    appointment.phone = phone;
    appointment.email = email;
    await appointment.save();

    return res.status(200).json(appointment);
  } catch (error) {
    return handleControllerError(res, error, 'Failed to update appointment.');
  }
}

// DELETE /appointments/:id - Delete an appointment
async function deleteAppointment(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid appointment ID.' });
    }

    const deletedCount = await Appointment.destroy({ where: { id } });
    if (deletedCount === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    return res.status(200).json({ message: 'Appointment deleted successfully.', id });
  } catch (error) {
    return handleControllerError(res, error, 'Failed to delete appointment.');
  }
}

module.exports = {
  getAppointments,
  addAppointment,
  updateAppointment,
  deleteAppointment,
};
