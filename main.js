// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Custom Cursor Logic
const cursor = document.querySelector('.custom-cursor');
const links = document.querySelectorAll('a, button, input[type="range"], select');

document.addEventListener('mousemove', (e) => {
    gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: "power2.out"
    });
});

links.forEach(link => {
    link.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    link.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

// Magnetic Buttons
const magneticEls = document.querySelectorAll('.magnetic');

magneticEls.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
        const position = el.getBoundingClientRect();
        const x = e.clientX - position.left - position.width / 2;
        const y = e.clientY - position.top - position.height / 2;

        gsap.to(el, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.3,
            ease: "power2.out"
        });
    });

    el.addEventListener('mouseleave', () => {
        gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: "elastic.out(1, 0.3)"
        });
    });
});

// Animations Initiales (Hero)
const tlHero = gsap.timeline();

tlHero.fromTo('.reveal-text', 
    { y: 100, opacity: 0, clipPath: 'inset(100% 0 0 0)' },
    { y: 0, opacity: 1, clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: "power4.out", stagger: 0.2, delay: 0.2 }
)
.fromTo('.reveal-fade',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.2 },
    "-=0.6"
);

// Ticker Animation
gsap.to('.ticker', {
    xPercent: -50,
    ease: "none",
    duration: 10,
    repeat: -1
});

// Scroll Animations
const sections = document.querySelectorAll('.section-title, .glass-panel, .comparison-table');

sections.forEach((section) => {
    gsap.fromTo(section, 
        { y: 50, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: section,
                start: "top 85%",
                toggleActions: "play none none reverse"
            }
        }
    );
});

// CTA Animation
gsap.fromTo('.cta-content h2, .cta-content p, .cta-content .btn-primary',
    { y: 50, opacity: 0 },
    {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.cta-section',
            start: "top 75%"
        }
    }
);

// Simulator Logic
const usersInput = document.getElementById('users');
const usersVal = document.getElementById('users-val');
const softwareSelect = document.getElementById('software');
const yearsInput = document.getElementById('years');
const yearsVal = document.getElementById('years-val');

const saasCostEl = document.getElementById('saas-cost');
const totalSavingsEl = document.getElementById('total-savings');

const ownCost = 6000; // OWN Full Edition price in Euros

// Function to format currency
const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
};

// Function to animate number change
const animateValue = (element, start, end, duration) => {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Easing function (easeOutExpo)
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        
        const currentVal = Math.floor(progress * (end - start) + start);
        element.innerHTML = formatCurrency(currentVal);
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.innerHTML = formatCurrency(end);
        }
    };
    window.requestAnimationFrame(step);
};

let currentSaasCost = 0;
let currentSavings = 0;

function calculateROI() {
    const users = parseInt(usersInput.value);
    usersVal.textContent = users;
    
    const years = parseInt(yearsInput.value);
    yearsVal.textContent = years + (years > 1 ? ' ans' : ' an');
    
    let monthlyTotal = 0;

    const sw = softwareSelect.value;

    const linearUsers = Math.max(users, 1);

    if (sw === 'hubspot_pro') {
        const base = 792;
        const includedSeats = 3;
        const extraSeat = 45;
        monthlyTotal = base + Math.max(0, linearUsers - includedSeats) * extraSeat;
    } else if (sw === 'hubspot_ent') {
        const base = 3530;
        const includedSeats = 5;
        const extraSeat = 75;
        monthlyTotal = base + Math.max(0, linearUsers - includedSeats) * extraSeat;
    } else {
        let pricePerUserMonth = 0;

        if (sw === 'salesforce_starter') pricePerUserMonth = 25;
        else if (sw === 'salesforce_pro') pricePerUserMonth = 100;
        else if (sw === 'salesforce_ent') pricePerUserMonth = 175;
        else if (sw === 'salesforce_unlimited') pricePerUserMonth = 350;
        else if (sw === 'odoo') pricePerUserMonth = 31;
        else if (sw === 'odoo_custom') pricePerUserMonth = 61;
        else if (sw === 'pipedrive_lite') pricePerUserMonth = 14;
        else if (sw === 'pipedrive_growth') pricePerUserMonth = 39;
        else if (sw === 'pipedrive_premium') pricePerUserMonth = 59;
        else if (sw === 'pipedrive_ultimate') pricePerUserMonth = 79;

        monthlyTotal = linearUsers * pricePerUserMonth;
    }

    const newSaasCost = monthlyTotal * 12 * years;
    const newSavings = newSaasCost - ownCost;
    
    // Animate values
    animateValue(saasCostEl, currentSaasCost, newSaasCost, 800);
    animateValue(totalSavingsEl, currentSavings, newSavings, 1000);
    
    // Change color based on savings (just in case they choose 1 user for 1 year Odoo = negative savings)
    if (newSavings < 0) {
        totalSavingsEl.style.background = '#ff4b4b';
        totalSavingsEl.style.webkitBackgroundClip = 'text';
    } else {
        totalSavingsEl.style.background = 'var(--accent-gradient)';
        totalSavingsEl.style.webkitBackgroundClip = 'text';
    }

    currentSaasCost = newSaasCost;
    currentSavings = newSavings;
}

// Event Listeners
usersInput.addEventListener('input', calculateROI);
softwareSelect.addEventListener('change', calculateROI);
yearsInput.addEventListener('input', calculateROI);

// Initial Calculation
calculateROI();
