// LifeShare Blood Donation Platform - Complete JavaScript Implementation
// Author: AI Assistant
// Description: Full-featured blood donation platform with authentication, donations, requests, and more

'use strict';

// ===========================================
// GLOBAL VARIABLES AND CONFIGURATION
// ===========================================

let currentUser = null;
let users = [];
let donors = [];
let requests = [];
let currentSlide = 0;
let slideInterval = null;

// Configuration constants
const CONFIG = {
    MIN_AGE: 18,
    MAX_AGE: 65,
    MIN_PASSWORD_LENGTH: 6,
    SLIDE_INTERVAL: 5000,
    MESSAGE_DURATION: 3000,
    BLOOD_GROUPS: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    URGENCY_LEVELS: ['Low', 'Medium', 'High', 'Critical']
};

// ===========================================
// APPLICATION INITIALIZATION
// ===========================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🩸 LifeShare Platform Initializing...');
    initializeApp();
});

function initializeApp() {
    try {
        showLoading();
        
        // Core initialization
        loadDataFromStorage();
        initializeTheme();
        setupEventListeners();
        setupSlider();
        checkUserSession();
        
        // Additional setup
        setupKeyboardShortcuts();
        preloadImages();
        
        hideLoading();
        console.log('✅ LifeShare Platform Ready!');
    } catch (error) {
        console.error('❌ Initialization Error:', error);
        showMessage('Application failed to initialize. Please refresh the page.', 'error');
        hideLoading();
    }
}

// ===========================================
// DATA MANAGEMENT SYSTEM
// ===========================================

function loadDataFromStorage() {
    // Load users with error handling
    try {
        const savedUsers = localStorage.getItem('lifeShareUsers');
        if (savedUsers) {
            users = JSON.parse(savedUsers);
        } else {
            createSampleUsers();
        }
    } catch (error) {
        console.error('Error loading users:', error);
        createSampleUsers();
    }

    // Load donors
    try {
        const savedDonors = localStorage.getItem('lifeShareDonors');
        if (savedDonors) {
            donors = JSON.parse(savedDonors);
        } else {
            createSampleDonors();
        }
    } catch (error) {
        console.error('Error loading donors:', error);
        donors = [];
    }

    // Load requests
    try {
        const savedRequests = localStorage.getItem('lifeShareRequests');
        if (savedRequests) {
            requests = JSON.parse(savedRequests);
        } else {
            createSampleRequests();
        }
    } catch (error) {
        console.error('Error loading requests:', error);
        createSampleRequests();
    }

    console.log(`📊 Data loaded: ${users.length} users, ${donors.length} donors, ${requests.length} requests`);
}

function createSampleUsers() {
    users = [
        {
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            password: 'password123',
            age: 28,
            gender: 'male',
            bloodGroup: 'O+',
            phone: '+1-234-567-8900',
            dateJoined: new Date().toLocaleDateString()
        },
        {
            id: 2,
            name: 'Jane Smith',
            email: 'jane@example.com',
            password: 'password123',
            age: 25,
            gender: 'female',
            bloodGroup: 'A+',
            phone: '+1-987-654-3210',
            dateJoined: new Date().toLocaleDateString()
        },
        {
            id: 3,
            name: 'Mike Johnson',
            email: 'mike@example.com',
            password: 'password123',
            age: 32,
            gender: 'male',
            bloodGroup: 'B-',
            phone: '+1-555-123-4567',
            dateJoined: new Date().toLocaleDateString()
        }
    ];
    saveUsers();
}

function createSampleDonors() {
    donors = [
        {
            id: 1,
            userId: 1,
            name: 'John Doe',
            bloodGroup: 'O+',
            phone: '+1-234-567-8900',
            email: 'john@example.com',
            dateRegistered: new Date().toLocaleDateString(),
            totalDonations: 3,
            lastDonation: '2024-01-15'
        }
    ];
    saveDonors();
}

function createSampleRequests() {
    requests = [
        {
            id: 1,
            bloodGroup: 'B+',
            hospital: 'City General Hospital',
            urgency: 'High',
            contact: '+1-122-334-4550',
            requesterName: 'Dr. Sarah Wilson',
            date: new Date().toLocaleDateString(),
            unitsNeeded: 2,
            description: 'Emergency surgery patient needs blood'
        },
        {
            id: 2,
            bloodGroup: 'O-',
            hospital: 'Metro Medical Center',
            urgency: 'Critical',
            contact: '+1-555-666-7770',
            requesterName: 'Dr. Michael Brown',
            date: new Date().toLocaleDateString(),
            unitsNeeded: 4,
            description: 'Multiple trauma patients'
        },
        {
            id: 3,
            bloodGroup: 'A+',
            hospital: 'Children\'s Hospital',
            urgency: 'Medium',
            contact: '+1-888-999-0000',
            requesterName: 'Dr. Emily Davis',
            date: new Date().toLocaleDateString(),
            unitsNeeded: 1,
            description: 'Pediatric patient scheduled surgery'
        }
    ];
    saveRequests();
}

// Storage functions with error handling
function saveUsers() {
    try {
        localStorage.setItem('lifeShareUsers', JSON.stringify(users));
    } catch (error) {
        console.error('Error saving users:', error);
        showMessage('Failed to save user data', 'error');
    }
}

function saveDonors() {
    try {
        localStorage.setItem('lifeShareDonors', JSON.stringify(donors));
    } catch (error) {
        console.error('Error saving donors:', error);
        showMessage('Failed to save donor data', 'error');
    }
}

function saveRequests() {
    try {
        localStorage.setItem('lifeShareRequests', JSON.stringify(requests));
    } catch (error) {
        console.error('Error saving requests:', error);
        showMessage('Failed to save request data', 'error');
    }
}

