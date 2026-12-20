(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reduced motion (or missing animation libs): show everything immediately.
    var staticMode = reduceMotion || typeof gsap === 'undefined';
    if (staticMode) {
        document.documentElement.classList.remove('js');
    }

    // Anchor links: native smooth scroll (CSS scroll-behavior + scroll-padding
    // handles the offset under the fixed nav). No scroll hijacking.

    // =========================================
    // THEME (light / dark). Initial theme is set inline in <head> before paint.
    // =========================================
    var root = document.documentElement;
    var themeToggle = document.getElementById('theme-toggle');

    function storedTheme() {
        try { return localStorage.getItem('theme'); } catch (e) { return null; }
    }
    function applyTheme(theme, animate) {
        if (animate && !reduceMotion) {
            root.classList.add('theme-switching');
            window.setTimeout(function () { root.classList.remove('theme-switching'); }, 400);
        }
        root.setAttribute('data-theme', theme);
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }
    }
    applyTheme(root.getAttribute('data-theme') || 'light', false);

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next, true);
            try { localStorage.setItem('theme', next); } catch (e) {}
        });
    }
    // Follow the OS setting until the visitor picks a theme themselves
    if (window.matchMedia) {
        var mq = window.matchMedia('(prefers-color-scheme: dark)');
        var onSchemeChange = function (e) {
            if (!storedTheme()) applyTheme(e.matches ? 'dark' : 'light', true);
        };
        if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
        else if (mq.addListener) mq.addListener(onSchemeChange);
    }

    // =========================================
    // NAVIGATION
    // =========================================
    var nav = document.getElementById('nav');
    var navToggle = document.getElementById('nav-toggle');
    var mobileMenu = document.getElementById('mobile-menu');
    var navAnchors = document.querySelectorAll('.nav-links a, .mobile-menu-links a');

    if (navToggle && mobileMenu) {
        navToggle.addEventListener('click', function () {
            navToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });
        mobileMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                navToggle.classList.remove('active');
                mobileMenu.classList.remove('active');
            });
        });
    }

    // Active nav link highlighting on scroll
    var sections = document.querySelectorAll('section[id]');
    function updateActiveNav() {
        var scrollY = window.scrollY + 150;
        sections.forEach(function (section) {
            var top = section.offsetTop;
            var height = section.offsetHeight;
            var id = section.getAttribute('id');
            if (scrollY >= top && scrollY < top + height) {
                navAnchors.forEach(function (a) {
                    a.classList.remove('active');
                    if (a.getAttribute('href') === '#' + id) {
                        a.classList.add('active');
                    }
                });
            }
        });
    }
    function updateNavState() {
        nav.classList.toggle('scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', function () {
        updateActiveNav();
        updateNavState();
    }, { passive: true });
    updateNavState();

    // =========================================
    // PAGE ANIMATIONS (start immediately: no preloader)
    // =========================================
    function startPageAnimations() {
        nav.classList.add('visible');
        if (staticMode) return;

        // Hero animations
        var heroTl = gsap.timeline();
        heroTl
            .to('.hero-label', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            .to('.hero-title .line-inner', {
                y: 0,
                duration: 1.2,
                ease: 'power3.out',
                stagger: 0.1
            }, '-=0.5')
            .to('.hero-tagline .reveal-text', {
                opacity: 1, y: 0,
                duration: 0.8,
                ease: 'power3.out',
                stagger: 0.08
            }, '-=0.7')
            .to('.hero-scroll .reveal-text', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
            .fromTo('.scroll-line', { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: 'power2.out' }, '-=0.3');

        // Initialize scroll animations
        initScrollAnimations();
    }

    // =========================================
    // SCROLL-TRIGGERED ANIMATIONS
    // =========================================
    function initScrollAnimations() {
        gsap.registerPlugin(ScrollTrigger);

        // Section labels
        document.querySelectorAll('.section-label').forEach(function (el) {
            gsap.to(el, {
                scrollTrigger: { trigger: el, start: 'top 88%' },
                opacity: 1, y: 0,
                duration: 0.7,
                ease: 'power3.out'
            });
        });

        // About heading lines
        gsap.to('.about-heading .line-inner', {
            scrollTrigger: { trigger: '.about-heading', start: 'top 80%' },
            y: 0,
            duration: 1,
            ease: 'power3.out',
            stagger: 0.08
        });

        // About description
        gsap.to('.about-description .reveal-text', {
            scrollTrigger: { trigger: '.about-description', start: 'top 85%' },
            opacity: 1, y: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.12
        });

        // About image reveal: animate the decorative curtain away (the <img>
        // itself always stays fully visible for crawlers / image search).
        var aboutImage = document.querySelector('.about-image');
        if (aboutImage) {
            var curtain = aboutImage.querySelector('.image-curtain');
            var imgTl = gsap.timeline({
                scrollTrigger: { trigger: aboutImage, start: 'top 80%' }
            });
            imgTl
                .to(curtain, {
                    scaleY: 0,
                    duration: 1.2,
                    ease: 'power3.inOut'
                })
                .fromTo(aboutImage.querySelector('img'), { scale: 1.2 }, {
                    scale: 1,
                    duration: 1.4,
                    ease: 'power3.out'
                }, '-=1.1');
        }

        // About stats
        gsap.to('.stat-item', {
            scrollTrigger: { trigger: '.about-stats', start: 'top 85%' },
            opacity: 1, y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out'
        });

        // Experience lines
        document.querySelectorAll('.exp-line').forEach(function (line) {
            gsap.to(line, {
                scrollTrigger: { trigger: line, start: 'top 90%' },
                width: '100%',
                duration: 1,
                ease: 'power2.inOut'
            });
        });

        // Experience reveal texts
        document.querySelectorAll('.exp-item .reveal-text').forEach(function (el) {
            gsap.to(el, {
                scrollTrigger: { trigger: el, start: 'top 88%' },
                opacity: 1, y: 0,
                duration: 0.7,
                ease: 'power3.out'
            });
        });

        // Project lines
        document.querySelectorAll('.project-line').forEach(function (line) {
            gsap.to(line, {
                scrollTrigger: { trigger: line, start: 'top 92%' },
                width: '100%',
                duration: 0.8,
                ease: 'power2.inOut'
            });
        });

        // Project rows
        document.querySelectorAll('.project-row-inner').forEach(function (row) {
            gsap.from(row, {
                scrollTrigger: { trigger: row, start: 'top 88%' },
                opacity: 0, y: 30,
                duration: 0.8,
                ease: 'power3.out'
            });
        });

        // Case study + lab cards
        document.querySelectorAll('[data-reveal]').forEach(function (card) {
            gsap.from(card, {
                scrollTrigger: { trigger: card, start: 'top 90%' },
                opacity: 0, y: 40,
                duration: 0.9,
                ease: 'power3.out'
            });
        });

        // Lab heading lines
        gsap.to('.lab-heading .line-inner', {
            scrollTrigger: { trigger: '.lab-heading', start: 'top 85%' },
            y: 0,
            duration: 1.1,
            ease: 'power3.out',
            stagger: 0.1
        });

        // Contact heading
        gsap.to('.contact-heading .line-inner', {
            scrollTrigger: { trigger: '.contact-heading', start: 'top 80%' },
            y: 0,
            duration: 1.2,
            ease: 'power3.out',
            stagger: 0.1
        });

        // Contact sub + CTA
        gsap.to('.contact-sub', {
            scrollTrigger: { trigger: '.contact-sub', start: 'top 88%' },
            opacity: 1, y: 0,
            duration: 0.8,
            ease: 'power3.out'
        });

        gsap.from('.magnetic-btn', {
            scrollTrigger: { trigger: '.magnetic-btn', start: 'top 90%' },
            opacity: 0, y: 24,
            duration: 0.7,
            ease: 'power3.out'
        });

        gsap.from('.social-link', {
            scrollTrigger: { trigger: '.contact-socials', start: 'top 90%' },
            opacity: 0, y: 16,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out'
        });
    }

    // =========================================
    // MAGNETIC BUTTON
    // =========================================
    document.querySelectorAll('.magnetic-btn').forEach(function (btn) {
        if (staticMode) return;
        btn.addEventListener('mousemove', function (e) {
            var rect = btn.getBoundingClientRect();
            var x = e.clientX - rect.left - rect.width / 2;
            var y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.4,
                ease: 'power2.out'
            });
        });
        btn.addEventListener('mouseleave', function () {
            gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
        });
    });

    // =========================================
    // BACK TO TOP (logo click)
    // =========================================
    document.querySelector('.nav-logo').addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    startPageAnimations();

})();
