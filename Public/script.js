// Patinetwork - JavaScript

// Tailwind CSS Configuration
tailwind.config = {
    theme: {
        extend: {
            colors: {
                'neon-blue': '#00B4D8',
                'electric-blue': '#00D9FF',
                'neon-green': '#00FF94',
                'deep-navy': '#0A1628',
                'dark-slate': '#1A1F2E',
            },
            fontFamily: {
                'inter': ['Inter', 'sans-serif'],
            }
        }
    }
}

// Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Global bottom live stats ticker (auto-inject if missing)
    (function ensureTicker() {
        if (document.querySelector('.ticker-section')) return;

        const section = document.createElement('section');
        section.className = 'ticker-section py-4 overflow-hidden';

        const wrapper = document.createElement('div');
        wrapper.className = 'ticker-wrapper';

        const content = document.createElement('div');
        content.className = 'ticker-content';

        const items = [
            { labelClass: 'text-neon-blue', label: '⚡ Aktif Kap:', value: '%65' },
            { labelClass: 'text-neon-green', label: '🐾 Doyurulan Can:', value: '1.542' },
            { labelClass: 'text-electric-blue', label: '📍 Aktif Nokta:', value: '250+' },
            { labelClass: 'text-neon-blue', label: '👥 Gönüllü:', value: '850+' }
        ];

        function appendSet() {
            items.forEach(({ labelClass, label, value }) => {
                const item = document.createElement('div');
                item.className = 'ticker-item';

                const spanLabel = document.createElement('span');
                spanLabel.className = labelClass + ' font-bold';
                spanLabel.textContent = label;

                const spanValue = document.createElement('span');
                spanValue.className = 'text-white';
                spanValue.textContent = value;

                item.appendChild(spanLabel);
                item.appendChild(spanValue);
                content.appendChild(item);
            });
        }

        // Duplicate content for seamless loop
        appendSet();
        appendSet();

        wrapper.appendChild(content);
        section.appendChild(wrapper);
        document.body.appendChild(section);
    })();
    
    // Home Button - Scroll to Top
    const homeLinks = document.querySelectorAll('#home-link-desktop, #home-link-mobile');
    homeLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    });
    
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
            
            // Animate icon
            const icon = mobileMenuBtn.querySelector('svg path');
            if (mobileMenu.classList.contains('hidden')) {
                icon.setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
            } else {
                icon.setAttribute('d', 'M6 18L18 6M6 6l12 12');
            }
        });
        
        // Close mobile menu when clicking a link
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', function() {
                mobileMenu.classList.add('hidden');
                mobileMenuBtn.querySelector('svg path').setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
            });
        });
    }
    
    // Smooth scroll for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Header background on scroll + dynamic offset to avoid overlap
    const header = document.querySelector('header');
    let lastScroll = 0;

    function updateHeaderOffset() {
        if (!header) return;
        const h = header.offsetHeight;
        document.documentElement.style.setProperty('--header-h', h + 'px');
        document.body.classList.add('has-fixed-header');
    }
    // Initial set
    updateHeaderOffset();
    // Update on resize (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(updateHeaderOffset, 100);
    });
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.classList.add('shadow-lg');
        } else {
            header.classList.remove('shadow-lg');
        }
        
        lastScroll = currentScroll;
    });
    
    // Newsletter Form (robust: targets specific input/button and waits for backend result)
    const newsletterInput = document.getElementById('emailInput');
    const newsletterBtn = newsletterInput ? newsletterInput.parentElement?.querySelector('button') : null;

    if (newsletterInput && newsletterBtn) {
        // Prevent double handling from inline onclick
        newsletterBtn.removeAttribute('onclick');

        newsletterBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            const email = newsletterInput.value.trim();

            if (!email || !validateEmail(email)) {
                newsletterInput.classList.add('border-red-500');
                setTimeout(() => newsletterInput.classList.remove('border-red-500'), 1800);
                return;
            }

            // Loading animation
            const originalText = newsletterBtn.textContent;
            newsletterBtn.textContent = 'Gönderiliyor…';
            newsletterBtn.classList.add('btn-loading');
            newsletterBtn.disabled = true;

            try {
                const response = await fetch('/abone-ol', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                const result = await response.json().catch(() => ({ mesaj: 'İşlem tamamlandı.' }));

                if (response.ok) {
                    // Success state
                    newsletterBtn.textContent = '✓ Abone Olundu!';
                    newsletterBtn.classList.add('bg-neon-green');
                    newsletterBtn.classList.remove('bg-neon-blue');
                    newsletterBtn.classList.add('btn-success-pulse');
                    alert(result.mesaj || 'Abonelik başarılı.');
                    newsletterInput.value = '';

                    // Reset after 3 seconds
                    setTimeout(() => {
                        newsletterBtn.textContent = 'Abone Ol';
                        newsletterBtn.classList.remove('bg-neon-green');
                        newsletterBtn.classList.add('bg-neon-blue');
                        newsletterBtn.classList.remove('btn-success-pulse');
                    }, 3000);
                } else {
                    // Error state
                    alert(result.mesaj || 'Abonelik başarısız. Lütfen tekrar deneyin.');
                }
            } catch (err) {
                alert('Sunucuya bağlanılamadı. Daha sonra tekrar deneyin.');
            }
            // Clear loading state
            newsletterBtn.classList.remove('btn-loading');
            newsletterBtn.disabled = false;
            // If not success, restore original text
            if (newsletterBtn.textContent === 'Gönderiliyor…') {
                newsletterBtn.textContent = originalText || 'Abone Ol';
            }
        });
    }
    
    // Email validation
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe service cards
    const cards = document.querySelectorAll('.grid > div');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
});