// ===========================================
// USER SESSION MANAGEMENT
// ===========================================

function checkUserSession() {
    try {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            console.log(`👤 User session restored: ${currentUser.name}`);
            showDashboard();
        } else {
            showHome();
        }
    } catch (error) {
        console.error('Error checking user session:', error);
        clearUserSession();
        showHome();
    }
}

function setUserSession(user) {
    try {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        console.log(`✅ User session created: ${user.name}`);
    } catch (error) {
        console.error('Error setting user session:', error);
        showMessage('Session error. Please try logging in again.', 'error');
    }
}

function clearUserSession() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    console.log('🚪 User session cleared');
}

// ===========================================
// THEME MANAGEMENT
// ===========================================

function initializeTheme() {
    const savedTheme = localStorage.getItem('lifeShareTheme') || 'light';
    applyTheme(savedTheme);
}

function toggleTheme() {
    const body = document.body;
    const themeIcon = document.querySelector('.theme-toggle i');
    const currentTheme = body.dataset.theme === 'dark' ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    applyTheme(newTheme);
    localStorage.setItem('lifeShareTheme', newTheme);
    
    // Add rotation animation
    themeIcon.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        themeIcon.style.transform = 'rotate(0deg)';
    }, 300);
}

function applyTheme(theme) {
    const body = document.body;
    const themeIcon = document.querySelector('.theme-toggle i');
    
    if (theme === 'dark') {
        body.dataset.theme = 'dark';
        themeIcon.className = 'fas fa-sun';
    } else {
        body.dataset.theme = 'light';
        themeIcon.className = 'fas fa-moon';
    }
}

// ===========================================
// IMAGE SLIDER SYSTEM
// ===========================================

function setupSlider() {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;
    
    // Clear any existing interval
    if (slideInterval) {
        clearInterval(slideInterval);
    }
    
    slideInterval = setInterval(() => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }, CONFIG.SLIDE_INTERVAL);
    
    console.log(`🖼️ Slider initialized with ${slides.length} slides`);
}

function preloadImages() {
    // Preload slider images for better performance
    const slides = document.querySelectorAll('.slide');
    slides.forEach((slide, index) => {
        const bgImage = slide.style.backgroundImage;
        if (bgImage) {
            const img = new Image();
            img.src = bgImage.slice(5, -2); // Remove url(" and ")
        }
    });
}

// ===========================================
// EVENT LISTENERS SETUP
// ===========================================

function setupEventListeners() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Signup Form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    // Real-time form validation
    setupFormValidation();
    
    // Search functionality with debouncing
    setupSearchListeners();
}

function setupFormValidation() {
    // Email validation
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', validateEmail);
        input.addEventListener('input', debounce(validateEmail, 500));
    });

    // Password strength indicator
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        input.addEventListener('input', showPasswordStrength);
    });

    // Age validation
    const ageInput = document.getElementById('signupAge');
    if (ageInput) {
        ageInput.addEventListener('blur', validateAge);
    }
}

function setupSearchListeners() {
    const donorSearch = document.getElementById('donorSearch');
    const requestSearch = document.getElementById('requestSearch');
    
    if (donorSearch) {
        donorSearch.addEventListener('input', debounce(filterDonors, 300));
    }
    
    if (requestSearch) {
        requestSearch.addEventListener('input', debounce(filterRequests, 300));
    }
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        switch(e.key) {
            case 'Escape':
                if (currentUser) {
                    showDashboard();
                } else {
                    showHome();
                }
                break;
            case 'F1':
                e.preventDefault();
                showKeyboardShortcuts();
                break;
        }
    });
}

// ===========================================
// AUTHENTICATION SYSTEM
// ===========================================

function handleLogin(e) {
    e.preventDefault();
    showLoading();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    // Basic validation
    if (!email || !password) {
        hideLoading();
        showMessage('Please fill in all fields', 'error');
        return;
    }

    // Simulate network delay for better UX
    setTimeout(() => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

        if (user) {
            setUserSession(user);
            showMessage(`Welcome back, ${user.name}!`, 'success');
            showDashboard();
        } else {
            showMessage('Invalid credentials. Try: john@example.com / password123', 'error');
        }
        
        hideLoading();
    }, 1000);
}

function handleSignup(e) {
    e.preventDefault();
    showLoading();

    const formData = {
        name: document.getElementById('signupName').value.trim(),
        age: parseInt(document.getElementById('signupAge').value),
        gender: document.getElementById('signupGender').value,
        bloodGroup: document.getElementById('signupBloodGroup').value,
        phone: document.getElementById('signupPhone').value.trim(),
        email: document.getElementById('signupEmail').value.trim().toLowerCase(),
        password: document.getElementById('signupPassword').value
    };

    // Comprehensive validation
    const validation = validateSignupForm(formData);
    if (!validation.isValid) {
        hideLoading();
        showMessage(validation.message, 'error');
        return;
    }

    // Check if user already exists
    if (users.find(u => u.email === formData.email)) {
        hideLoading();
        showMessage('An account with this email already exists!', 'error');
        return;
    }

    // Simulate network delay
    setTimeout(() => {
        // Create new user
        const newUser = {
            id: users.length + 1,
            ...formData,
            dateJoined: new Date().toLocaleDateString()
        };

        users.push(newUser);
        saveUsers();
        setUserSession(newUser);
        showMessage(`Welcome to LifeShare, ${newUser.name}! Your account has been created.`, 'success');
        showDashboard();
        hideLoading();
    }, 1500);
}

