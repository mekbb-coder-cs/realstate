const componentFiles = [
    'navigation',
    'hero',
    'why-choose',
    'about',
    'projects',
    'construction',
    'testimonials',
    'app',
    'latest-news',
    'contact',
    'newsletter',
    'footer',
    'video-modal',
    'toast',
    'back-to-top'
];

async function loadComponents() {
    const mount = document.getElementById('pageMount');
    const fragments = await Promise.all(
        componentFiles.map(async name => {
            const response = await fetch(`components/${name}.html`);
            if (!response.ok) throw new Error(`Could not load ${name}.html`);
            return response.text();
        })
    );

    mount.innerHTML = fragments.join('\n');
    initializePage();
}

function initializePage() {
// Initialize Lucide icons
        lucide.createIcons();

        // ===== NAVBAR SCROLL =====
        const navbar = document.getElementById('navbar');
        let lastScroll = 0;
        
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            if (currentScroll > 80) {
                navbar.classList.add('bg-dark-900/95', 'backdrop-blur-xl', 'border-b', 'border-dark-700');
                navbar.querySelector('.py-5')?.classList.replace('py-5', 'py-3');
            } else {
                navbar.classList.remove('bg-dark-900/95', 'backdrop-blur-xl', 'border-b', 'border-dark-700');
                navbar.querySelector('.py-3')?.classList.replace('py-3', 'py-5');
            }
            
            lastScroll = currentScroll;
        });

        // ===== MOBILE MENU =====
        const menuToggle = document.getElementById('menuToggle');
        const menuClose = document.getElementById('menuClose');
        const mobileMenu = document.getElementById('mobileMenu');
        
        menuToggle.addEventListener('click', () => mobileMenu.classList.add('open'));
        menuClose.addEventListener('click', () => mobileMenu.classList.remove('open'));
        
        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => mobileMenu.classList.remove('open'));
        });

        // ===== COUNTER ANIMATION =====
        const counters = document.querySelectorAll('.counter');
        let counterStarted = false;
        
        function animateCounters() {
            counters.forEach(counter => {
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;
                
                const timer = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    counter.textContent = Math.floor(current).toLocaleString() + (target === 98 ? '%' : '+');
                }, 16);
            });
        }
        
        // Start counters when hero is visible
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !counterStarted) {
                    counterStarted = true;
                    animateCounters();
                }
            });
        }, { threshold: 0.3 });
        
        heroObserver.observe(document.getElementById('home'));

        // ===== REVEAL ON SCROLL =====
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

        // ===== PROGRESS BARS =====
        const progressObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const fills = entry.target.querySelectorAll('.progress-fill');
                    fills.forEach(fill => {
                        const width = fill.getAttribute('data-width');
                        setTimeout(() => fill.style.width = width, 300);
                    });
                }
            });
        }, { threshold: 0.3 });
        
        document.querySelectorAll('.progress-fill').forEach(el => {
            progressObserver.observe(el.closest('.bg-dark-900') || el.parentElement);
        });

        // ===== PROJECT SEARCH & FILTER =====
        const searchInput = document.getElementById('searchInput');
        const typeFilter = document.getElementById('typeFilter');
        const locationFilter = document.getElementById('locationFilter');
        const statusFilter = document.getElementById('statusFilter');
        const projectGrid = document.getElementById('projectGrid');
        const noResults = document.getElementById('noResults');
        
        function filterProjects() {
            const searchTerm = searchInput.value.toLowerCase();
            const typeVal = typeFilter.value;
            const locationVal = locationFilter.value;
            const statusVal = statusFilter.value;
            
            const cards = projectGrid.querySelectorAll('.project-card');
            let visibleCount = 0;
            
            cards.forEach(card => {
                const name = card.getAttribute('data-name') || '';
                const type = card.getAttribute('data-type') || '';
                const location = card.getAttribute('data-location') || '';
                const status = card.getAttribute('data-status') || '';
                
                const matchSearch = !searchTerm || name.includes(searchTerm);
                const matchType = typeVal === 'all' || type === typeVal;
                const matchLocation = locationVal === 'all' || location === locationVal;
                const matchStatus = statusVal === 'all' || status === statusVal;
                
                if (matchSearch && matchType && matchLocation && matchStatus) {
                    card.style.display = '';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });
            
            noResults.classList.toggle('hidden', visibleCount > 0);
        }
        
        searchInput.addEventListener('input', filterProjects);
        typeFilter.addEventListener('change', filterProjects);
        locationFilter.addEventListener('change', filterProjects);
        statusFilter.addEventListener('change', filterProjects);

        // ===== TESTIMONIAL CAROUSEL =====
        const testimonialTrack = document.getElementById('testimonialTrack');
        const prevBtn = document.getElementById('prevTestimonial');
        const nextBtn = document.getElementById('nextTestimonial');
        const dots = document.querySelectorAll('.testimonial-dot');
        let currentSlide = 0;
        
        function getVisibleCards() {
            if (window.innerWidth >= 1024) return 3;
            if (window.innerWidth >= 768) return 2;
            return 1;
        }
        
        function getTotalSlides() {
            const totalCards = 4;
            const visible = getVisibleCards();
            return Math.max(0, totalCards - visible);
        }
        
        function updateCarousel() {
            const visible = getVisibleCards();
            const cardWidth = 100 / visible;
            testimonialTrack.style.transform = `translateX(-${currentSlide * cardWidth}%)`;
            
            dots.forEach((dot, i) => {
                dot.classList.toggle('bg-brand-600', i === currentSlide);
                dot.classList.toggle('bg-dark-600', i !== currentSlide);
            });
        }
        
        nextBtn.addEventListener('click', () => {
            if (currentSlide < getTotalSlides()) {
                currentSlide++;
                updateCarousel();
            }
        });
        
        prevBtn.addEventListener('click', () => {
            if (currentSlide > 0) {
                currentSlide--;
                updateCarousel();
            }
        });
        
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                currentSlide = parseInt(dot.getAttribute('data-index'));
                updateCarousel();
            });
        });
        
        window.addEventListener('resize', updateCarousel);

        // ===== VIDEO MODAL =====
        const videoModal = document.getElementById('videoModal');
        const playVideoBtn = document.getElementById('playVideoBtn');
        const closeVideoModal = document.getElementById('closeVideoModal');
        
        playVideoBtn.addEventListener('click', () => videoModal.classList.add('active'));
        closeVideoModal.addEventListener('click', () => videoModal.classList.remove('active'));
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) videoModal.classList.remove('active');
        });

        // ===== TOAST =====
        const toast = document.getElementById('toast');
        const toastClose = document.getElementById('toastClose');
        
        function showToast(title, message, type = 'success') {
            document.getElementById('toastTitle').textContent = title;
            document.getElementById('toastMessage').textContent = message;
            
            const icon = document.getElementById('toastIcon');
            if (type === 'success') {
                icon.className = 'w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0';
                icon.innerHTML = '<i data-lucide="check-circle" class="w-5 h-5 text-green-400"></i>';
            } else {
                icon.className = 'w-10 h-10 rounded-lg bg-brand-600/10 flex items-center justify-center flex-shrink-0';
                icon.innerHTML = '<i data-lucide="info" class="w-5 h-5 text-brand-500"></i>';
            }
            lucide.createIcons();
            
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 5000);
        }
        
        toastClose.addEventListener('click', () => toast.classList.remove('show'));

        // ===== CONTACT FORM =====
        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Message Sent!', 'We\'ll get back to you within 24 hours.', 'success');
            e.target.reset();
        });

        // ===== NEWSLETTER FORM =====
        document.getElementById('newsletterForm').addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Subscribed!', 'You\'ll receive our latest news and updates.', 'info');
            e.target.reset();
        });

        // ===== BACK TO TOP =====
        const backToTop = document.getElementById('backToTop');
        
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 600) {
                backToTop.classList.remove('opacity-0', 'pointer-events-none');
                backToTop.classList.add('opacity-100', 'pointer-events-auto');
            } else {
                backToTop.classList.add('opacity-0', 'pointer-events-none');
                backToTop.classList.remove('opacity-100', 'pointer-events-auto');
            }
        });
        
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // ===== SMOOTH SCROLL FOR NAV LINKS =====
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // ===== KEYBOARD ACCESSIBILITY =====
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                videoModal.classList.remove('active');
                mobileMenu.classList.remove('open');
            }
        });
}

loadComponents().catch(error => {
    console.error(error);
    document.getElementById('pageMount').innerHTML =
        '<p style="padding:2rem">Unable to load the page components.</p>';
});
