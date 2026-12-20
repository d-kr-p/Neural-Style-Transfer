function previewFile(input, previewId) {
    const preview = document.getElementById(previewId);
    const file = input.files[0];
    const reader = new FileReader();

    reader.addEventListener("load", function () {
        preview.innerHTML = `<img src="${reader.result}" alt="Image Preview">`;
    }, false);

    if (file) {
        reader.readAsDataURL(file);
    }
}

window.onload = function() {
    const resultSection = document.getElementById('resultSection');
    if (resultSection) {
        resultSection.scrollIntoView({ behavior: "smooth" });
    }

    // Neural Network Background Animation
    const canvas = document.getElementById('neuralCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        const mouse = { x: null, y: null, radius: 150 };

        // Theme palette: mostly Teal & Sky Cyan, with occasional Warm Amber accents
        const palette = [
            { r: 45, g: 212, b: 191 },  // Teal (#2dd4bf)
            { r: 20, g: 184, b: 166 },  // Deep Teal (#14b8a6)
            { r: 56, g: 189, b: 248 },  // Sky Cyan (#38bdf8)
            { r: 245, g: 158, b: 11 }   // Warm Amber (#f59e0b)
        ];

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.45;
                this.vy = (Math.random() - 0.5) * 0.45;
                this.size = Math.random() * 2.5 + 1.2;
                // 85% teal/cyan nodes, 15% warm amber accent nodes
                const pick = Math.random() < 0.85
                    ? Math.floor(Math.random() * 3)
                    : 3;
                this.color = palette[pick];
                this.density = (Math.random() * 25) + 1;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Mouse interaction
                if (mouse.x !== null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < mouse.radius && distance > 0) {
                        const forceDirectionX = dx / distance;
                        const forceDirectionY = dy / distance;
                        const force = (mouse.radius - distance) / mouse.radius;
                        this.x -= forceDirectionX * force * this.density;
                        this.y -= forceDirectionY * force * this.density;
                    }
                }

                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;
            }

            draw() {
                const { r, g, b } = this.color;
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.45)`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            const numParticles = Math.floor(window.innerWidth / 16);
            for (let i = 0; i < numParticles; i++) {
                particles.push(new Particle());
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.update();
                p.draw();

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const d = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (d < 110) {
                        const { r, g, b } = p.color;
                        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.18 * (1 - d / 110)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }

        window.addEventListener('resize', () => { resize(); initParticles(); });
        window.addEventListener('mousemove', (event) => {
            mouse.x = event.clientX;
            mouse.y = event.clientY;
        });
        window.addEventListener('mouseout', () => {
            mouse.x = null;
            mouse.y = null;
        });

        resize();
        initParticles();
        animate();
    }

    // Range Slider Logic
    const range = document.getElementById('alphaRange');
    const rangeValue = document.getElementById('rangeValue');

    function updateRange() {
        const val = parseFloat(range.value);
        const min = parseFloat(range.min) || 0;
        const max = parseFloat(range.max) || 1;
        const percentage = ((val - min) * 100) / (max - min);

        if (rangeValue) {
            rangeValue.textContent = val;
            const thumbWidth = 22;
            const offset = thumbWidth / 2 - (percentage * thumbWidth / 100);
            rangeValue.style.left = `calc(${percentage}% + ${offset}px)`;
        }

        // Teal -> Sky Cyan -> Amber active fill on dark obsidian track
        range.style.background = `linear-gradient(to right, #14b8a6 0%, #38bdf8 ${percentage * 0.65}%, #f59e0b ${percentage}%, rgba(15, 22, 32, 0.9) ${percentage}%, rgba(15, 22, 32, 0.9) 100%)`;
    }

    if (range) {
        range.addEventListener('input', updateRange);
        updateRange();
    }
};
