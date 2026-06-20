window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hide');
    }, 1500);
});

window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', scrollY > 40);
});

const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
        }
    });
}, {
    threshold: .15
});
revealEls.forEach(el => io.observe(el));

function animateCount(el, target) {
    let start = 0;
    const duration = 1800;
    const step = target / duration * 16;

    const timer = setInterval(() => {
        start += step;
        if (start >= target) {
            start = target;
            clearInterval(timer);
        }
        el.textContent = Math.floor(start).toLocaleString();
    }, 16);
}

const statObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.querySelectorAll('.num').forEach(n => {
                animateCount(n, +n.dataset.target);
            });
            statObs.unobserve(e.target);
        }
    });
}, {
    threshold: .3
});
document.querySelectorAll('.stats').forEach(s => statObs.observe(s));

const heroParticles = document.getElementById('hero-particles');
for (let i = 0; i < 18; i++) {
    const d = document.createElement('div');
    d.className = 'drop';
    d.style.left = Math.random() * 100 + '%';
    d.style.animationDuration = (Math.random() * 8 + 5) + 's';
    d.style.animationDelay = (Math.random() * 6) + 's';
    d.style.width = d.style.height = (Math.random() * 8 + 4) + 'px';
    d.style.background = Math.random() > .5 ? 'var(--orange)' : 'rgba(255,255,255,.6)';
    heroParticles.appendChild(d);
}

document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(600px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateY(-10px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) translateY(0)';
    });
});

const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let W;
let H;
const particles = [];

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}

resize();
window.addEventListener('resize', resize);

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.r = Math.random() * 2 + .5;
        this.vx = (Math.random() - .5) * .4;
        this.vy = (Math.random() - .5) * .4;
        this.alpha = Math.random() * .3 + .05;
        this.color = Math.random() > .5 ? '243,112,33' : '0,61,165';
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
        ctx.fill();
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) {
            this.reset();
        }
    }
}

for (let i = 0; i < 80; i++) {
    particles.push(new Particle());
}

function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const d = Math.sqrt(dx * dx + dy * dy);

            if (d < 120) {
                ctx.strokeStyle = `rgba(0,61,165,${.06 * (1 - d / 120)})`;
                ctx.lineWidth = .5;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(loop);
}

loop();

const chatWidget = document.getElementById('chat-widget');
const chatToggle = document.getElementById('chat-toggle');
const chatPanel = document.getElementById('chat-panel');
const chatClose = document.getElementById('chat-close');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const suggestionButtons = document.querySelectorAll('.chat-suggestions button');

const answers = [
    {
        keywords: ['time', 'timing', 'open', 'close', 'hours', '24'],
        response: "We're open 24 hours, so you can visit Lohitha Petroleum's any time."
    },
    {
        keywords: ['location', 'address', 'where', 'map', 'directions', 'route'],
        response: "We're located at Sy No 334/2, Achanta Mandal Sh219, Kodamanchili, Andhra Pradesh 534269. You can also use the Google Maps section on this page for directions."
    },
    {
        keywords: ['service', 'services', 'petrol', 'diesel', 'oil', 'engine', 'air', 'water'],
        response: "We offer Petrol, Diesel, Engine Oils, Air Filling, Drinking Water, Digital Payments, and a clean fueling environment."
    },
    {
        keywords: ['payment', 'upi', 'card', 'cash', 'digital', 'online'],
        response: "Yes, digital payments are accepted. You can pay with UPI, cards, and online payment methods."
    },
    {
        keywords: ['phone', 'call', 'contact', 'number', 'mobile', 'whatsapp'],
        response: "You can call us at +91 07660037667. WhatsApp is also available on the same number."
    },
    {
        keywords: ['quality', 'genuine', 'measure', 'accurate', 'trust'],
        response: "We provide genuine Indian Oil fuel with trusted quality and accurate dispensing."
    },
    {
        keywords: ['hello', 'hi', 'hey', 'namaste'],
        response: "Hello! I can help with timings, location, services, payments, and contact details."
    }
];

function setChatOpen(isOpen) {
    chatWidget.classList.toggle('open', isOpen);
    chatPanel.setAttribute('aria-hidden', String(!isOpen));
    chatToggle.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
        setTimeout(() => chatInput.focus(), 180);
    }
}

function addChatMessage(text, sender) {
    const message = document.createElement('div');
    message.className = `chat-message ${sender}`;
    message.textContent = text;
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getBotResponse(question) {
    const normalizedQuestion = question.toLowerCase();
    const match = answers.find(item => item.keywords.some(keyword => normalizedQuestion.includes(keyword)));

    if (match) {
        return match.response;
    }

    return "I can help with basic details like timings, location, services, payments, fuel quality, and contact number. For anything else, please call +91 07660037667.";
}

function submitChatQuestion(question) {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) {
        return;
    }

    addChatMessage(trimmedQuestion, 'user');
    chatInput.value = '';

    setTimeout(() => {
        addChatMessage(getBotResponse(trimmedQuestion), 'bot');
    }, 350);
}

chatToggle.addEventListener('click', () => {
    setChatOpen(!chatWidget.classList.contains('open'));
});

chatClose.addEventListener('click', () => {
    setChatOpen(false);
});

chatForm.addEventListener('submit', e => {
    e.preventDefault();
    submitChatQuestion(chatInput.value);
});

suggestionButtons.forEach(button => {
    button.addEventListener('click', () => {
        submitChatQuestion(button.dataset.question);
    });
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && chatWidget.classList.contains('open')) {
        setChatOpen(false);
    }
});