// FAQ Accordion Toggle Function
function toggleFAQ(button) {
    const content = button.nextElementSibling;
    const icon = button.querySelector('.faq-icon');
    const isOpen = !content.classList.contains('hidden');
    
    // Close all other FAQs
    document.querySelectorAll('.faq-content').forEach(faqContent => {
        faqContent.classList.add('hidden');
    });
    
    document.querySelectorAll('.faq-icon').forEach(faqIcon => {
        faqIcon.style.transform = 'rotate(0deg)';
    });
    
    // Toggle current FAQ
    if (!isOpen) {
        content.classList.remove('hidden');
        icon.style.transform = 'rotate(180deg)';
    }
}
// HTML'deki butonuna veya formuna bu fonksiyonu bağlamalısın
// Örnek: <button onclick="formuGonder()">Kaydet</button>

async function formuGonder(event) {
    if(event) event.preventDefault(); // Sayfanın yenilenmesini engeller

    // HTML'deki input ID'lerinin doğru olduğundan emin ol
    // Senin HTML'inde id="ad" ise burayı document.getElementById('ad').value yapmalısın.
    const isimDegeri = document.getElementById('isim').value; 
    const emailDegeri = document.getElementById('email').value;

    try {
        const response = await fetch('/kayit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                isim: isimDegeri, 
                email: emailDegeri 
            })
        });

        const sonuc = await response.json();
        
        // Kullanıcıya mesaj göster (alert veya sayfada bir yazı)
        alert(sonuc.mesaj);

    } catch (error) {
        console.error('Hata:', error);
        alert("Bir hata oluştu!");
    }
}

