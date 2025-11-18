// API Configuration
const API_URL = '/api';
let authToken = localStorage.getItem('authToken');
let currentUser = null;

// API Helper Functions
async function apiCall(endpoint, options = {}) {
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken && { 'Authorization': `Bearer ${authToken}` })
        },
        ...options
    };

    try {
        console.log(`🔄 API Call: ${options.method || 'GET'} ${API_URL}${endpoint}`);
        const response = await fetch(`${API_URL}${endpoint}`, config);
        
        // Try to parse JSON response
        let data;
        try {
            data = await response.json();
        } catch (e) {
            console.error('❌ Failed to parse JSON response:', e);
            throw new Error('Invalid server response');
        }
        
        if (!response.ok) {
            console.error(`❌ API Error (${response.status}):`, data);
            throw new Error(data.message || `Request failed with status ${response.status}`);
        }
        
        console.log('✅ API Success:', endpoint);
        return data;
    } catch (error) {
        console.error('❌ API Call Failed:', error);
        showNotification(error.message || 'Network error occurred', 'error');
        throw error;
    }
}

// Authentication
document.getElementById('login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const data = await apiCall('/users/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        authToken = data.token;
        localStorage.setItem('authToken', authToken);
        currentUser = data.user;
        
        showApp();
        showNotification('Login successful!', 'success');
    } catch (error) {
        console.error('Login failed:', error);
    }
});

document.getElementById('register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const age = document.getElementById('register-age').value;
    const password = document.getElementById('register-password').value;

    try {
        const data = await apiCall('/users/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, age, password })
        });

        authToken = data.token;
        localStorage.setItem('authToken', authToken);
        currentUser = data.user;
        
        showApp();
        showNotification('Registration successful!', 'success');
    } catch (error) {
        console.error('Registration failed:', error);
    }
});

document.getElementById('show-register')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'block';
});

document.getElementById('show-login')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
});

document.getElementById('logout-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    document.getElementById('auth-screen').style.display = 'flex';
    document.getElementById('app-screen').style.display = 'none';
    showNotification('Logged out successfully', 'success');
}