function validateSignupForm(data) {
    // Name validation
    if (!data.name || data.name.length < 2) {
        return { isValid: false, message: 'Name must be at least 2 characters long' };
    }

    // Age validation
    if (isNaN(data.age) || data.age < CONFIG.MIN_AGE || data.age > CONFIG.MAX_AGE) {
        return { isValid: false, message: `Age must be between ${CONFIG.MIN_AGE} and ${CONFIG.MAX_AGE}` };
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        return { isValid: false, message: 'Please enter a valid email address' };
    }

    // Password validation
    if (data.password.length < CONFIG.MIN_PASSWORD_LENGTH) {
        return { isValid: false, message: `Password must be at least ${CONFIG.MIN_PASSWORD_LENGTH} characters long` };
    }

    // Phone validation
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(data.phone.replace(/[\s\-\(\)]/g, ''))) {
        return { isValid: false, message: 'Please enter a valid phone number' };
    }

    // Gender validation
    if (!data.gender) {
        return { isValid: false, message: 'Please select your gender' };
    }

    // Blood group validation
    if (!CONFIG.BLOOD_GROUPS.includes(data.bloodGroup)) {
        return { isValid: false, message: 'Please select a valid blood group' };
    }

    return { isValid: true };
}

function logout() {
    showLoading();
    
    setTimeout(() => {
        clearUserSession();
        showMessage('You have been logged out successfully!', 'success');
        showHome();
        hideLoading();
    }, 500);
}

// ===========================================
// NAVIGATION SYSTEM
// ===========================================

function showHome() {
    hideAllSections();
    document.getElementById('homeSection').style.display = 'block';
    updateNavButtons(false);
    setupSlider(); // Restart slider when returning to home
    console.log('🏠 Showing home page');
}

function showLogin() {
    hideAllSections();
    document.getElementById('loginSection').style.display = 'block';
    updateNavButtons(false);
    
    // Focus on email field
    setTimeout(() => {
        const emailField = document.getElementById('loginEmail');
        if (emailField) emailField.focus();
    }, 100);
    
    console.log('🔐 Showing login page');
}

function showSignup() {
    hideAllSections();
    document.getElementById('signupSection').style.display = 'block';
    updateNavButtons(false);
    
    // Focus on name field
    setTimeout(() => {
        const nameField = document.getElementById('signupName');
        if (nameField) nameField.focus();
    }, 100);
    
    console.log('📝 Showing signup page');
}

function showDashboard() {
    if (!currentUser) {
        showHome();
        return;
    }
    
    hideAllSections();
    document.getElementById('dashboardSection').style.display = 'block';
    updateNavButtons(true);
    populateUserInfo();
    displayDonors();
    displayRequests();
    updateDashboardStats();
    
    console.log('📊 Showing dashboard');
}

function hideAllSections() {
    const sections = ['homeSection', 'loginSection', 'signupSection', 'dashboardSection'];
    sections.forEach(section => {
        const element = document.getElementById(section);
        if (element) {
            element.style.display = 'none';
        }
    });
}

