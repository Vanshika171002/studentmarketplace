document.addEventListener('DOMContentLoaded', () => {
    // --- Existing code for Buyer/Seller sections ---
    const buyerBtn = document.getElementById('buyerBtn');
    const sellerBtn = document.getElementById('sellerBtn');
    const buyerSection = document.getElementById('buyerSection');
    const sellerSection = document.getElementById('sellerSection');

    const switchSection = (sectionToShow, sectionToHide, btnToActivate, btnToDeactivate) => {
        sectionToShow.classList.add('active');
        sectionToHide.classList.remove('active');
        btnToActivate.classList.add('active');
        btnToDeactivate.classList.remove('active');
    };

    buyerBtn.addEventListener('click', () => {
        switchSection(buyerSection, sellerSection, buyerBtn, sellerBtn);
    });

    sellerBtn.addEventListener('click', () => {
        // ⚡ restrict seller section to logged-in students
        const token = localStorage.getItem("token");
        if (!token) {
            alert("Please login to access the Seller Dashboard.");
            return;
        }
        switchSection(sellerSection, buyerSection, sellerBtn, buyerBtn);
    });

    // --- Authentication Modal and OTP logic ---
    const BACKEND_URL = 'http://localhost:5000'; 

    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const authModal = document.getElementById('authModal');
    const closeBtn = document.querySelector('.close-btn');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const otpForm = document.getElementById('otpForm'); 
    const otpCodeInput = document.getElementById('otpCode'); 

    // Function to update navbar
    function updateNavbar() {
        const token = localStorage.getItem("token");
        if (token) {
            loginBtn.style.display = "none";
            logoutBtn.style.display = "inline-block";
        } else {
            loginBtn.style.display = "inline-block";
            logoutBtn.style.display = "none";
        }
    }

    // Logout handler
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("studentId");
        alert("You have been logged out.");
        updateNavbar();
    });

    // Show the modal when the login button is clicked
    loginBtn.addEventListener('click', () => {
        authModal.style.display = 'flex';
        // Ensure the login form is shown by default
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        otpForm.classList.remove('active');
    });

    // Hide the modal when the close button or outside the modal is clicked
    closeBtn.addEventListener('click', () => {
        authModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == authModal) {
            authModal.style.display = 'none';
        }
    });

    // Switch between login and registration forms
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        otpForm.classList.remove('active');
    });

    registerTab.addEventListener('click', () => {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        otpForm.classList.remove('active');
    });

    // Handle student registration form submission
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const studentId = document.getElementById('regStudentId').value;
        const password = document.getElementById('regPassword').value;

        try {
            const submitButton = registerForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentId, password })
            });

            const data = await response.json();
            if (response.ok) {
                alert(data.msg);
                registerForm.classList.remove('active');
                otpForm.classList.add('active');
                localStorage.setItem("tempStudentId", studentId);
            } else {
                alert(`Registration failed: ${data.msg}`);
            }
        } catch (error) {
            console.error('Registration Error:', error);
            alert('An error occurred during registration. Please try again.');
        } finally {
        // Re-enable the submit button
            const submitButton = registerForm.querySelector('button[type="submit"]');
            submitButton.disabled = false;
        }
    
    });
    
    // Handle OTP form submission
    otpForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const studentId = localStorage.getItem("tempStudentId");
        const otp = otpCodeInput.value;

        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentId, otp })
            });

            const data = await response.json();
            if (response.ok) {
                alert(data.msg);
                otpForm.classList.remove('active');
                loginForm.classList.add('active');
                loginTab.classList.add('active');
                registerTab.classList.remove('active');
                localStorage.removeItem("tempStudentId");
            } else {
                alert(`Verification failed: ${data.msg}`);
            }
        } catch (error) {
            console.error('OTP Verification Error:', error);
            alert('An error occurred during OTP verification. Please try again.');
        }
    });

    // Handle student login form submission
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const studentId = document.getElementById('studentId').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentId, password })
            });

            const data = await response.json();
            if (response.ok) {
                alert('Login successful! Welcome.');
                localStorage.setItem("token", data.token); 
                localStorage.setItem("studentId", studentId); 
                authModal.style.display = 'none';
                updateNavbar(); 
            } else {
                alert(`Login failed: ${data.msg}`);
            }
        } catch (error) {
            console.error('Login Error:', error);
            alert('An error occurred during login. Please try again.');
        }
    });

    // Run navbar update on page load
    updateNavbar();
});