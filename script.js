// Hotel Booking System - Main JavaScript File

// ==================== Utility Functions ====================

// Format currency
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Calculate days between two dates
function calculateDays(checkin, checkout) {
    const start = new Date(checkin);
    const end = new Date(checkout);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate phone
function validatePhone(phone) {
    const re = /^[\d\s\-\+\(\)]+$/;
    return re.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

// Show alert message
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '9999';
    alertDiv.style.minWidth = '300px';
    alertDiv.style.animation = 'slideIn 0.3s ease';
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

// Add CSS animation for alerts
if (!document.getElementById('alert-styles')) {
    const style = document.createElement('style');
    style.id = 'alert-styles';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// ==================== Form Validation ====================

// Initialize form validation
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
                showAlert('Please fill in all required fields correctly.', 'error');
            }
            form.classList.add('was-validated');
        });

        // Real-time validation
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(input);
            });
        });
    });
}

// Validate individual field
function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    // Remove existing error message
    const existingError = field.parentElement.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    // Required field validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required.';
    }

    // Email validation
    if (field.type === 'email' && value && !validateEmail(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address.';
    }

    // Phone validation
    if (field.type === 'tel' && value && !validatePhone(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number.';
    }

    // Password validation
    if (field.type === 'password' && field.id === 'registerPassword' && value.length < 8) {
        isValid = false;
        errorMessage = 'Password must be at least 8 characters long.';
    }

    // Date validation
    if (field.type === 'date') {
        const date = new Date(value);
        if (value && isNaN(date.getTime())) {
            isValid = false;
            errorMessage = 'Please enter a valid date.';
        }
    }

    // Show error if invalid
    if (!isValid) {
        field.style.borderColor = '#e74c3c';
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '0.875rem';
        errorDiv.style.marginTop = '0.25rem';
        errorDiv.textContent = errorMessage;
        field.parentElement.appendChild(errorDiv);
    } else {
        field.style.borderColor = '#27ae60';
    }

    return isValid;
}

// ==================== Search Functionality ====================

// Initialize search form
function initSearchForm() {
    const searchForm = document.querySelector('.search-form');
    if (searchForm) {
        // Set minimum date to today
        const dateInputs = searchForm.querySelectorAll('input[type="date"]');
        const today = new Date().toISOString().split('T')[0];
        
        dateInputs.forEach(input => {
            input.setAttribute('min', today);
        });

        // Validate checkout is after checkin
        const checkinInput = searchForm.querySelector('input[type="date"]:first-of-type');
        const checkoutInput = searchForm.querySelectorAll('input[type="date"]')[1];
        
        if (checkinInput && checkoutInput) {
            checkinInput.addEventListener('change', function() {
                const checkinDate = new Date(this.value);
                checkinDate.setDate(checkinDate.getDate() + 1);
                checkoutInput.setAttribute('min', checkinDate.toISOString().split('T')[0]);
            });
        }
    }
}

// ==================== Room Booking Calculations ====================

// Initialize booking calculations
function initBookingCalculations() {
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    const nightsDisplay = document.getElementById('nights');
    const totalDisplay = document.getElementById('total');
    const pricePerNight = 120; // Default price, can be dynamic

    if (checkinInput && checkoutInput && nightsDisplay && totalDisplay) {
        function updateTotal() {
            const checkin = checkinInput.value;
            const checkout = checkoutInput.value;
            
            if (checkin && checkout) {
                const nights = calculateDays(checkin, checkout);
                const total = nights * pricePerNight;
                
                nightsDisplay.textContent = nights;
                totalDisplay.textContent = formatCurrency(total);
            } else {
                nightsDisplay.textContent = '0';
                totalDisplay.textContent = formatCurrency(0);
            }
        }

        checkinInput.addEventListener('change', updateTotal);
        checkoutInput.addEventListener('change', updateTotal);
    }
}

// ==================== Payment Form Handling ====================

// Format card number
function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    
    if (formattedValue.length > 19) {
        formattedValue = formattedValue.substring(0, 19);
    }
    
    input.value = formattedValue;
}

// Format expiry date
function formatExpiryDate(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
}

// Validate card number (Luhn algorithm)
function validateCardNumber(cardNumber) {
    const digits = cardNumber.replace(/\s/g, '');
    let sum = 0;
    let isEven = false;

    for (let i = digits.length - 1; i >= 0; i--) {
        let digit = parseInt(digits[i]);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    return sum % 10 === 0;
}

// Initialize payment form
function initPaymentForm() {
    const cardNumberInput = document.getElementById('cardNumber');
    const expiryInput = document.getElementById('expiry');
    const cvvInput = document.getElementById('cvv');

    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function() {
            formatCardNumber(this);
        });
    }

    if (expiryInput) {
        expiryInput.addEventListener('input', function() {
            formatExpiryDate(this);
        });
    }

    if (cvvInput) {
        cvvInput.addEventListener('input', function() {
            this.value = this.value.replace(/\D/g, '').substring(0, 4);
        });
    }
}

// ==================== Contact Form ====================

function handleContactSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value;

    // Simulate form submission
    showAlert('Thank you for your message! We will get back to you soon.', 'success');
    
    // Reset form
    e.target.reset();
    
    // In a real application, you would send this data to a server
    console.log('Contact form submitted:', { name, email, subject, message });
}

// ==================== Room Filtering ====================

function initRoomFilters() {
    const filterForm = document.querySelector('.filter-row');
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Filter functionality is handled in rooms.html inline script
            if (typeof applyFilters === 'function') {
                applyFilters();
            }
        });
    }
}

// ==================== Booking Management ====================

function cancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        // In a real application, this would send a request to the server
        showAlert('Booking cancelled successfully.', 'success');
        // Reload or update the page
        setTimeout(() => {
            location.reload();
        }, 1500);
    }
}

function confirmBooking(bookingId) {
    if (confirm('Confirm this booking?')) {
        // In a real application, this would send a request to the server
        showAlert('Booking confirmed!', 'success');
        setTimeout(() => {
            location.reload();
        }, 1500);
    }
}

// ==================== Local Storage for User Data ====================

// Save user data
function saveUserData(data) {
    localStorage.setItem('userData', JSON.stringify(data));
}

// Get user data
function getUserData() {
    const data = localStorage.getItem('userData');
    return data ? JSON.parse(data) : null;
}

// Clear user data
function clearUserData() {
    localStorage.removeItem('userData');
}

// ==================== Initialize on Page Load ====================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all features
    initFormValidation();
    initSearchForm();
    initBookingCalculations();
    initPaymentForm();
    initRoomFilters();

    // Set minimum dates for date inputs
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    dateInputs.forEach(input => {
        if (!input.hasAttribute('min')) {
            input.setAttribute('min', today);
        }
    });

    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add loading states to buttons
    const submitButtons = document.querySelectorAll('button[type="submit"], .btn-primary');
    submitButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.closest('form')?.checkValidity()) {
                this.style.opacity = '0.7';
                this.disabled = true;
            }
        });
    });
});

// ==================== Export Functions for Global Use ====================

// Make functions available globally
window.handleContactSubmit = handleContactSubmit;
window.cancelBooking = cancelBooking;
window.confirmBooking = confirmBooking;
