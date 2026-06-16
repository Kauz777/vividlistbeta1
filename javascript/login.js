// ==========================================
// 1. SISTEMA DE ALTERNÂNCIA DE TEMA (LIGHT/DARK)
// ==========================================
const themeToggleBtn = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme') || 'dark';

// Configura o tema inicial ao carregar a página
document.documentElement.setAttribute('data-theme', savedTheme);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        // Se a caixinha do Clerk estiver na tela, recarrega para atualizar o tema interno dela
        if (document.getElementById('clerk-login-interface')) {
            window.location.reload();
        }
    });
}

// ==========================================
// 2. TEXTO INTERATIVO (Efeito Magnético Reativo)
// ==========================================
const textEl = document.querySelector('.p-interativo');

if (textEl) {
    const originalText = textEl.innerText;
    textEl.innerHTML = '';

    originalText.split('').forEach(char => {
        const span = document.createElement('span');
        span.innerText = char === ' ' ? '\u00A0' : char; 
        textEl.appendChild(span);
    });

    const spans = textEl.querySelectorAll('span');

    textEl.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX;
        const mouseY = e.clientY;
        
        const activeAccentColor = getComputedStyle(document.documentElement).getPropertyValue('--text-accent').trim();

        spans.forEach(span => {
            const rect = span.getBoundingClientRect();
            const charX = rect.left + rect.width / 2;
            const charY = rect.top + rect.height / 2;

            const distX = mouseX - charX;
            const distY = mouseY - charY;
            const distance = Math.sqrt(distX * distX + distY * distY);

            if (distance < 70) { 
                const force = (70 - distance) / 70;
                const moveX = (distX / distance) * force * -30; 
                const moveY = (distY / distance) * force * -30; 

                span.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.3) rotate(${moveX * 0.6}deg)`;
                span.style.color = activeAccentColor;
                span.style.textShadow = `0 0 12px ${activeAccentColor}`;
            }
        });
    });

    textEl.addEventListener('mouseleave', () => {
        spans.forEach(span => {
            span.style.transform = 'translate(0px, 0px) scale(1) rotate(0deg)';
            span.style.color = '';
            span.style.textShadow = '';
        });
    });
}

// ==========================================
// 3. CONTROLE DO CARROSSEL DA SEÇÃO SOBRE
// ==========================================
const slides = document.querySelectorAll('.carousel-slide');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
let currentSlide = 0;

function showSlide(index) {
    if (slides.length === 0) return;
    slides[currentSlide].classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
}

if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));
}

// ==========================================
// 4. SISTEMA DE TRANSIÇÃO CINEASTA ENTRE SEÇÕES
// ==========================================
const sections = document.querySelectorAll('.section-page');
const menuLinks = document.querySelectorAll('.hotbar a');
let activeSectionIndex = 0;
let isTransitioning = false;

function changePage(targetIndex) {
    if (sections.length === 0 || targetIndex < 0 || targetIndex >= sections.length || isTransitioning) return;
    
    isTransitioning = true;
    sections[activeSectionIndex].classList.remove('active');
    activeSectionIndex = targetIndex;
    
    setTimeout(() => {
        sections[activeSectionIndex].classList.add('active');
        window.scrollTo({ top: 0 });
        isTransitioning = false;
    }, 150); 
}

if (menuLinks.length > 0 && sections.length > 0) {
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                e.preventDefault();
                const targetIndex = Array.from(sections).findIndex(s => `#${s.id}` === targetId);
                if (targetIndex !== -1) changePage(targetIndex);
            }
        });
    });

    window.addEventListener('wheel', (e) => {
        if (isTransitioning) return;
        if (e.deltaY > 50) {
            changePage(activeSectionIndex + 1); 
        } else if (e.deltaY < -50) {
            changePage(activeSectionIndex - 1); 
        }
    }, { passive: true });

    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
        if (isTransitioning) return;
        const touchEndY = e.changedTouches[0].clientY;
        const diffY = touchStartY - touchEndY;

        if (diffY > 80) {
            changePage(activeSectionIndex + 1); 
        } else if (diffY < -80) {
            changePage(activeSectionIndex - 1); 
        }
    }, { passive: true });
}

// ==========================================
// 5. INTEGRAÇÃO COM A API DO CLERK (AUTENTICAÇÃO)
// ==========================================
window.addEventListener('load', async () => {
    // Sincronizado exatamente com o ID presente no seu HTML
    const loginContainer = document.getElementById('clerk-login-interface');
    
    // Executa o Clerk APENAS se o container de login existir na página atual
    if (!loginContainer) return;

    if (!window.Clerk) {
        console.error("O SDK do Clerk não pôde ser carregado. Verifique sua Publishable Key no HTML.");
        return;
    }

    try {
        // Inicializa o ambiente do Clerk
        await window.Clerk.load();

        // Verifica se o usuário já possui uma sessão ativa de login
        if (window.Clerk.user) {
            // Redireciona direto para a página do seu checklist
            window.location.href = './checklist.html'; 
        } else {
            // Renderiza o componente nativo de login dentro da sua div customizada
            window.Clerk.mountSignIn(loginContainer, {
                afterSignInUrl: './checklist.html',
                afterSignUpUrl: './checklist.html',
                appearance: {
                    baseTheme: savedTheme === 'dark' ? 'dark' : 'light',
                    elements: {
                        // Força o Clerk a ficar transparente para usar o SEU Glassmorphism
                        card: "background: transparent; border: none; box-shadow: none;",
                        navbar: "background: transparent;",
                        footer: "background: transparent;",
                        formButtonPrimary: "background: linear-gradient(135deg, #1e88e5, #38b2ac); border-radius: 15px; text-transform: uppercase;",
                        formFieldInput: "background: var(--input-bg); color: var(--input-text); border-radius: 15px;"
                    }
                }
            });
        }
    } catch (err) {
        console.error("Erro ao inicializar o Clerk:", err);
    }
});