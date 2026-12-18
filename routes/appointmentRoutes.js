const express = require('express');
const appointmentController = require('../controller/appointmentController');

const router = express.Router();

router.get('/', appointmentController.getAppointments);
router.post('/', appointmentController.addAppointment);
router.put('/:id', appointmentController.updateAppointment);
router.delete('/:id', appointmentController.deleteAppointment);

module.exports = router;
