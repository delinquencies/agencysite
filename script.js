(function () {
    'use strict';

    var SECTION_LABELS = {
        hero: 'HERO',
        tickets: 'TICKETS',
        zig: 'ZIG',
        grid: 'GRID',
        gallery: 'GALLERY',
        about: 'ABOUT',
        contact: 'CONTACT'
    };

    var statusEl = document.getElementById('status');
    var sections = document.querySelectorAll('section[id]');
    var heroTitle = document.querySelector('.hero-title');
    var ghostZig = document.querySelector('[data-ghost="zig"]');
    var ghostAbout = document.querySelector('[data-ghost="about"]');
    var ticketScroll = document.getElementById('ticket-scroll');
    var ticketCards = ticketScroll ? ticketScroll.querySelectorAll('.ticket-card') : [];

    function padIndex(n) {
        return String(n).padStart(3, '0');
    }

    function formatStatus(index, id) {
        var label = SECTION_LABELS[id] || id.replace(/-/g, ' ').toUpperCase();
        return padIndex(index) + ' /// ' + label;
    }

    function updateStatus() {
        if (!statusEl || !sections.length) return;

        var mid = window.scrollY + window.innerHeight * 0.45;
        var activeIndex = 1;
        var activeId = sections[0].id;

        sections.forEach(function (sec, i) {
            if (mid >= sec.offsetTop) {
                activeIndex = i + 1;
                activeId = sec.id;
            }
        });

        statusEl.textContent = formatStatus(activeIndex, activeId);
    }

    function updateGhosts(scrolled) {
        if (ghostZig) {
            ghostZig.style.transform = 'translate3d(' + scrolled * 0.06 + 'px, 0, 0)';
        }
        if (ghostAbout) {
            ghostAbout.style.transform = 'translate3d(-' + scrolled * 0.04 + 'px, 0, 0)';
        }
    }

    function updateHeroParallax(scrolled) {
        if (!heroTitle) return;
        heroTitle.style.transform = 'translate3d(0, ' + scrolled * 0.12 + 'px, 0)';
    }

    var scrollTicking = false;
    function onScrollFrame() {
        scrollTicking = false;
        var y = window.scrollY;
        updateStatus();
        updateGhosts(y);
        updateHeroParallax(y);
    }

    window.addEventListener(
        'scroll',
        function () {
            if (!scrollTicking) {
                scrollTicking = true;
                window.requestAnimationFrame(onScrollFrame);
            }
        },
        { passive: true }
    );

    window.addEventListener('resize', function () {
        updateStatus();
        if (ticketScroll) {
            ticketScroll.dispatchEvent(new Event('scroll'));
        }
    });

    // Reveal: no artificial delay — instant when intersecting
    var revealObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    document.querySelectorAll('.reveal').forEach(function (el) {
        revealObserver.observe(el);
    });

    // Ticket strip: scale toward center — throttled to rAF, only while scrolling horizontally
    var ticketPending = false;

    function updateTicketFocus() {
        ticketPending = false;
        if (!ticketScroll || !ticketCards.length) return;

        var center = ticketScroll.scrollLeft + ticketScroll.offsetWidth / 2;

        ticketCards.forEach(function (card) {
            var cardCenter = card.offsetLeft + card.offsetWidth / 2;
            var dist = Math.abs(center - cardCenter);
            var scale = Math.max(0.92, 1 - dist / 900);
            var opacity = Math.max(0.72, 1 - dist / 700);
            card.style.transform = 'scale(' + scale + ')';
            card.style.opacity = String(opacity);
        });
    }

    function scheduleTicketFocus() {
        if (ticketPending) return;
        ticketPending = true;
        window.requestAnimationFrame(updateTicketFocus);
    }

    if (ticketScroll) {
        ticketScroll.addEventListener(
            'scroll',
            function () {
                scheduleTicketFocus();
            },
            { passive: true }
        );
        updateTicketFocus();
    }

    // Initial paint
    updateStatus();
    onScrollFrame();
})();
