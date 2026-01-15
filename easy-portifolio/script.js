/* =========================
   CANVAS
========================= */
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

/* =========================
   TEXTOS (REFERÊNCIAS DOM)
========================= */
const heroTitle = document.getElementById("heroTitle");
const sobreText = document.getElementById("sobreText");
const contatoText = document.getElementById("contatoText");

/* =========================
   SCROLL VARS
========================= */
let targetScrollFactor = 0;
let scrollFactor = 0;
let heroOpacity = 1;

/* =========================
   ESTRELAS 3D
========================= */
const stars = [];
class Star {
    constructor() { this.reset(); }
    reset() {
        this.x = (Math.random() - 0.5) * canvas.width * 2;
        this.y = (Math.random() - 0.5) * canvas.height * 2;
        this.z = Math.random() * canvas.width;
        this.prevZ = this.z;
    }
    update() {
        scrollFactor += (targetScrollFactor - scrollFactor) * 0.05;
        const speed = 2 + scrollFactor * 15;
        this.prevZ = this.z;
        this.z -= speed;
        if (this.z <= 0) this.reset();
    }
    draw() {
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const x = cx + (this.x / this.z) * 500;
        const y = cy + (this.y / this.z) * 500;
        const px = cx + (this.x / this.prevZ) * 500;
        const py = cy + (this.y / this.prevZ) * 500;
        const alpha = 1 - this.z / canvas.width;
        ctx.strokeStyle = `rgba(200,220,255,${alpha})`;
        ctx.lineWidth = alpha * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(px, py);
        ctx.stroke();
    }
}
for (let i = 0; i < 300; i++) stars.push(new Star());

/* =========================
   REDE DO MOUSE
========================= */
const mouseParticles = [];
window.addEventListener("mousemove", e => {
    mouseParticles.push({
        x: e.clientX, y: e.clientY,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 100
    });
    if (mouseParticles.length > 50) mouseParticles.shift();
});

function drawMouseNetwork() {
    mouseParticles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.8;

        ctx.fillStyle = `rgba(0,255,255,${p.life / 100})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
        ctx.fill();

        for (let j = i + 1; j < mouseParticles.length; j++) {
            const p2 = mouseParticles[j];
            const dist = Math.hypot(p.x-p2.x, p.y-p2.y);
            if (dist < 100) {
                ctx.strokeStyle = `rgba(0,255,255,${(1-dist/100)*(p.life/100)})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(p.x,p.y);
                ctx.lineTo(p2.x,p2.y);
                ctx.stroke();
            }
        }
        if (p.life <= 0) mouseParticles.splice(i, 1);
    });
}

/* =========================
   WIREFRAME TEXT
========================= */
function drawWireframeText(opacity) {
    if (opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.font = "900 140px Segoe UI, Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(0,255,255,0.9)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(0,255,255,0.6)";
    ctx.shadowBlur = 20;
    ctx.strokeText("Cauanzera", canvas.width/2, canvas.height/2);
    ctx.restore();
}

/* =========================
   PROJETOS + CARDS
========================= */
const projects = document.getElementById("projects");
const projectCards = document.querySelectorAll(".project-card");

/* =========================
   RIPPLE EFFECT (HOVER)
========================= */
projectCards.forEach(card => {
    card.addEventListener("mouseenter", e => {
        const ripple = document.createElement("span");
        ripple.classList.add("ripple");

        const rect = card.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);

        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left}px`;
        ripple.style.top = `${e.clientY - rect.top}px`;

        card.appendChild(ripple);

        setTimeout(() => ripple.remove(), 800);
    });
});


/* =========================
   SCROLL CONTROL (ÚNICO)
========================= */
window.addEventListener("scroll", () => {
    const scroll = window.scrollY;
    const h = window.innerHeight;
    const total = document.documentElement.scrollHeight;

    // LOOP
    if (scroll + h >= total - 5) window.scrollTo(0, 5);
    if (scroll <= 0) window.scrollTo(0, total - h - 10);

    // RESET OPACIDADE
    heroTitle.style.opacity = 0;
    sobreText.style.opacity = 0;
    contatoText.style.opacity = 0;
    sobreText.classList.remove("visible");
    contatoText.classList.remove("visible");

    // HERO
    if (scroll < h*0.6) {
        heroOpacity = 1 - scroll/(h*0.6);
        heroTitle.style.opacity = heroOpacity;
        projects.classList.add("hidden");
    }
    // SOBRE
    else if(scroll < h*1.2){
        sobreText.style.opacity = (scroll - h*0.6)/(h*0.4);
        sobreText.classList.add("visible");
        projects.classList.add("hidden");
        heroOpacity = 0;
    }
    // CONTATO
    else if(scroll < h*1.8){
        contatoText.style.opacity = (scroll - h*1.2)/(h*0.4);
        contatoText.classList.add("visible");
        projects.classList.add("hidden");
        heroOpacity = 0;
    }
    // PROJETOS
    else if(scroll < h*2.2){
        projects.classList.remove("hidden");
        heroOpacity = 0;
    }
    else {
        projects.classList.add("hidden");
    }

    targetScrollFactor = scroll / h;
});

/* =========================
   ANIMAÇÃO PRINCIPAL
========================= */
function animate() {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    stars.forEach(s=>{s.update();s.draw();});
    drawMouseNetwork();
    drawWireframeText(heroOpacity);
    requestAnimationFrame(animate);
}
animate();

/* =========================
   CURSOR ULTRA FLUIDO
========================= */
const cursor = document.querySelector(".custom-cursor");
let mx = innerWidth/2, my = innerHeight/2;
let cx = mx, cy = my;

window.addEventListener("mousemove", e => { mx=e.clientX; my=e.clientY; });
function animateCursor() {
    cx += (mx-cx)*0.2;
    cy += (my-cy)*0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
    requestAnimationFrame(animateCursor);
}
animateCursor();
card.addEventListener("mousemove", e => {
    card.style.setProperty("--mx", `${e.clientX}px`);
    card.style.setProperty("--my", `${e.clientY}px`);
});

// Garante que o clique no verso da carta ainda leve ao link
document.querySelectorAll('.card-back').forEach(back => {
    back.addEventListener('click', (e) => {
        // O link pai (a) já cuidará do redirecionamento
    });
});