function updateNavButtons(isLoggedIn) {
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (isLoggedIn) {
        if (loginBtn) loginBtn.style.display = 'none';
        if (signupBtn) signupBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-flex';
    } else {
        if (loginBtn) loginBtn.style.display = 'inline-flex';
        if (signupBtn) signupBtn.style.display = 'inline-flex';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
}

// ===========================================
// DASHBOARD FUNCTIONALITY
// ===========================================

function populateUserInfo() {
    if (!currentUser) return;

    const userInfoDiv = document.getElementById('userInfo');
    if (!userInfoDiv) return;

    // Check if user is a donor
    const isDonor = donors.some(d => d.userId === currentUser.id);
    const donorBadge = isDonor ? '<span style="background: #27ae60; color: white; padding: 0.3rem 0.8rem; border-radius: 15px; font-size: 0.8rem; margin-left: 1rem;">🩸 Active Donor</span>' : '';

    userInfoDiv.innerHTML = `
        <div style="text-align: center;">
            <h2>Welcome back, ${currentUser.name}!${donorBadge}</h2>
            <p style="color: #666; margin-bottom: 1.5rem;">Thank you for being part of our life-saving community</p>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; text-align: left;">
            <div class="user-detail-card">
                <i class="fas fa-tint" style="color: var(--primary-color);"></i>
                <strong>Blood Group:</strong> ${currentUser.bloodGroup}
            </div>
            <div class="user-detail-card">
                <i class="fas fa-birthday-cake" style="color: var(--primary-color);"></i>
                <strong>Age:</strong> ${currentUser.age} years
            </div>
            <div class="user-detail-card">
                <i class="fas fa-${currentUser.gender === 'male' ? 'mars' : currentUser.gender === 'female' ? 'venus' : 'genderless'}" style="color: var(--primary-color);"></i>
                <strong>Gender:</strong> ${currentUser.gender.charAt(0).toUpperCase() + currentUser.gender.slice(1)}
            </div>
            <div class="user-detail-card">
                <i class="fas fa-phone" style="color: var(--primary-color);"></i>
                <strong>Phone:</strong> ${currentUser.phone}
            </div>
            <div class="user-detail-card">
                <i class="fas fa-envelope" style="color: var(--primary-color);"></i>
                <strong>Email:</strong> ${currentUser.email}
            </div>
            <div class="user-detail-card">
                <i class="fas fa-calendar-alt" style="color: var(--primary-color);"></i>
                <strong>Member Since:</strong> ${currentUser.dateJoined}
            </div>
        </div>
    `;

    // Add CSS for user detail cards if not already added
    if (!document.getElementById('userDetailStyles')) {
        const style = document.createElement('style');
        style.id = 'userDetailStyles';
        style.textContent = `
            .user-detail-card {
                background: var(--bg-light);
                padding: 1rem;
                border-radius: 10px;
                border-left: 4px solid var(--primary-color);
                display: flex;
                align-items: center;
                gap: 0.8rem;
                transition: transform 0.3s ease;
            }
            .user-detail-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
        `;
        document.head.appendChild(style);
    }
}

function updateDashboardStats() {
    // Add dashboard statistics
    const dashboardContainer = document.querySelector('.dashboard-container');
    if (!dashboardContainer) return;

    const existingStats = document.getElementById('dashboardStats');
    if (existingStats) {
        existingStats.remove();
    }

    const statsDiv = document.createElement('div');
    statsDiv.id = 'dashboardStats';
    statsDiv.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin: 2rem 0;">
            <div class="stat-card">
                <i class="fas fa-users"></i>
                <div>
                    <h3>${donors.length}</h3>
                    <p>Active Donors</p>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-exclamation-circle"></i>
                <div>
                    <h3>${requests.length}</h3>
                    <p>Blood Requests</p>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-heart"></i>
                <div>
                    <h3>${users.length}</h3>
                    <p>Community Members</p>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-tint"></i>
                <div>
                    <h3>${donors.reduce((sum, donor) => sum + (donor.totalDonations || 1), 0)}</h3>
                    <p>Lives Potentially Saved</p>
                </div>
            </div>
        </div>
    `;

    // Add CSS for stat cards
    if (!document.getElementById('statCardStyles')) {
        const style = document.createElement('style');
        style.id = 'statCardStyles';
        style.textContent = `
            .stat-card {
                background: var(--card-bg);
                padding: 1.5rem;
                border-radius: 15px;
                box-shadow: var(--shadow);
                display: flex;
                align-items: center;
                gap: 1rem;
                transition: transform 0.3s ease;
            }
            .stat-card:hover {
                transform: translateY(-5px);
            }
            .stat-card i {
                font-size: 2rem;
                color: var(--primary-color);
            }
            .stat-card h3 {
                margin: 0;
                font-size: 1.8rem;
                color: var(--primary-color);
            }
            .stat-card p {
                margin: 0;
                color: #666;
                font-size: 0.9rem;
            }
        `;
        document.head.appendChild(style);
    }

    // Insert after dashboard header
    const dashboardHeader = document.querySelector('.dashboard-header');
    if (dashboardHeader) {
        dashboardHeader.appendChild(statsDiv);
    }
}

function donateBlood() {
    if (!currentUser) {
        showMessage('Please log in to donate blood', 'error');
        return;
    }

    // Check if user is already a donor
    const existingDonor = donors.find(d => d.userId === currentUser.id);
    if (existingDonor) {
        showMessage('You are already registered as a donor! Thank you for your generosity. 🩸', 'error');
        return;
    }

    // Show confirmation dialog
    const confirmed = confirm('Are you sure you want to register as a blood donor? This will make your contact information available to those in need.');
    if (!confirmed) return;

    showLoading();

    setTimeout(() => {
        const newDonor = {
            id: donors.length + 1,
            userId: currentUser.id,
            name: currentUser.name,
            bloodGroup: currentUser.bloodGroup,
            phone: currentUser.phone,
            email: currentUser.email,
            dateRegistered: new Date().toLocaleDateString(),
            totalDonations: 0,
            lastDonation: null
        };

        donors.push(newDonor);
        saveDonors();
        showMessage(`🎉 Thank you, ${currentUser.name}! You've been registered as a donor. Your generosity can save lives!`, 'success');
        displayDonors();
        populateUserInfo(); // Update user info to show donor badge
        updateDashboardStats();
        hideLoading();
    }, 1000);
}

function requestBlood() {
    if (!currentUser) {
        showMessage('Please log in to request blood', 'error');
        return;
    }

    // Create a more user-friendly request form
    showBloodRequestModal();
}