function showApp() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app-screen').style.display = 'block';
    loadDashboard();
    loadProfile();
}

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        if (e.target.id === 'logout-btn') return;
        
        e.preventDefault();
        const page = e.target.dataset.page;
        
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
        
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}-page`).classList.add('active');
        
        if (page === 'dashboard') loadDashboard();
        else if (page === 'medications') loadMedications();
        else if (page === 'profile') loadProfile();
        else if (page === 'emergency') loadEmergencySummary();
    });
});

// Dashboard Functions
async function loadDashboard() {
    try {
        const [todayData, statsData] = await Promise.all([
            apiCall('/intake/today'),
            apiCall('/intake/stats?days=7')
        ]);

        const intakes = todayData.intakes || [];
        const stats = statsData.stats || {};

        // Update stats
        document.getElementById('today-meds').textContent = intakes.length;
        document.getElementById('taken-meds').textContent = stats.taken || 0;
        document.getElementById('pending-meds').textContent = stats.pending || 0;
        document.getElementById('missed-meds').textContent = stats.missed || 0;

        // Render today's schedule
        renderTodaySchedule(intakes);
        
        // Render compliance chart
        renderComplianceChart(stats);
    } catch (error) {
        console.error('Failed to load dashboard:', error);
    }
}

function renderTodaySchedule(intakes) {
    const container = document.getElementById('today-schedule');
    
    if (intakes.length === 0) {
        container.innerHTML = '<p class="empty-state">No medications scheduled for today</p>';
        return;
    }

    container.innerHTML = intakes.map(intake => {
        const time = new Date(intake.scheduledTime).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const statusClass = intake.status === 'taken' ? 'status-taken' : 
                           intake.status === 'missed' ? 'status-missed' : 'status-pending';
        
        return `
            <div class="schedule-item ${statusClass}">
                <div class="schedule-time">${time}</div>
                <div class="schedule-info">
                    <h4>${intake.medicationId?.name || 'Unknown'}</h4>
                    <p>${intake.medicationId?.dosage || ''}</p>
                </div>
                <div class="schedule-actions">
                    ${intake.status === 'pending' ? `
                        <button class="btn btn-sm btn-success" onclick="markTaken('${intake._id}')">✓ Taken</button>
                        <button class="btn btn-sm btn-danger" onclick="markMissed('${intake._id}')">✗ Missed</button>
                    ` : `<span class="status-badge">${intake.status}</span>`}
                </div>
            </div>
        `;
    }).join('');
}

function renderComplianceChart(stats) {
    const container = document.getElementById('compliance-chart');
    const total = (stats.taken || 0) + (stats.missed || 0) + (stats.skipped || 0);
    const compliance = stats.compliance || 0;
    
    container.innerHTML = `
        <div class="compliance-bar">
            <div class="compliance-fill" style="width: ${compliance}%"></div>
        </div>
        <div class="compliance-stats">
            <p><strong>${compliance}%</strong> Compliance Rate</p>
            <p>${stats.taken || 0} taken, ${stats.missed || 0} missed out of ${total} total</p>
        </div>
    `;
}

async function markTaken(intakeId) {
    try {
        await apiCall(`/intake/${intakeId}/taken`, { method: 'POST' });
        showNotification('Medication marked as taken', 'success');
        loadDashboard();
    } catch (error) {
        console.error('Failed to mark as taken:', error);
    }
}

async function markMissed(intakeId) {
    try {
        await apiCall(`/intake/${intakeId}/missed`, { method: 'POST' });
        showNotification('Medication marked as missed', 'warning');
        loadDashboard();
    } catch (error) {
        console.error('Failed to mark as missed:', error);
    }
}

// Medications Functions
async function loadMedications() {
    try {
        const data = await apiCall('/medications');
        const medications = data.medications || [];
        
        const container = document.getElementById('medications-list');
        
        if (medications.length === 0) {
            container.innerHTML = '<p class="empty-state">No medications added yet</p>';
            return;
        }

        container.innerHTML = medications.map(med => `
            <div class="med-card">
                <h3>${med.name}</h3>
                <p class="med-dosage">${med.dosage}</p>
                <p class="med-frequency">
                    ${med.frequency === 'once' ? 'Once daily' : 
                      med.frequency === 'twice' ? 'Twice daily' : 
                      med.frequency === 'thrice' ? 'Three times daily' : 'Custom'}
                </p>
                <p class="med-times">${med.times.join(', ')}</p>
                ${med.instructions ? `<p class="med-instructions">${med.instructions}</p>` : ''}
                <div class="med-actions">
                    <button class="btn btn-sm btn-secondary" onclick="editMedication('${med._id}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteMedication('${med._id}')">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load medications:', error);
    }
}

document.getElementById('add-med-btn')?.addEventListener('click', () => {
    document.getElementById('modal-title').textContent = 'Add Medication';
    document.getElementById('med-form').reset();
    document.getElementById('med-id').value = '';
    document.getElementById('med-modal').style.display = 'flex';
});

document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
        document.getElementById('med-modal').style.display = 'none';
    });
});

document.getElementById('med-frequency')?.addEventListener('change', (e) => {
    const customGroup = document.getElementById('custom-times-group');
    customGroup.style.display = e.target.value === 'custom' ? 'block' : 'none';
});

