// --- Typewriter Effect ---
const terminalContainer = document.getElementById('terminal-text');
const cursor = document.getElementById('cursor');

const lines = [
    "Hello, World!",
    "I am Farahat Saafan"
];
let currentLineIndex = 0;
let currentCharIndex = 0;
let currentLineElement = null;

function typeWriter() {
    if (currentLineIndex < lines.length) {
        if (currentCharIndex === 0) {
            currentLineElement = document.createElement('div');
            currentLineElement.className = 'terminal-line';
            currentLineElement.innerHTML = '<span class="prompt">&gt; </span><span class="text"></span>';
            terminalContainer.appendChild(currentLineElement);
            currentLineElement.appendChild(cursor); // Move cursor to the end of the current line
        }
        
        const textSpan = currentLineElement.querySelector('.text');
        textSpan.textContent += lines[currentLineIndex].charAt(currentCharIndex);
        currentCharIndex++;

        if (currentCharIndex < lines[currentLineIndex].length) {
            setTimeout(typeWriter, 40 + Math.random() * 40); // Random typing speed
        } else {
            currentLineIndex++;
            currentCharIndex = 0;
            if (currentLineIndex < lines.length) {
                setTimeout(typeWriter, 500); // Delay before next line
            }
        }
    }
}
setTimeout(typeWriter, 600); // Initial delay


// --- Canvas Particle Network ---
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const mouse = { x: null, y: null, radius: 150 };

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
    if (prefersReducedMotion) {
        drawStaticParticles();
    }
});
resizeCanvas();

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});
window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 1.5 + 0.5; // Small dots
        this.speedX = (Math.random() - 0.5) * 0.5; // Slow movement
        this.speedY = (Math.random() - 0.5) * 0.5;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Bounce off edges
        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;
    }
    draw() {
        let particleColor = 'rgba(255, 255, 255, 0.2)'; // Base subtle color
        
        // Illuminate particles near the mouse
        if (mouse.x != null && mouse.y != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                // Glow effect intensity based on distance
                let intensity = 1 - (distance / mouse.radius);
                particleColor = `rgba(0, 240, 255, ${0.2 + (intensity * 0.8)})`;
            }
        }
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = particleColor;
        ctx.fill();
    }
}

// Drawing the glowing orb that follows the mouse
function drawMouseOrb() {
    if (mouse.x != null && mouse.y != null) {
        let gradient = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, mouse.radius);
        gradient.addColorStop(0, 'rgba(0, 240, 255, 0.15)'); // Soft cyan glow
        gradient.addColorStop(1, 'rgba(0, 240, 255, 0)');
        
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, mouse.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const numberOfParticles = Math.min(75, Math.max(25, Math.floor((width * height) / 14000)));
    for (let i = 0; i < numberOfParticles; i++) {
        particles.push(new Particle());
    }
}

function connectParticles() {
    for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            let distance = dx * dx + dy * dy;
            
            // Connect if close enough
            if (distance < (width / 12) * (height / 12)) {
                let opacity = 1 - (distance / ((width / 12) * (height / 12)));
                
                // Very thin subtle white lines by default
                ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.1})`; 
                ctx.lineWidth = 0.5; 
                
                // Illuminate lines near the mouse to electric cyan
                if (mouse.x != null && mouse.y != null) {
                    let mouseDistA = Math.sqrt(Math.pow(mouse.x - particles[a].x, 2) + Math.pow(mouse.y - particles[a].y, 2));
                    let mouseDistB = Math.sqrt(Math.pow(mouse.x - particles[b].x, 2) + Math.pow(mouse.y - particles[b].y, 2));
                    
                    if (mouseDistA < mouse.radius || mouseDistB < mouse.radius) {
                        ctx.strokeStyle = `rgba(0, 240, 255, ${opacity * 0.5})`; 
                    }
                }
                
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
        }
    }
}

function drawStaticParticles() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].draw();
    }
    connectParticles();
}

function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    
    drawMouseOrb(); // Soft background glow from mouse
    
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
    }
    connectParticles();
    requestAnimationFrame(animateParticles);
}

initParticles();
if (prefersReducedMotion) {
    drawStaticParticles();
} else {
    animateParticles();
}

// --- Intersection Observer for Scroll Reveal ---
const revealElements = document.querySelectorAll('.reveal');

const revealOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const revealObserver = new IntersectionObserver(function(entries, observer) {
    entries.forEach((entry, index) => {
        if (!entry.isIntersecting) {
            return;
        } else {
            // Add a small delay for staggered animation if multiple elements appear at once
            setTimeout(() => {
                entry.target.classList.add('active');
            }, index * 50);
            
            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

revealElements.forEach(el => {
    revealObserver.observe(el);
});

// --- Contact Form Mailto Submission ---
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!contactForm.checkValidity()) {
            const firstInvalid = contactForm.querySelector(':invalid');
            if (firstInvalid) {
                firstInvalid.focus();
            }
            contactForm.reportValidity();
            return;
        }

        const data = new FormData(contactForm);
        const senderName = (data.get('name') || '').toString().trim();
        const senderEmail = (data.get('email') || '').toString().trim();
        const messageText = (data.get('message') || '').toString().trim();

        const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName}`);
        const body = encodeURIComponent(
            `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${messageText}`
        );

        window.location.href = `mailto:farahatsafaan@gmail.com?subject=${subject}&body=${body}`;
        if (formStatus) {
            formStatus.textContent = 'Opening your email client to send the message...';
        }
        contactForm.reset();
    });
}

// Update footer year
document.getElementById('year').textContent = new Date().getFullYear();