// Login Modal Functions
document.addEventListener('DOMContentLoaded', function() {
    const volunteerBtn = document.getElementById('volunteer-btn');
    const loginModal = document.getElementById('login-modal');
    const closeLoginBtn = document.getElementById('close-login');
    const loginOverlay = document.querySelector('.login-overlay');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const forgotForm = document.getElementById('forgot-form');
    
    const loginContent = document.getElementById('login-content');
    const signupContent = document.getElementById('signup-content');
    const forgotContent = document.getElementById('forgot-content');
    const downloadContent = document.getElementById('download-content');
    const showSignupLink = document.getElementById('show-signup');
    const showLoginLink = document.getElementById('show-login');
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    const backToLoginLink = document.getElementById('back-to-login');

    // Modal Aç
    if (volunteerBtn) {
        volunteerBtn.addEventListener('click', function() {
            if (!loginModal) return;
            loginModal.classList.add('active');
            // İndirme içeriğini göster
            if (downloadContent) downloadContent.style.display = 'block';
            if (loginContent) loginContent.style.display = 'none';
            if (signupContent) signupContent.style.display = 'none';
            if (forgotContent) forgotContent.style.display = 'none';
        });
    }

    // Volunteer -> Download modal
    const downloadModal = document.getElementById('download-modal');
    const downloadOverlay = document.getElementById('download-overlay');
    const downloadClose = document.getElementById('download-close');

    const openDownload = () => downloadModal && downloadModal.classList.add('active');
    const closeDownload = () => downloadModal && downloadModal.classList.remove('active');

    if (volunteerBtn && downloadModal) {
        volunteerBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openDownload();
        });
    }

    [downloadOverlay, downloadClose].forEach(el => {
        if (el) el.addEventListener('click', closeDownload);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDownload();
    });

    // Modal Kapat - Kapat butonu
    if (closeLoginBtn) {
        closeLoginBtn.addEventListener('click', function() {
            loginModal.classList.remove('active');
        });
    }

    // Modal Kapat - Overlay'e tıkla
    if (loginOverlay) {
        loginOverlay.addEventListener('click', function() {
            loginModal.classList.remove('active');
        });
    }

    // Kayıt ol'a geç
    if (showSignupLink) {
        showSignupLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginContent.style.display = 'none';
            signupContent.style.display = 'block';
            forgotContent.style.display = 'none';
        });
    }

    // Giriş yap'a geç
    if (showLoginLink) {
        showLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            signupContent.style.display = 'none';
            loginContent.style.display = 'block';
            forgotContent.style.display = 'none';
        });
    }

    // Şifremi Unuttum'a geç
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginContent.style.display = 'none';
            signupContent.style.display = 'none';
            forgotContent.style.display = 'block';
        });
    }

    // Girişe Geri Dön
    if (backToLoginLink) {
        backToLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            forgotContent.style.display = 'none';
            loginContent.style.display = 'block';
            signupContent.style.display = 'none';
        });
    }

    // Login Form Gönder
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            // Burada giriş işlemi yapılabilir
            console.log('Giriş yapılıyor:', { email, password });
            alert('Giriş başarılı! ' + email);
            
            // Modal'ı kapat
            loginModal.classList.remove('active');
            loginForm.reset();
        });
    }

    // Signup Form Gönder
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const contact = document.getElementById('signup-contact').value;
            const password = document.getElementById('signup-password').value;
            const fullname = document.getElementById('signup-fullname').value;
            const username = document.getElementById('signup-username').value;

            // Burada kayıt işlemi yapılabilir
            console.log('Kayıt oluşturuluyor:', { contact, password, fullname, username });
            alert('Kayıt başarılı! Hoş geldiniz ' + fullname);
            
            // Modal'ı kapat
            loginModal.classList.remove('active');
            signupForm.reset();
        });
    }

    // Forgot Password Form Gönder
    if (forgotForm) {
        forgotForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const contact = document.getElementById('forgot-contact').value;

            // Burada şifre sıfırlama bağlantısı gönderme işlemi yapılabilir
            console.log('Şifre sıfırlama bağlantısı gönderiliyor:', { contact });
            alert('Şifre sıfırlama bağlantısı gönderildi: ' + contact);
            
            // Modal'ı kapat
            loginModal.classList.remove('active');
            forgotForm.reset();
        });
    }

    // Cookie Consent Banner
    const cookieBanner = document.getElementById('cookie-banner');
    const cookieAcceptBtn = document.getElementById('cookie-accept');
    const cookieRejectBtn = document.getElementById('cookie-reject');

    // Çerez tercihini kontrol et
    const cookieConsent = localStorage.getItem('cookieConsent');
    
    // Eğer daha önce seçim yapılmamışsa banner'ı göster
    if (!cookieConsent) {
        setTimeout(() => {
            cookieBanner.classList.add('show');
        }, 1000); // 1 saniye sonra göster
    }

    // Kabul et butonu
    if (cookieAcceptBtn) {
        cookieAcceptBtn.addEventListener('click', function() {
            localStorage.setItem('cookieConsent', 'accepted');
            cookieBanner.classList.remove('show');
            console.log('Çerezler kabul edildi');
        });
    }

    // Reddet butonu
    if (cookieRejectBtn) {
        cookieRejectBtn.addEventListener('click', function() {
            localStorage.setItem('cookieConsent', 'rejected');
            cookieBanner.classList.remove('show');
            console.log('Çerezler reddedildi');
        });
    }
});

// Auto-scroll for mobile testimonials slider
document.addEventListener('DOMContentLoaded', function() {
    const slider = document.getElementById('testimonial-slider');
    if (!slider) return;

    // Only auto-scroll on small screens
    const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
    let intervalId = null;

    function startAutoScroll() {
        stopAutoScroll();
        if (!isMobile()) return;
        intervalId = setInterval(() => {
            slider.scrollLeft += 0.5; // slow, smooth scroll
            const maxScroll = slider.scrollWidth - slider.clientWidth;
            if (slider.scrollLeft >= maxScroll - 2) {
                slider.scrollLeft = 0; // loop
            }
        }, 16); // ~60fps
    }

    function stopAutoScroll() {
        if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
        }
    }

    // Start/stop based on interactions
    startAutoScroll();
    slider.addEventListener('mouseenter', stopAutoScroll);
    slider.addEventListener('mouseleave', startAutoScroll);
    slider.addEventListener('touchstart', stopAutoScroll, { passive: true });
    slider.addEventListener('touchend', startAutoScroll, { passive: true });
    window.addEventListener('resize', () => {
        if (isMobile()) startAutoScroll(); else stopAutoScroll();
    });
});