document.getElementById('med-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('med-id').value;
    const formData = {
        name: document.getElementById('med-name').value,
        dosage: document.getElementById('med-dosage').value,
        frequency: document.getElementById('med-frequency').value,
        startDate: document.getElementById('med-start').value,
        endDate: document.getElementById('med-end').value || null,
        instructions: document.getElementById('med-instructions').value
    };

    if (formData.frequency === 'custom') {
        formData.times = document.getElementById('med-times').value.split(',').map(t => t.trim());
    }

    try {
        if (id) {
            await apiCall(`/medications/${id}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            showNotification('Medication updated successfully', 'success');
        } else {
            await apiCall('/medications', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            showNotification('Medication added successfully', 'success');
        }
        
        document.getElementById('med-modal').style.display = 'none';
        loadMedications();
    } catch (error) {
        console.error('Failed to save medication:', error);
    }
});

async function editMedication(id) {
    try {
        const data = await apiCall(`/medications/${id}`);
        const med = data.medication;
        
        document.getElementById('modal-title').textContent = 'Edit Medication';
        document.getElementById('med-id').value = med._id;
        document.getElementById('med-name').value = med.name;
        document.getElementById('med-dosage').value = med.dosage;
        document.getElementById('med-frequency').value = med.frequency;
        document.getElementById('med-start').value = med.startDate.split('T')[0];
        document.getElementById('med-end').value = med.endDate ? med.endDate.split('T')[0] : '';
        document.getElementById('med-instructions').value = med.instructions || '';
        
        if (med.frequency === 'custom') {
            document.getElementById('custom-times-group').style.display = 'block';
            document.getElementById('med-times').value = med.times.join(', ');
        }
        
        document.getElementById('med-modal').style.display = 'flex';
    } catch (error) {
        console.error('Failed to load medication:', error);
    }
}

async function deleteMedication(id) {
    if (!confirm('Are you sure you want to delete this medication?')) return;
    
    try {
        await apiCall(`/medications/${id}`, { method: 'DELETE' });
        showNotification('Medication deleted successfully', 'success');
        loadMedications();
    } catch (error) {
        console.error('Failed to delete medication:', error);
    }
}

// Profile Functions
async function loadProfile() {
    try {
        const data = await apiCall('/users/profile');
        const user = data.user;
        
        document.getElementById('user-name').value = user.name || '';
        document.getElementById('user-age').value = user.age || '';
        document.getElementById('user-conditions').value = user.healthConditions || '';
        document.getElementById('user-allergies').value = user.allergies || '';
        document.getElementById('user-emergency').value = user.emergencyContact || '';
        document.getElementById('family-contacts').value = user.familyContacts?.join(', ') || '';
    } catch (error) {
        console.error('Failed to load profile:', error);
    }
}

document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const profileData = {
        name: document.getElementById('user-name').value,
        age: parseInt(document.getElementById('user-age').value),
        healthConditions: document.getElementById('user-conditions').value,
        allergies: document.getElementById('user-allergies').value,
        emergencyContact: document.getElementById('user-emergency').value,
        familyContacts: document.getElementById('family-contacts').value
            .split(',')
            .map(c => c.trim())
            .filter(c => c)
    };

    try {
        await apiCall('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
        showNotification('Profile updated successfully', 'success');
    } catch (error) {
        console.error('Failed to update profile:', error);
    }
});

// Emergency Summary
async function loadEmergencySummary() {
    try {
        const data = await apiCall('/emergency/summary');
        const summary = data.summary;
        
        const container = document.getElementById('emergency-summary');
        container.innerHTML = `
            <div class="card">
                <h3>Patient Information</h3>
                <div class="emergency-info">
                    <p><strong>Name:</strong> ${summary.patient.name}</p>
                    <p><strong>Age:</strong> ${summary.patient.age}</p>
                    <p><strong>Health Conditions:</strong> ${summary.patient.healthConditions || 'None reported'}</p>
                    <p><strong>Allergies:</strong> ${summary.patient.allergies || 'None reported'}</p>
                    <p><strong>Emergency Contact:</strong> ${summary.patient.emergencyContact || 'Not provided'}</p>
                </div>
            </div>

            <div class="card">
                <h3>Current Medications</h3>
                ${summary.currentMedications.length > 0 ? `
                    <ul class="emergency-list">
                        ${summary.currentMedications.map(med => `
                            <li>
                                <strong>${med.name}</strong> - ${med.dosage}<br>
                                <small>${med.frequency}, Times: ${med.times.join(', ')}</small>
                                ${med.instructions ? `<br><small>Instructions: ${med.instructions}</small>` : ''}
                            </li>
                        `).join('')}
                    </ul>
                ` : '<p class="empty-state">No medications recorded</p>'}
            </div>

            <div class="card">
                <h3>Recent Intake History (Last 7 Days)</h3>
                ${summary.recentHistory.length > 0 ? `
                    <ul class="emergency-list">
                        ${summary.recentHistory.slice(0, 10).map(intake => `
                            <li>
                                <strong>${intake.medication}</strong> - ${intake.dosage}<br>
                                <small>Scheduled: ${new Date(intake.scheduledTime).toLocaleString()}</small><br>
                                <small>Status: <span class="status-badge status-${intake.status}">${intake.status}</span></small>
                            </li>
                        `).join('')}
                    </ul>
                ` : '<p class="empty-state">No intake history available</p>'}
            </div>
        `;
    } catch (error) {
        console.error('Failed to load emergency summary:', error);
    }
}

document.getElementById('print-emergency')?.addEventListener('click', () => {
    window.print();
});

// Notifications
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize
if (authToken) {
    showApp();
} else {
    document.getElementById('auth-screen').style.display = 'flex';
}

// Set today's date as minimum for medication start date
const today = new Date().toISOString().split('T')[0];
document.getElementById('med-start')?.setAttribute('min', today);
