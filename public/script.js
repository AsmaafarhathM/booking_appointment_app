const API_URL = '/appointments';

const form = document.getElementById('appointment-form');
const usernameInput = document.getElementById('username');
const phoneInput = document.getElementById('phone');
const emailInput = document.getElementById('email');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const statusMessage = document.getElementById('status-message');
const appointmentList = document.getElementById('appointment-list');

// Holds the database id of the appointment currently being edited (null = add mode)
let editingId = null;

// Load all saved appointments from MySQL when the page finishes loading
document.addEventListener('DOMContentLoaded', loadAppointments);

form.addEventListener('submit', handleFormSubmit);
cancelBtn.addEventListener('click', resetFormMode);

function showStatus(message, type = 'success') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

function resetFormMode() {
  editingId = null;
  form.reset();
  submitBtn.textContent = 'Submit';
  cancelBtn.hidden = true;
}

function updateEmptyState() {
  const existingEmpty = appointmentList.querySelector('.empty-message');
  const hasItems = appointmentList.querySelector('.appointment-item') !== null;

  if (!hasItems && !existingEmpty) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'empty-message';
    emptyLi.textContent = 'No appointments booked yet.';
    appointmentList.appendChild(emptyLi);
  } else if (hasItems && existingEmpty) {
    existingEmpty.remove();
  }
}

// Create a list item element for one appointment record
function createAppointmentElement(appointment) {
  const li = document.createElement('li');
  li.className = 'appointment-item';
  li.dataset.id = appointment.id;

  const infoSpan = document.createElement('span');
  infoSpan.className = 'appointment-info';
  infoSpan.textContent = `${appointment.username} - ${appointment.email} - ${appointment.phone}`;

  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'item-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'edit-btn';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => startEdit(appointment));

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteAppointment(appointment.id, li));

  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(infoSpan);
  li.appendChild(actionsDiv);

  return li;
}

// GET /appointments - Fetch and display all appointments
async function loadAppointments() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Could not load appointments.');
    }

    appointmentList.innerHTML = '';
    data.forEach((appointment) => {
      const listItem = createAppointmentElement(appointment);
      appointmentList.appendChild(listItem);
    });
    updateEmptyState();
  } catch (error) {
    showStatus(error.message, 'error');
  }
}

// Fill the form with the selected appointment and switch to edit mode
function startEdit(appointment) {
  editingId = appointment.id;
  usernameInput.value = appointment.username;
  phoneInput.value = appointment.phone;
  emailInput.value = appointment.email;
  submitBtn.textContent = 'Update';
  cancelBtn.hidden = false;
  usernameInput.focus();
}

// Handle Add (POST) or Edit (PUT) form submission
async function handleFormSubmit(event) {
  event.preventDefault();

  const appointmentData = {
    username: usernameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
  };

  submitBtn.disabled = true;

  try {
    if (editingId === null) {
      // Add new appointment
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData),
      });
      const savedAppointment = await response.json();

      if (!response.ok) {
        throw new Error(savedAppointment.error || 'Failed to add appointment.');
      }

      const listItem = createAppointmentElement(savedAppointment);
      appointmentList.appendChild(listItem);
      updateEmptyState();
      form.reset();
      showStatus('Appointment booked successfully!', 'success');
    } else {
      // Update existing appointment
      const response = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData),
      });
      const updatedAppointment = await response.json();

      if (!response.ok) {
        throw new Error(updatedAppointment.error || 'Failed to update appointment.');
      }

      const existingItem = appointmentList.querySelector(`li[data-id="${editingId}"]`);
      const updatedItem = createAppointmentElement(updatedAppointment);
      if (existingItem) {
        existingItem.replaceWith(updatedItem);
      } else {
        appointmentList.appendChild(updatedItem);
      }

      resetFormMode();
      showStatus('Appointment updated successfully!', 'success');
    }
  } catch (error) {
    showStatus(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
}

// DELETE /appointments/:id - Delete an appointment and remove it from the UI
async function deleteAppointment(id, listItem) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete appointment.');
    }

    listItem.remove();
    if (editingId === id) {
      resetFormMode();
    }
    updateEmptyState();
    showStatus('Appointment deleted successfully!', 'success');
  } catch (error) {
    showStatus(error.message, 'error');
  }
}
