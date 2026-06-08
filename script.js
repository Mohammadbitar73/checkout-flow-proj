document.addEventListener('DOMContentLoaded', () => {
    console.log("Checkout engine fully ready!");

    const form = document.getElementById('checkout-form');
    const sections = document.querySelectorAll('.form-section');
    const steps = document.querySelectorAll('.step');
    const statusScreen = document.getElementById('status-screen');

    // Input Element Targets for Auto-Formatting
    const cardNumber = document.getElementById('card-number');
    const cardExpiry = document.getElementById('card-expiry');

    // 1. Live Input Spacer Maskings
    cardNumber?.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
    });

    cardExpiry?.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 2) {
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        e.target.value = val;
    });

    // 2. Linear Step Switching Controls
    document.querySelectorAll('.next-btn').forEach(button => {
        button.addEventListener('click', () => {
            const currentSection = button.closest('.form-section');
            const nextIndex = button.getAttribute('data-next');
            
            if (validateSection(currentSection)) {
                goToSection(nextIndex);
            }
        });
    });

    document.querySelectorAll('.prev-btn').forEach(button => {
        button.addEventListener('click', () => {
            const prevIndex = button.getAttribute('data-prev');
            goToSection(prevIndex);
        });
    });

    function goToSection(index) {
        sections.forEach(sec => sec.classList.remove('active'));
        steps.forEach(step => step.classList.remove('active'));

        // STATE 5 Trigger: Inject data into Review Card automatically
        if (index == 5) {
            document.getElementById('review-name').textContent = document.getElementById('full-name').value;
            document.getElementById('review-email').textContent = document.getElementById('email').value;
            document.getElementById('review-address').textContent = 
                `${document.getElementById('address').value}, ${document.getElementById('city').value}`;
        }

        const nextSection = document.getElementById(`section-${index}`);
        const nextStep = document.getElementById(`step-dot-${index}`);

        if (nextSection && nextStep) {
            nextSection.classList.add('active');
            nextStep.classList.add('active');
        }
    }

    // 3. Client-Side Field Validation Engine
    function validateSection(section) {
        let isSectionValid = true;
        const inputs = section.querySelectorAll('input[required]');

        inputs.forEach(input => {
            const errorSpan = input.nextElementSibling;
            let isValid = true;
            let message = '';

            // Blank state catch
            if (!input.value.trim()) {
                isValid = false;
                message = 'This field is required.';
            } else {
                // Formatting Regex Evaluations
                if (input.id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
                    isValid = false;
                    message = 'Please enter a valid email address.';
                } else if (input.id === 'phone' && input.value.replace(/\D/g, '').length < 7) {
                    isValid = false;
                    message = 'Please enter a valid phone number (at least 7 digits).';
                } else if (input.id === 'card-number' && input.value.replace(/\s/g, '').length < 16) {
                    isValid = false;
                    message = 'Card number must be 16 digits.';
                } else if (input.id === 'card-expiry') {
                    const parts = input.value.split('/');
                    if (parts.length !== 2 || parts[0] > 12 || parts[0] === '00' || parts[1].length < 2) {
                        isValid = false;
                        message = 'Use valid MM/YY format.';
                    }
                } else if (input.id === 'card-cvv' && input.value.length < 3) {
                    isValid = false;
                    message = 'Invalid CVV layout.';
                }
            }

            if (!isValid) {
                input.classList.add('invalid');
                if (errorSpan) errorSpan.textContent = message;
                isSectionValid = false;
            } else {
                input.classList.remove('invalid');
                if (errorSpan) errorSpan.textContent = '';
            }
        });

        return isSectionValid;
    }

    // 4. Asynchronous Gate Submission Handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const finalSection = document.getElementById('section-5');
        if (!validateSection(finalSection)) return;

        const submitBtn = document.getElementById('submit-pay');
        const btnText = submitBtn.querySelector('.btn-text');
        const spinner = submitBtn.querySelector('.spinner');

        // Freeze controls & activate loading state
        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        spinner.classList.remove('hidden');

        // Emulate Server Gateway network response latency delay (2.5 seconds)
        setTimeout(() => {
            form.classList.add('hidden');
            document.querySelector('.progress-bar').classList.add('hidden');
            statusScreen.classList.remove('hidden');

            const paymentSuccess = Math.random() > 0.2; // 80% Success metric simulation

            if (paymentSuccess) {
                statusScreen.innerHTML = `
                    <div class="status-icon success-text">✓</div>
                    <h2 class="success-text">Payment Successful!</h2>
                    <p>Thank you for your order. Your unique confirmation tracker code is <strong>#HP-${Math.floor(Math.random() * 90000) + 10000}</strong>.</p>
                `;
            } else {
                statusScreen.innerHTML = `
                    <div class="status-icon error-text">✕</div>
                    <h2 class="error-text">Payment Declined</h2>
                    <p>The processing terminal returned a card exception error. Please review card rules or clear filters.</p>
                    <button type="button" class="btn prev-btn" id="retry-btn" style="margin-top:2rem; margin-left: auto; margin-right: auto;">Return to Payment</button>
                `;
                
                // Add click handler to reset and allow users to re-try payment details
                document.getElementById('retry-btn').addEventListener('click', () => {
                    statusScreen.classList.add('hidden');
                    form.classList.remove('hidden');
                    document.querySelector('.progress-bar').classList.remove('hidden');
                    submitBtn.disabled = false;
                    btnText.classList.remove('hidden');
                    spinner.classList.add('hidden');
                    goToSection(4);
                });
            }
        }, 2500);
    });
});