function showBloodRequestModal() {
    // Create modal HTML
    const modalHTML = `
        <div class="blood-request-modal" id="bloodRequestModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2><i class="fas fa-plus-circle"></i> Request Blood</h2>
                    <button class="modal-close" onclick="closeBloodRequestModal()">&times;</button>
                </div>
                <form id="bloodRequestForm">
                    <div class="form-group">
                        <label for="requestBloodGroup">Blood Group Needed:</label>
                        <select id="requestBloodGroup" class="form-control" required>
                            <option value="">Select Blood Group</option>
                            ${CONFIG.BLOOD_GROUPS.map(bg => `<option value="${bg}">${bg}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="requestHospital">Hospital/Medical Facility:</label>
                        <input type="text" id="requestHospital" class="form-control" placeholder="Enter hospital name" required>
                    </div>
                    <div class="form-group">
                        <label for="requestUrgency">Urgency Level:</label>
                        <select id="requestUrgency" class="form-control" required>
                            <option value="">Select Urgency</option>
                            ${CONFIG.URGENCY_LEVELS.map(level => `<option value="${level}">${level}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="requestUnits">Units Needed:</label>
                        <input type="number" id="requestUnits" class="form-control" min="1" max="10" value="1" required>
                    </div>
                    <div class="form-group">
                        <label for="requestDescription">Description (Optional):</label>
                        <textarea id="requestDescription" class="form-control" rows="3" placeholder="Provide additional details about the request"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="requestContact">Contact Number:</label>
                        <input type="tel" id="requestContact" class="form-control" value="${currentUser.phone}" required>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeBloodRequestModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i> Submit Request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add modal styles
    if (!document.getElementById('modalStyles')) {
        const style = document.createElement('style');
        style.id = 'modalStyles';
        style.textContent = `
            .blood-request-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.7);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                animation: fadeIn 0.3s ease;
            }
            .modal-content {
                background: var(--card-bg);
                padding: 0;
                border-radius: 15px;
                width: 90%;
                max-width: 500px;
                max-height: 90vh;
                overflow-y: auto;
                animation: slideInUp 0.3s ease;
            }
            .modal-header {
                background: var(--gradient);
                color: white;
                padding: 1.5rem;
                border-radius: 15px 15px 0 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .modal-header h2 {
                margin: 0;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            .modal-close {
                background: none;
                border: none;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background 0.3s ease;
            }
            .modal-close:hover {
                background: rgba(255,255,255,0.2);
            }
            .blood-request-modal form {
                padding: 2rem;
            }
            .modal-actions {
                display: flex;
                gap: 1rem;
                justify-content: flex-end;
                margin-top: 2rem;
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }

    // Setup form submission
    document.getElementById('bloodRequestForm').addEventListener('submit', handleBloodRequest);
}

function closeBloodRequestModal() {
    const modal = document.getElementById('bloodRequestModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

function handleBloodRequest(e) {
    e.preventDefault();
    
    const requestData = {
        bloodGroup: document.getElementById('requestBloodGroup').value,
        hospital: document.getElementById('requestHospital').value.trim(),
        urgency: document.getElementById('requestUrgency').value,
        unitsNeeded: parseInt(document.getElementById('requestUnits').value),
        description: document.getElementById('requestDescription').value.trim(),
        contact: document.getElementById('requestContact').value.trim()
    };

    // Validation
    if (!requestData.bloodGroup || !requestData.hospital || !requestData.urgency || !requestData.contact) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }

    showLoading();

    setTimeout(() => {
        const newRequest = {
            id: requests.length + 1,
            ...requestData,
            requesterName: currentUser.name,
            requesterId: currentUser.id,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString(),
            status: 'Active'
        };

        requests.push(newRequest);
        saveRequests();
        closeBloodRequestModal();
        showMessage(`🩸 Blood request submitted successfully! We've notified potential donors in your area.`, 'success');
        displayRequests();
        updateDashboardStats();
        hideLoading();
    }, 1000);
}

// ===========================================
// DATA DISPLAY FUNCTIONS
// ===========================================

function displayDonors() {
    const donorsList = document.getElementById('donorsList');
    if (!donorsList) return;
    
    if (donors.length === 0) {
        donorsList.innerHTML = `
            <div style="text-align: center; color: #666; padding: 3rem;">
                <i class="fas fa-heart" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 1rem;"></i>
                <h3>No donors available yet</h3>
                <p>Be the first hero to donate blood and save lives!</p>
            </div>
        `;
        return;
    }

    donorsList.innerHTML = donors.map(donor => `
        <div class="data-item donor-item" data-blood-group="${donor.bloodGroup.toLowerCase()}">
            <div class="donor-header">
                <div class="donor-info">
                    <strong class="donor-name">${donor.name}</strong>
                    <span class="blood-group-badge ${donor.bloodGroup.replace('+', 'pos').replace('-', 'neg')}">${donor.bloodGroup}</span>
                </div>
                <div class="donor-stats">
                    ${donor.totalDonations ? `<span class="donation-count">${donor.totalDonations} donations</span>` : '<span class="new-donor">New Donor</span>'}
                </div>
            </div>
            <div class="donor-contact">
                <div class="contact-item">
                    <i class="fas fa-phone"></i>
                    <a href="tel:${donor.phone}">${donor.phone}</a>
                </div>
                <div class="contact-item">
                    <i class="fas fa-envelope"></i>
                    <a href="mailto:${donor.email}">${donor.email}</a>
                </div>
                <div class="contact-item">
                    <i class="fas fa-calendar-alt"></i>
                    <span>Registered: ${donor.dateRegistered}</span>
                </div>
                ${donor.lastDonation ? `
                    <div class="contact-item">
                        <i class="fas fa-history"></i>
                        <span>Last donation: ${donor.lastDonation}</span>
                    </div>
                ` : ''}
            </div>
            <div class="donor-actions">
                <button class="btn-contact" onclick="contactDonor('${donor.phone}', '${donor.name}')">
                    <i class="fas fa-phone"></i> Call Now
                </button>
                <button class="btn-email" onclick="emailDonor('${donor.email}', '${donor.name}')">
                    <i class="fas fa-envelope"></i> Email
                </button>
            </div>
        </div>
    `).join('');

    // Add donor-specific styles
    addDonorStyles();
}

function displayRequests() {
    const requestsList = document.getElementById('requestsList');
    if (!requestsList) return;
    
    if (requests.length === 0) {
        requestsList.innerHTML = `
            <div style="text-align: center; color: #666; padding: 3rem;">
                <i class="fas fa-clipboard-list" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 1rem;"></i>
                <h3>No active blood requests</h3>
                <p>Great news! No urgent blood needs at the moment.</p>
            </div>
        `;
        return;
    }

    // Sort requests by urgency
    const urgencyOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
    const sortedRequests = [...requests].sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

    requestsList.innerHTML = sortedRequests.map(request => {
        const urgencyColor = {
            'Low': '#27ae60',
            'Medium': '#f39c12',
            'High': '#e67e22',
            'Critical': '#e74c3c'
        }[request.urgency] || '#666';

        const urgencyIcon = {
            'Low': 'fas fa-info-circle',
            'Medium': 'fas fa-exclamation-triangle',
            'High': 'fas fa-exclamation-circle',
            'Critical': 'fas fa-ambulance'
        }[request.urgency] || 'fas fa-info-circle';

        return `
            <div class="data-item request-item" data-blood-group="${request.bloodGroup.toLowerCase()}" data-urgency="${request.urgency.toLowerCase()}">
                <div class="request-header">
                    <div class="request-info">
                        <strong class="hospital-name">${request.hospital}</strong>
                        <div class="request-badges">
                            <span class="blood-group-badge ${request.bloodGroup.replace('+', 'pos').replace('-', 'neg')}">${request.bloodGroup}</span>
                            <span class="urgency-badge" style="background: ${urgencyColor};">
                                <i class="${urgencyIcon}"></i> ${request.urgency}
                            </span>
                        </div>
                    </div>
                    <div class="units-needed">
                        <span class="units-badge">${request.unitsNeeded || 1} unit${(request.unitsNeeded || 1) > 1 ? 's' : ''} needed</span>
                    </div>
                </div>
                <div class="request-details">
                    ${request.description ? `
                        <div class="description">
                            <i class="fas fa-info-circle"></i>
                            <span>${request.description}</span>
                        </div>
                    ` : ''}
                    <div class="request-contact">
                        <div class="contact-item">
                            <i class="fas fa-phone"></i>
                            <a href="tel:${request.contact}">${request.contact}</a>
                        </div>
                        <div class="contact-item">
                            <i class="fas fa-user-md"></i>
                            <span>${request.requesterName || 'Medical Staff'}</span>
                        </div>
                        <div class="contact-item">
                            <i class="fas fa-clock"></i>
                            <span>${request.date}${request.time ? ` at ${request.time}` : ''}</span>
                        </div>
                    </div>
                </div>
                <div class="request-actions">
                    <button class="btn-respond" onclick="respondToRequest('${request.id}', '${request.hospital}', '${request.contact}')">
                        <i class="fas fa-hand-holding-heart"></i> I Can Help
                    </button>
                    <button class="btn-share" onclick="shareRequest('${request.id}')">
                        <i class="fas fa-share-alt"></i> Share
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // Add request-specific styles
    addRequestStyles();
}

// ===========================================
// SEARCH AND FILTER FUNCTIONS
// ===========================================

function filterDonors() {
    const searchTerm = document.getElementById('donorSearch').value.toLowerCase().trim();
    const donorItems = document.querySelectorAll('.donor-item');
    let visibleCount = 0;

    donorItems.forEach(item => {
        const bloodGroup = item.dataset.bloodGroup;
        const name = item.querySelector('.donor-name').textContent.toLowerCase();
        const phone = item.querySelector('[href^="tel:"]').textContent.toLowerCase();
        
        const matches = bloodGroup.includes(searchTerm) || 
                       name.includes(searchTerm) || 
                       phone.includes(searchTerm);
        
        if (matches) {
            item.style.display = 'block';
            item.style.animation = 'slideInLeft 0.3s ease';
            visibleCount++;
        } else {
            item.style.display = 'none';
        }
    });

    // Show "no results" message if needed
    const donorsList = document.getElementById('donorsList');
    const noResultsMsg = donorsList.querySelector('.no-results');
    
    if (visibleCount === 0 && searchTerm) {
        if (!noResultsMsg) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.innerHTML = `
                <div style="text-align: center; color: #666; padding: 2rem;">
                    <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <h4>No donors found</h4>
                    <p>Try searching with a different blood group or name</p>
                </div>
            `;
            donorsList.appendChild(noResults);
        }
    } else if (noResultsMsg) {
        noResultsMsg.remove();
    }
}

function filterRequests() {
    const searchTerm = document.getElementById('requestSearch').value.toLowerCase().trim();
    const requestItems = document.querySelectorAll('.request-item');
    let visibleCount = 0;

    requestItems.forEach(item => {
        const bloodGroup = item.dataset.bloodGroup;
        const hospital = item.querySelector('.hospital-name').textContent.toLowerCase();
        const urgency = item.dataset.urgency;
        
        const matches = bloodGroup.includes(searchTerm) || 
                       hospital.includes(searchTerm) || 
                       urgency.includes(searchTerm);
        
        if (matches) {
            item.style.display = 'block';
            item.style.animation = 'slideInLeft 0.3s ease';
            visibleCount++;
        } else {
            item.style.display = 'none';
        }
    });

    // Show "no results" message if needed
    const requestsList = document.getElementById('requestsList');
    const noResultsMsg = requestsList.querySelector('.no-results');
    
    if (visibleCount === 0 && searchTerm) {
        if (!noResultsMsg) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.innerHTML = `
                <div style="text-align: center; color: #666; padding: 2rem;">
                    <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <h4>No requests found</h4>
                    <p>Try searching with a different blood group or hospital</p>
                </div>
            `;
            requestsList.appendChild(noResults);
        }
    } else if (noResultsMsg) {
        noResultsMsg.remove();
    }
}

// ===========================================
// INTERACTION FUNCTIONS
// ===========================================

function contactDonor(phone, name) {
    if (confirm(`Call ${name} at ${phone}?`)) {
        window.location.href = `tel:${phone}`;
        // Log the contact attempt
        console.log(`📞 Contact attempt: ${name} at ${phone}`);
    }
}

function emailDonor(email, name) {
    const subject = encodeURIComponent('Blood Donation Request - LifeShare Platform');
    const body = encodeURIComponent(`Dear ${name},\n\nI found your contact through the LifeShare blood donation platform. I am in need of blood donation and would appreciate your help.\n\nThank you for being a lifesaver!\n\nBest regards,\n${currentUser ? currentUser.name : 'A fellow community member'}`);
    
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    
    // Log the email attempt
    console.log(`📧 Email attempt: ${name} at ${email}`);
}

function respondToRequest(requestId, hospital, contact) {
    if (!currentUser) {
        showMessage('Please log in to respond to requests', 'error');
        return;
    }

    const confirmed = confirm(`Are you willing to donate blood to ${hospital}? We'll connect you with them directly.`);
    if (!confirmed) return;

    // Create response message
    const message = `Hello, this is ${currentUser.name} from LifeShare blood donation platform. I am willing to donate blood for your request. My blood group is ${currentUser.bloodGroup}. Please contact me at ${currentUser.phone}.`;
    
    // Open messaging app or call
    if (confirm('How would you like to contact them?\n\nOK = Call directly\nCancel = Send SMS')) {
        window.location.href = `tel:${contact}`;
    } else {
        window.location.href = `sms:${contact}?body=${encodeURIComponent(message)}`;
    }
    
    showMessage('Thank you for your willingness to help! 🙏', 'success');
    
    // Log the response
    console.log(`🩸 Donation response: User ${currentUser.name} responding to request ${requestId}`);
}

function shareRequest(requestId) {
    const request = requests.find(r => r.id == requestId);
    if (!request) return;

    const shareText = `🩸 URGENT BLOOD NEEDED 🩸\n\nBlood Group: ${request.bloodGroup}\nHospital: ${request.hospital}\nUrgency: ${request.urgency}\nUnits: ${request.unitsNeeded || 1}\n\nContact: ${request.contact}\n\nPlease share to save a life! #BloodDonation #SaveLives`;

    if (navigator.share) {
        navigator.share({
            title: 'Blood Donation Request - LifeShare',
            text: shareText,
            url: window.location.href
        }).catch(console.error);
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showMessage('Request details copied to clipboard! Share it with others.', 'success');
        }).catch(() => {
            // Final fallback: show text in alert
            alert(`Share this blood request:\n\n${shareText}`);
        });
    }
}

// ===========================================
// FORM VALIDATION HELPERS
// ===========================================

function validateEmail(e) {
    const email = e.target;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email.value && !emailRegex.test(email.value)) {
        email.style.borderColor = '#e74c3c';
        showValidationMessage(email, 'Please enter a valid email address');
    } else {
        email.style.borderColor = '#27ae60';
        hideValidationMessage(email);
    }
}

function validateAge(e) {
    const age = parseInt(e.target.value);
    
    if (age && (age < CONFIG.MIN_AGE || age > CONFIG.MAX_AGE)) {
        e.target.style.borderColor = '#e74c3c';
        showValidationMessage(e.target, `Age must be between ${CONFIG.MIN_AGE} and ${CONFIG.MAX_AGE}`);
    } else if (age) {
        e.target.style.borderColor = '#27ae60';
        hideValidationMessage(e.target);
    }
}

function showPasswordStrength(e) {
    const password = e.target.value;
    const strengthMeter = getOrCreatePasswordMeter(e.target);
    
    let strength = 0;
    let feedback = [];

    // Length check
    if (password.length >= 8) strength++;
    else feedback.push('At least 8 characters');

    // Number check
    if (/\d/.test(password)) strength++;
    else feedback.push('Include numbers');

    // Uppercase check
    if (/[A-Z]/.test(password)) strength++;
    else feedback.push('Include uppercase letters');

    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    else feedback.push('Include special characters');

    // Update strength meter
    const strengthLevels = ['Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['#e74c3c', '#f39c12', '#f1c40f', '#27ae60'];
    
    strengthMeter.className = `password-strength strength-${strength}`;
    strengthMeter.innerHTML = `
        <div class="strength-bar">
            <div class="strength-fill" style="width: ${(strength/4)*100}%; background: ${strengthColors[strength-1] || '#e74c3c'}"></div>
        </div>
        <div class="strength-text">${strengthLevels[strength-1] || 'Too weak'}</div>
        ${feedback.length > 0 ? `<div class="strength-tips">${feedback.join(', ')}</div>` : ''}
    `;
}

function getOrCreatePasswordMeter(passwordInput) {
    let meter = passwordInput.parentNode.querySelector('.password-strength');
    if (!meter) {
        meter = document.createElement('div');
        meter.className = 'password-strength';
        passwordInput.parentNode.appendChild(meter);
        
        // Add password strength styles
        if (!document.getElementById('passwordStrengthStyles')) {
            const style = document.createElement('style');
            style.id = 'passwordStrengthStyles';
            style.textContent = `
                .password-strength {
                    margin-top: 0.5rem;
                    font-size: 0.8rem;
                }
                .strength-bar {
                    height: 4px;
                    background: #ddd;
                    border-radius: 2px;
                    overflow: hidden;
                    margin-bottom: 0.25rem;
                }
                .strength-fill {
                    height: 100%;
                    transition: width 0.3s ease, background 0.3s ease;
                }
                .strength-text {
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }
                .strength-tips {
                    color: #666;
                    font-size: 0.7rem;
                }
            `;
            document.head.appendChild(style);
        }
    }
    return meter;
}

function showValidationMessage(input, message) {
    let msgElement = input.parentNode.querySelector('.validation-message');
    if (!msgElement) {
        msgElement = document.createElement('div');
        msgElement.className = 'validation-message';
        msgElement.style.cssText = 'color: #e74c3c; font-size: 0.8rem; margin-top: 0.25rem;';
        input.parentNode.appendChild(msgElement);
    }
    msgElement.textContent = message;
}

function hideValidationMessage(input) {
    const msgElement = input.parentNode.querySelector('.validation-message');
    if (msgElement) {
        msgElement.remove();
    }
}

// ===========================================
// UTILITY FUNCTIONS
// ===========================================

function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'flex';
    }
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
}

function showMessage(message, type = 'success') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
        <button class="message-close" onclick="this.parentNode.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add close button styles
    if (!document.getElementById('messageStyles')) {
        const style = document.createElement('style');
        style.id = 'messageStyles';
        style.textContent = `
            .message {
                display: flex;
                align-items: center;
                gap: 0.8rem;
            }
            .message-close {
                background: none;
                border: none;
                color: inherit;
                cursor: pointer;
                padding: 0.2rem;
                border-radius: 50%;
                transition: background 0.3s ease;
                margin-left: auto;
            }
            .message-close:hover {
                background: rgba(255,255,255,0.2);
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(messageDiv);
    
    // Auto-remove after duration
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        }
    }, CONFIG.MESSAGE_DURATION);
    
    console.log(`💬 Message: ${type.toUpperCase()} - ${message}`);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showKeyboardShortcuts() {
    const shortcuts = `
        ⌨️ KEYBOARD SHORTCUTS:
        
        ESC - Return to Home/Dashboard
        F1 - Show this help (you're seeing it now!)
        
        🔍 SEARCH TIPS:
        - Search donors/requests by blood group (e.g., "A+", "O-")
        - Search by name or hospital
        - Use partial matches (e.g., "City" finds "City General Hospital")
        
        🩸 QUICK LOGIN:
        Email: john@example.com
        Password: password123
    `;
    
    alert(shortcuts);
}

// ===========================================
// ADDITIONAL STYLING FUNCTIONS
// ===========================================

function addDonorStyles() {
    if (document.getElementById('donorStyles')) return;
    
    const style = document.createElement('style');
    style.id = 'donorStyles';
    style.textContent = `
        .donor-item {
            border-left: 4px solid #27ae60;
            transition: all 0.3s ease;
        }
        .donor-item:hover {
            transform: translateX(5px);
            box-shadow: 0 8px 25px rgba(39, 174, 96, 0.2);
        }
        .donor-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 1rem;
        }
        .donor-info {
            display: flex;
            align-items: center;
            gap: 0.8rem;
            flex-wrap: wrap;
        }
        .donor-name {
            font-size: 1.1rem;
            color: var(--text-dark);
        }
        .blood-group-badge {
            padding: 0.3rem 0.8rem;
            border-radius: 20px;
            color: white;
            font-weight: 600;
            font-size: 0.8rem;
        }
        .blood-group-badge.apos, .blood-group-badge.aneg { background: #e74c3c; }
        .blood-group-badge.bpos, .blood-group-badge.bneg { background: #8e44ad; }
        .blood-group-badge.abpos, .blood-group-badge.abneg { background: #2980b9; }
        .blood-group-badge.opos, .blood-group-badge.oneg { background: #27ae60; }
        .donor-stats .donation-count {
            background: #f39c12;
            color: white;
            padding: 0.2rem 0.6rem;
            border-radius: 15px;
            font-size: 0.7rem;
            font-weight: 600;
        }
        .donor-stats .new-donor {
            background: #3498db;
            color: white;
            padding: 0.2rem 0.6rem;
            border-radius: 15px;
            font-size: 0.7rem;
            font-weight: 600;
        }
        .donor-contact {
            display: grid;
            gap: 0.5rem;
            margin-bottom: 1rem;
        }
        .contact-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.9rem;
            color: #666;
        }
        .contact-item i {
            width: 16px;
            color: var(--primary-color);
        }
        .contact-item a {
            color: var(--primary-color);
            text-decoration: none;
            transition: color 0.3s ease;
        }
        .contact-item a:hover {
            color: var(--secondary-color);
            text-decoration: underline;
        }
        .donor-actions {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }
        .btn-contact, .btn-email {
            padding: 0.5rem 1rem;
            border: none;
            border-radius: 20px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 600;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 0.3rem;
        }
        .btn-contact {
            background: #27ae60;
            color: white;
        }
        .btn-contact:hover {
            background: #2ecc71;
            transform: translateY(-2px);
        }
        .btn-email {
            background: #3498db;
            color: white;
        }
        .btn-email:hover {
            background: #5dade2;
            transform: translateY(-2px);
        }
    `;
    document.head.appendChild(style);
}

function addRequestStyles() {
    if (document.getElementById('requestStyles')) return;
    
    const style = document.createElement('style');
    style.id = 'requestStyles';
    style.textContent = `
        .request-item {
            border-left: 4px solid #e74c3c;
            transition: all 0.3s ease;
        }
        .request-item:hover {
            transform: translateX(5px);
            box-shadow: 0 8px 25px rgba(231, 76, 60, 0.2);
        }
        .request-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 1rem;
            flex-wrap: wrap;
            gap: 0.5rem;
        }
        .request-info {
            flex: 1;
        }
        .hospital-name {
            font-size: 1.1rem;
            color: var(--text-dark);
            margin-bottom: 0.5rem;
            display: block;
        }
        .request-badges {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }
        .urgency-badge {
            padding: 0.3rem 0.8rem;
            border-radius: 20px;
            color: white;
            font-weight: 600;
            font-size: 0.8rem;
            display: inline-flex;
            align-items: center;
            gap: 0.3rem;
        }
        .units-needed .units-badge {
            background: #95a5a6;
            color: white;
            padding: 0.2rem 0.6rem;
            border-radius: 15px;
            font-size: 0.7rem;
            font-weight: 600;
        }
        .request-details {
            margin-bottom: 1rem;
        }
        .description {
            font-size: 0.9rem;
            color: #666;
            background: rgba(0,0,0,0.03);
            padding: 0.8rem;
            border-radius: 8px;
            margin-bottom: 1rem;
            display: flex;
            align-items: flex-start;
            gap: 0.5rem;
        }
        .description i {
            margin-top: 3px;
            color: var(--primary-color);
        }
        .request-contact {
            display: grid;
            gap: 0.5rem;
        }
        .request-actions {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }
        .btn-respond, .btn-share {
            padding: 0.5rem 1rem;
            border: none;
            border-radius: 20px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 600;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 0.3rem;
        }
        .btn-respond {
            background: #e74c3c;
            color: white;
        }
        .btn-respond:hover {
            background: #c0392b;
            transform: translateY(-2px);
        }
        .btn-share {
            background: #3498db;
            color: white;
        }
        .btn-share:hover {
            background: #2980b9;
            transform: translateY(-2px);
        }
    `;
    document.head.appendChild(style);
}