/* ============================================================
   YASSEN ABOELHASSAN — PORTFOLIO
   Interactions, mini-games, terminal, command palette.
   Everything below is vanilla JS. No build step, no framework.
   ============================================================ */

(() => {
    'use strict';

    const $ = (selector, context = document) => context.querySelector(selector);
    const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    /* ---------- Tiny storage helper ---------- */
    const store = {
        get(key, fallback) {
            try {
                const value = window.localStorage.getItem(key);
                return value === null ? fallback : value;
            } catch (error) {
                return fallback;
            }
        },
        set(key, value) {
            try {
                window.localStorage.setItem(key, String(value));
            } catch (error) {
                /* storage blocked — no big deal */
            }
        }
    };

    /* ---------- Toast ---------- */
    const toastEl = $('#toast');
    const toastText = $('#toastText');
    let toastTimer = null;

    function toast(message, icon = 'fa-check') {
        if (!toastEl) return;
        const iconEl = toastEl.querySelector('i');
        if (iconEl) iconEl.className = 'fas ' + icon;
        if (toastText) toastText.textContent = message;
        toastEl.classList.add('is-visible');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
    }

    function copyText(text, message) {
        const done = () => toast(message || 'Copied to clipboard.', 'fa-copy');
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
        } else {
            fallbackCopy(text, done);
        }
    }

    function fallbackCopy(text, done) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
            document.execCommand('copy');
            done();
        } catch (error) {
            toast('Could not copy — select it manually.', 'fa-triangle-exclamation');
        }
        area.remove();
    }

    /* ---------- Confetti (used by easter eggs) ---------- */
    function burstConfetti(count = 70) {
        if (reduceMotion) return;
        const field = $('#confettiField');
        if (!field) return;
        const colors = ['#ff5c35', '#c7f36b', '#8fc7ff', '#ffcf6b', '#f4eee2', '#b5a2ff'];

        for (let i = 0; i < count; i++) {
            const piece = document.createElement('span');
            piece.className = 'confetti';
            piece.style.left = Math.random() * 100 + '%';
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.width = 5 + Math.random() * 7 + 'px';
            piece.style.height = 8 + Math.random() * 10 + 'px';
            piece.style.animationDuration = 2.4 + Math.random() * 2 + 's';
            piece.style.animationDelay = Math.random() * 0.5 + 's';
            piece.style.setProperty('--dx', (Math.random() * 2 - 1) * 240 + 'px');
            piece.style.setProperty('--rot', (Math.random() * 1080 - 540) + 'deg');
            piece.style.opacity = String(0.65 + Math.random() * 0.35);
            field.appendChild(piece);
            window.setTimeout(() => piece.remove(), 5200);
        }
    }

    /* ============================================================
       THEME
       ============================================================ */
    const themeToggle = $('#themeToggle');
    const themeMeta = $('meta[name="theme-color"]');

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        store.set('ys-theme', theme);
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) icon.className = theme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
            themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
        }
        if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#f3eee1' : '#100f0d');
    }

    function currentTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    const savedTheme = store.get('ys-theme', null);
    const systemLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(savedTheme || (systemLight ? 'light' : 'dark'));

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            applyTheme(currentTheme() === 'light' ? 'dark' : 'light');
        });
    }

    /* ============================================================
       HEADER, SCROLL PROGRESS & ACTIVE NAV
       ============================================================ */
    const header = $('#header');
    const scrollBar = $('#scrollBar');
    let scrollTicking = false;

    function onScrollFrame() {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollBar) scrollBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
        if (header) header.classList.toggle('is-scrolled', y > 24);
        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            window.requestAnimationFrame(onScrollFrame);
        }
    }, { passive: true });
    onScrollFrame();

    const navLinks = $$('.nav-link');
    const trackedSections = $$('main section[id]');

    if ('IntersectionObserver' in window && trackedSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach((link) => {
                    link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
                });
            });
        }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

        trackedSections.forEach((section) => navObserver.observe(section));
    }

    /* ---------- Mobile menu ---------- */
    const menuBtn = $('#menuBtn');
    const mobileMenu = $('#mobileMenu');

    function closeMenu() {
        if (!menuBtn || !mobileMenu) return;
        menuBtn.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('menu-open');
    }

    function openMenu() {
        if (!menuBtn || !mobileMenu) return;
        menuBtn.classList.add('is-open');
        menuBtn.setAttribute('aria-expanded', 'true');
        mobileMenu.classList.add('is-open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.classList.add('menu-open');
    }

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.contains('is-open') ? closeMenu() : openMenu();
        });

        $$('a', mobileMenu).forEach((link) => link.addEventListener('click', closeMenu));
    }

    /* ---------- Smooth anchor scrolling ---------- */
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        const hash = link.getAttribute('href');
        if (!hash || hash === '#') return;
        const target = document.querySelector(hash);
        if (!target) return;

        event.preventDefault();
        closeMenu();
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', hash);
    });

    /* ============================================================
       TYPING ROLE
       ============================================================ */
    const typedRole = $('#typedRole');
    const roles = ['full-stack developer', '.NET + Node.js', 'front-end tinkerer', 'professional bug-fixer'];

    if (typedRole) {
        if (reduceMotion) {
            typedRole.textContent = roles[0];
        } else {
            let roleIndex = 0;
            let charIndex = 0;
            let deleting = false;

            const tickType = () => {
                const phrase = roles[roleIndex];
                if (deleting) {
                    typedRole.textContent = phrase.slice(0, Math.max(0, charIndex - 1));
                    charIndex--;
                } else {
                    typedRole.textContent = phrase.slice(0, charIndex + 1);
                    charIndex++;
                }

                let wait = deleting ? 38 : 76;

                if (!deleting && charIndex === phrase.length) {
                    deleting = true;
                    wait = 1900;
                } else if (deleting && charIndex === 0) {
                    deleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    wait = 380;
                }

                window.setTimeout(tickType, wait);
            };

            window.setTimeout(tickType, 700);
        }
    }

    /* ============================================================
       REVEAL ON SCROLL + COUNTERS
       ============================================================ */
    const revealItems = $$('[data-reveal]');

    revealItems.forEach((item) => {
        const parent = item.parentElement;
        if (!parent) return;
        const siblings = Array.from(parent.children).filter((child) => child.hasAttribute('data-reveal'));
        const index = siblings.indexOf(item);
        if (index > 0) item.style.setProperty('--delay', Math.min(index, 4) * 0.07 + 's');
    });

    if ('IntersectionObserver' in window && !reduceMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealItems.forEach((item) => revealObserver.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }

    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-count'), 10);
        if (!Number.isFinite(target)) return;
        if (reduceMotion) {
            el.textContent = String(target);
            return;
        }
        const duration = 1200;
        const start = performance.now();

        const frame = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = String(Math.round(target * eased));
            if (progress < 1) window.requestAnimationFrame(frame);
        };

        window.requestAnimationFrame(frame);
    }

    const counters = $$('[data-count]');
    if ('IntersectionObserver' in window && counters.length) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.5 });
        counters.forEach((counter) => counterObserver.observe(counter));
    } else {
        counters.forEach(animateCounter);
    }

    /* ============================================================
       CUSTOM CURSOR
       ============================================================ */
    if (finePointer && !reduceMotion) {
        const dot = $('.cursor-dot');
        const ring = $('.cursor-ring');
        if (dot && ring) {
            document.documentElement.classList.add('has-cursor');
            let mouseX = window.innerWidth / 2;
            let mouseY = window.innerHeight / 2;
            let ringX = mouseX;
            let ringY = mouseY;
            let visible = false;

            const move = (event) => {
                mouseX = event.clientX;
                mouseY = event.clientY;
                if (!visible) {
                    visible = true;
                    ringX = mouseX;
                    ringY = mouseY;
                }
                dot.style.transform = 'translate3d(' + mouseX + 'px,' + mouseY + 'px,0) translate(-50%,-50%)';
            };

            window.addEventListener('mousemove', move, { passive: true });

            const loop = () => {
                ringX += (mouseX - ringX) * 0.16;
                ringY += (mouseY - ringY) * 0.16;
                ring.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0) translate(-50%,-50%)';
                window.requestAnimationFrame(loop);
            };
            loop();

            document.addEventListener('mouseover', (event) => {
                if (event.target.closest('a, button, [data-cursor]')) {
                    ring.classList.add('is-hover');
                    dot.classList.add('is-hover');
                }
            });

            document.addEventListener('mouseout', (event) => {
                if (event.target.closest('a, button, [data-cursor]')) {
                    ring.classList.remove('is-hover');
                    dot.classList.remove('is-hover');
                }
            });
        }
    }

    /* ============================================================
       TILT + MAGNETIC BUTTONS
       ============================================================ */
    if (finePointer && !reduceMotion) {
        $$('[data-tilt]').forEach((card) => {
            card.addEventListener('mousemove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;
                const rotateX = (0.5 - y) * 7;
                const rotateY = (x - 0.5) * 7;
                card.style.transform = 'perspective(900px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg)';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });

        $$('[data-magnetic]').forEach((el) => {
            el.addEventListener('mousemove', (event) => {
                const rect = el.getBoundingClientRect();
                const x = event.clientX - rect.left - rect.width / 2;
                const y = event.clientY - rect.top - rect.height / 2;
                el.style.translate = (x * 0.12).toFixed(1) + 'px ' + (y * 0.18).toFixed(1) + 'px';
            });
            el.addEventListener('mouseleave', () => {
                el.style.translate = '';
            });
        });
    }

    /* ============================================================
       COPY EMAIL
       ============================================================ */
    $$('#copyEmail, #copyEmail2').forEach((button) => {
        button.addEventListener('click', () => {
            const email = button.getAttribute('data-email') || 'yassenshazly253@gmail.com';
            copyText(email, 'Email copied — talk soon.');
        });
    });

    /* ============================================================
       SKILLS TABS
       ============================================================ */
    const skillTabs = $$('.skill-tab');
    const skillPanels = $$('.skill-panel');

    function showSkillPanel(name, focusTab) {
        skillTabs.forEach((tab) => {
            const on = tab.getAttribute('data-panel') === name;
            tab.classList.toggle('is-active', on);
            tab.setAttribute('aria-selected', on ? 'true' : 'false');
            tab.tabIndex = on ? 0 : -1;
            if (on && focusTab) tab.focus();
        });

        skillPanels.forEach((panel) => {
            const on = panel.id === 'panel-' + name;
            panel.hidden = !on;
            panel.classList.toggle('is-active', on);
            if (on) {
                const fills = $$('.skill-fill', panel);
                fills.forEach((fill) => { fill.style.width = '0'; });
                window.requestAnimationFrame(() => {
                    window.requestAnimationFrame(() => {
                        fills.forEach((fill) => { fill.style.width = ''; });
                    });
                });
            }
        });
    }

    skillTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => showSkillPanel(tab.getAttribute('data-panel')));
        tab.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
            event.preventDefault();
            const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
            const next = (index + direction + skillTabs.length) % skillTabs.length;
            showSkillPanel(skillTabs[next].getAttribute('data-panel'), true);
        });
    });

    if (skillTabs.length) {
        const initial = $('.skill-tab.is-active');
        if (initial) window.setTimeout(() => showSkillPanel(initial.getAttribute('data-panel')), 250);
    }

    /* ============================================================
       PROJECT FILTER
       ============================================================ */
    const filterButtons = $$('.filter-btn');
    const projectCards = $$('.project-card');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');
            filterButtons.forEach((btn) => {
                const on = btn === button;
                btn.classList.toggle('is-active', on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            });

            projectCards.forEach((card) => {
                const matches = filter === 'all' || card.getAttribute('data-cat') === filter;
                card.classList.toggle('is-filtered', !matches);

                if (matches && !reduceMotion) {
                    card.animate(
                        [
                            { opacity: 0, transform: 'translateY(14px)' },
                            { opacity: 1, transform: 'translateY(0)' }
                        ],
                        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                    );
                }
            });
        });
    });

    /* ============================================================
       PROJECT DETAILS MODAL
       ============================================================ */
    const projects = {
        patient: {
            cat: 'Full stack · MEAN',
            title: 'Patient Portal',
            desc: 'A patient management system built as a full MEAN application — Angular on the front, Express and MongoDB behind it. It started as a way to learn Angular properly and turned into a lesson in auth, guards and keeping an API honest.',
            points: [
                'JWT authentication with role-based route guards on the Angular side.',
                'A patient dashboard with profile, appointment and record views.',
                'REST API with controllers, models, validation and consistent error responses.',
                'Next steps: add real test coverage, split the modules, and document the API.'
            ],
            tags: ['Angular', 'Node.js', 'Express', 'MongoDB', 'JWT', 'TypeScript'],
            links: [
                { label: 'GitHub profile', href: 'https://github.com/yassen2005', icon: 'fab fa-github' },
                { label: 'Ask me about it', href: '#contact', icon: 'fas fa-envelope' }
            ]
        },
        wewa: {
            cat: 'Frontend · UI',
            title: 'Wewa Login Page',
            desc: 'A responsive login and registration screen built with plain HTML, CSS and JavaScript. The goal was simple: make a form that feels good to use, without reaching for a framework.',
            points: [
                'Responsive two-panel layout that collapses cleanly on mobile.',
                'Client-side validation with friendly inline feedback.',
                'Animated state transitions without a single dependency.',
                'It taught me more about CSS than any tutorial — mostly by breaking it.'
            ],
            tags: ['HTML5', 'CSS3', 'JavaScript'],
            links: [
                { label: 'Live demo', href: 'https://yassen2005.github.io/wewa_project-login-page-/', icon: 'fas fa-arrow-up-right-from-square' },
                { label: 'Source code', href: 'https://github.com/yassen2005/wewa_project-login-page-', icon: 'fab fa-github' }
            ]
        },
        vacuum: {
            cat: 'Desktop · Simulation',
            title: 'Vacuum Cleaner Simulation',
            desc: 'A Python simulation of a robot vacuum navigating a room, cleaning dirt and managing its battery. The fun part was making the robot look like it had a plan — even when it was mostly following simple rules.',
            points: [
                'Grid-based room with dirt, obstacles and charging points.',
                'Movement and cleaning logic that reacts to the environment.',
                'Battery simulation that forces the robot to make decisions.',
                'A visual interface so you can watch it succeed (or get stuck).'
            ],
            tags: ['Python', 'Algorithms', 'Simulation', 'GUI'],
            links: [
                { label: 'Source code', href: 'https://github.com/yassen2005/vacuum-cleaner', icon: 'fab fa-github' }
            ]
        },
        ttt: {
            cat: 'Desktop · AI',
            title: 'Tic Tac Toe AI',
            desc: 'A Tic Tac Toe game with an AI opponent and multiple difficulty levels. I built it in Python and C++ to compare how the same logic feels in two very different languages.',
            points: [
                'Minimax decision-making for the harder difficulty.',
                'Easy and medium modes that make mistakes on purpose.',
                'A playable web version lives in the Playground on this page.',
                'The first project where I understood why recursion is actually useful.'
            ],
            tags: ['Python', 'C++', 'Minimax', 'Game logic'],
            links: [
                { label: 'Source code', href: 'https://github.com/yassen2005/tic-tac-toe', icon: 'fab fa-github' },
                { label: 'Play the web version', href: '#playground', icon: 'fas fa-gamepad' }
            ]
        },
        task: {
            cat: 'Full stack · Concept',
            title: 'Task Management Dashboard',
            desc: 'A real-time collaborative task board with drag-and-drop columns and team analytics. Right now it is a design and architecture exercise — the next thing I want to build properly.',
            points: [
                'Planned stack: ASP.NET Core, SignalR, React and PostgreSQL.',
                'Real-time updates when a teammate moves a card.',
                'A small analytics view for throughput and overdue work.',
                'I am sketching the API contract before writing code — a new habit.'
            ],
            tags: ['ASP.NET', 'SignalR', 'React', 'PostgreSQL'],
            links: [
                { label: 'Talk about it', href: '#contact', icon: 'fas fa-envelope' }
            ]
        },
        chat: {
            cat: 'Full stack · Concept',
            title: 'Chat Application',
            desc: 'A real-time messaging platform with authentication, private channels and file sharing. A socket-heavy playground I keep sketching between other projects.',
            points: [
                'Planned stack: Node.js, Socket.io, MongoDB and a React client.',
                'Private channels, presence indicators and message history.',
                'File sharing with size limits and sensible validation.',
                'On the list as soon as the patient portal is finished.'
            ],
            tags: ['Node.js', 'Socket.io', 'MongoDB', 'React'],
            links: [
                { label: 'Talk about it', href: '#contact', icon: 'fas fa-envelope' }
            ]
        }
    };

    const projectModal = $('#projectModal');
    const modalTitle = $('#modalTitle');
    const modalCat = $('#modalCat');
    const modalDesc = $('#modalDesc');
    const modalPoints = $('#modalPoints');
    const modalTags = $('#modalTags');
    const modalLinks = $('#modalLinks');
    let lastFocused = null;

    function openProject(key) {
        const data = projects[key];
        if (!data || !projectModal) return;

        lastFocused = document.activeElement;
        modalCat.textContent = data.cat;
        modalTitle.textContent = data.title;
        modalDesc.textContent = data.desc;
        modalPoints.innerHTML = data.points.map((point) => '<li>' + point + '</li>').join('');
        modalTags.innerHTML = data.tags.map((tag) => '<span class="tag">' + tag + '</span>').join('');
        modalLinks.innerHTML = data.links.map((link) =>
            '<a href="' + link.href + '"' + (link.href.startsWith('http') ? ' target="_blank" rel="noopener"' : '') + '>' +
            '<i class="' + link.icon + '" aria-hidden="true"></i>' + link.label + '</a>'
        ).join('');

        projectModal.classList.add('is-open');
        projectModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');

        const closeBtn = $('.modal-close', projectModal);
        if (closeBtn) closeBtn.focus();
    }

    function closeProject() {
        if (!projectModal) return;
        projectModal.classList.remove('is-open');
        projectModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    $$('[data-project]').forEach((button) => {
        button.addEventListener('click', () => openProject(button.getAttribute('data-project')));
    });

    if (projectModal) {
        $$('[data-close-modal]', projectModal).forEach((el) => el.addEventListener('click', closeProject));

        if (modalLinks) {
            modalLinks.addEventListener('click', (event) => {
                if (event.target.closest('a[href^="#"]')) closeProject();
            });
        }
    }

    /* ============================================================
       PLAYGROUND — TABS
       ============================================================ */
    const playTabs = $$('.play-tab');
    const gamePanels = $$('.game-panel');

    function activateGame(name) {
        playTabs.forEach((tab) => {
            const on = tab.getAttribute('data-game') === name;
            tab.classList.toggle('is-active', on);
            tab.setAttribute('aria-selected', on ? 'true' : 'false');
        });

        gamePanels.forEach((panel) => {
            const on = panel.id === 'game-' + name;
            panel.hidden = !on;
            panel.classList.toggle('is-active', on);
        });
    }

    playTabs.forEach((tab) => {
        tab.addEventListener('click', () => activateGame(tab.getAttribute('data-game')));
    });

    /* ============================================================
       GAME 1 — BUG SMASH
       ============================================================ */
    const bugGrid = $('#bugGrid');
    const bugScoreEl = $('#bugScore');
    const bugTimerEl = $('#bugTimer');
    const bugBestEl = $('#bugBest');
    const bugStartBtn = $('#bugStart');

    const bugGame = {
        running: false,
        score: 0,
        time: 30,
        best: parseInt(store.get('ys-bug-best', '0'), 10) || 0,
        timers: [],
        tickTimer: null
    };

    function bugSetTimeout(fn, delay) {
        const id = window.setTimeout(fn, delay);
        bugGame.timers.push(id);
        return id;
    }

    function clearBugTimers() {
        bugGame.timers.forEach((id) => window.clearTimeout(id));
        bugGame.timers = [];
        if (bugGame.tickTimer) {
            window.clearInterval(bugGame.tickTimer);
            bugGame.tickTimer = null;
        }
    }

    function renderBugBoard() {
        if (!bugGrid) return;
        bugGrid.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const hole = document.createElement('button');
            hole.type = 'button';
            hole.className = 'hole';
            hole.setAttribute('aria-label', 'Squash the bug');
            hole.innerHTML = '<span class="bug" aria-hidden="true"><i class="fas fa-bug"></i></span>';
            bugGrid.appendChild(hole);
        }
    }

    function updateBugStats() {
        if (bugScoreEl) bugScoreEl.textContent = String(bugGame.score);
        if (bugTimerEl) bugTimerEl.textContent = String(bugGame.time);
        if (bugBestEl) bugBestEl.textContent = String(bugGame.best);
    }

    function endBugGame() {
        bugGame.running = false;
        clearBugTimers();
        if (bugGrid) {
            $$('.hole', bugGrid).forEach((hole) => hole.classList.remove('is-up', 'is-hit'));
        }
        if (bugGame.score > bugGame.best) {
            bugGame.best = bugGame.score;
            store.set('ys-bug-best', bugGame.best);
            toast('New high score: ' + bugGame.best + ' bugs. Show-off.', 'fa-trophy');
        } else {
            toast('Time! You squashed ' + bugGame.score + ' bugs.', 'fa-bug');
        }
        updateBugStats();
        if (bugStartBtn) bugStartBtn.textContent = 'Go again';
    }

    function spawnBug() {
        if (!bugGame.running || !bugGrid) return;

        const free = $$('.hole', bugGrid).filter((hole) => !hole.classList.contains('is-up') && !hole.classList.contains('is-hit'));
        if (free.length) {
            const hole = free[Math.floor(Math.random() * free.length)];
            hole.classList.add('is-up');

            const elapsed = 30 - bugGame.time;
            const visibleFor = Math.max(620, 1150 - elapsed * 18);
            bugSetTimeout(() => hole.classList.remove('is-up'), visibleFor);
        }

        const nextSpawn = Math.max(280, 680 - (30 - bugGame.time) * 12 + Math.random() * 220);
        bugSetTimeout(spawnBug, nextSpawn);
    }

    function startBugGame() {
        if (!bugGrid) return;
        clearBugTimers();
        bugGame.running = true;
        bugGame.score = 0;
        bugGame.time = 30;
        updateBugStats();

        $$('.hole', bugGrid).forEach((hole) => hole.classList.remove('is-up', 'is-hit'));
        if (bugStartBtn) bugStartBtn.textContent = 'Smash!';

        spawnBug();

        bugGame.tickTimer = window.setInterval(() => {
            if (!bugGame.running) return;
            bugGame.time -= 1;
            updateBugStats();
            if (bugGame.time <= 0) endBugGame();
        }, 1000);
    }

    if (bugGrid) {
        renderBugBoard();
        updateBugStats();

        bugGrid.addEventListener('click', (event) => {
            const hole = event.target.closest('.hole');
            if (!hole || !bugGame.running) return;
            if (!hole.classList.contains('is-up') || hole.classList.contains('is-hit')) return;

            hole.classList.add('is-hit');
            hole.classList.remove('is-up');
            bugGame.score += 1;
            updateBugStats();
            bugSetTimeout(() => hole.classList.remove('is-hit'), 340);
        });
    }

    if (bugStartBtn) bugStartBtn.addEventListener('click', startBugGame);

    /* ============================================================
       GAME 2 — MEMORY MATCH
       ============================================================ */
    const memoryGrid = $('#memoryGrid');
    const memMovesEl = $('#memMoves');
    const memPairsEl = $('#memPairs');
    const memBestEl = $('#memBest');
    const memMsg = $('#memMsg');
    const memResetBtn = $('#memReset');

    const memoryStack = [
        { icon: 'fab fa-microsoft', label: '.NET' },
        { icon: 'fab fa-node-js', label: 'Node' },
        { icon: 'fab fa-react', label: 'React' },
        { icon: 'fas fa-database', label: 'SQL' },
        { icon: 'fab fa-git-alt', label: 'Git' },
        { icon: 'fab fa-docker', label: 'Docker' }
    ];

    const memoryGame = {
        flipped: [],
        matched: 0,
        moves: 0,
        lock: false,
        best: parseInt(store.get('ys-mem-best', '0'), 10) || 0
    };

    function shuffle(array) {
        const copy = array.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function updateMemoryStats() {
        if (memMovesEl) memMovesEl.textContent = String(memoryGame.moves);
        if (memPairsEl) memPairsEl.textContent = memoryGame.matched + '/6';
        if (memBestEl) memBestEl.textContent = memoryGame.best ? String(memoryGame.best) : '—';
    }

    function initMemoryGame() {
        if (!memoryGrid) return;
        memoryGame.flipped = [];
        memoryGame.matched = 0;
        memoryGame.moves = 0;
        memoryGame.lock = false;

        const deck = shuffle(memoryStack.concat(memoryStack).map((item, index) => ({ ...item, key: index % memoryStack.length })));

        memoryGrid.innerHTML = deck.map((card) =>
            '<button class="mem-card" type="button" data-key="' + card.key + '" aria-label="Hidden memory card">' +
            '<span class="mem-inner">' +
            '<span class="mem-face mem-front"><i class="fas fa-question" aria-hidden="true"></i></span>' +
            '<span class="mem-face mem-back"><i class="' + card.icon + '" aria-hidden="true"></i><small>' + card.label + '</small></span>' +
            '</span>' +
            '</button>'
        ).join('');

        if (memMsg) memMsg.textContent = 'Find all six pairs in as few moves as possible.';
        updateMemoryStats();
    }

    if (memoryGrid) {
        initMemoryGame();

        memoryGrid.addEventListener('click', (event) => {
            const card = event.target.closest('.mem-card');
            if (!card || memoryGame.lock) return;
            if (card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;

            card.classList.add('is-flipped');
            memoryGame.flipped.push(card);

            if (memoryGame.flipped.length < 2) return;

            memoryGame.moves += 1;
            memoryGame.lock = true;
            updateMemoryStats();

            const [first, second] = memoryGame.flipped;
            const isMatch = first.getAttribute('data-key') === second.getAttribute('data-key');

            if (isMatch) {
                window.setTimeout(() => {
                    first.classList.add('is-matched');
                    second.classList.add('is-matched');
                    memoryGame.flipped = [];
                    memoryGame.matched += 1;
                    memoryGame.lock = false;
                    updateMemoryStats();

                    if (memoryGame.matched === 6) {
                        if (!memoryGame.best || memoryGame.moves < memoryGame.best) {
                            memoryGame.best = memoryGame.moves;
                            store.set('ys-mem-best', memoryGame.best);
                            toast('Six pairs in ' + memoryGame.moves + ' moves. Memory like a cache.', 'fa-brain');
                            if (memMsg) memMsg.textContent = 'Cleared it in ' + memoryGame.moves + ' moves — new personal best.';
                        } else {
                            toast('All matched in ' + memoryGame.moves + ' moves.', 'fa-clone');
                            if (memMsg) memMsg.textContent = 'Cleared it in ' + memoryGame.moves + ' moves. Best is ' + memoryGame.best + '.';
                        }
                        updateMemoryStats();
                        burstConfetti(45);
                    }
                }, 420);
            } else {
                window.setTimeout(() => {
                    first.classList.remove('is-flipped');
                    second.classList.remove('is-flipped');
                    memoryGame.flipped = [];
                    memoryGame.lock = false;
                }, 760);
            }
        });
    }

    if (memResetBtn) memResetBtn.addEventListener('click', initMemoryGame);

    /* ============================================================
       GAME 3 — TIC TAC TOE
       ============================================================ */
    const tttBoardEl = $('#tttBoard');
    const tttStatus = $('#tttStatus');
    const tttWinsEl = $('#tttWins');
    const tttDrawsEl = $('#tttDraws');
    const tttLossesEl = $('#tttLosses');
    const tttResetBtn = $('#tttReset');
    const tttModeEl = $('#tttMode');

    const WIN_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const tttGame = {
        board: Array(9).fill(''),
        turn: 'X',
        over: false,
        mode: 'sharp',
        wins: parseInt(store.get('ys-ttt-wins', '0'), 10) || 0,
        draws: parseInt(store.get('ys-ttt-draws', '0'), 10) || 0,
        losses: parseInt(store.get('ys-ttt-losses', '0'), 10) || 0,
        pending: null
    };

    function tttResult(board) {
        for (const line of WIN_LINES) {
            const [a, b, c] = line;
            if (board[a] && board[a] === board[b] && board[b] === board[c]) {
                return { winner: board[a], line };
            }
        }
        if (board.every(Boolean)) return { winner: 'draw', line: [] };
        return null;
    }

    function minimax(board, depth, isMaximizing) {
        const result = tttResult(board);
        if (result) {
            if (result.winner === 'O') return 10 - depth;
            if (result.winner === 'X') return depth - 10;
            return 0;
        }

        if (isMaximizing) {
            let best = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i]) continue;
                board[i] = 'O';
                best = Math.max(best, minimax(board, depth + 1, false));
                board[i] = '';
            }
            return best;
        }

        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i]) continue;
            board[i] = 'X';
            best = Math.min(best, minimax(board, depth + 1, true));
            board[i] = '';
        }
        return best;
    }

    function bestTTTMove(board) {
        let bestScore = -Infinity;
        let move = -1;
        for (let i = 0; i < 9; i++) {
            if (board[i]) continue;
            board[i] = 'O';
            const score = minimax(board, 0, false);
            board[i] = '';
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
        return move;
    }

    function chillTTTMove(board) {
        const empty = board.map((cell, index) => cell ? null : index).filter((index) => index !== null);
        return empty[Math.floor(Math.random() * empty.length)];
    }

    function updateTTTScore() {
        if (tttWinsEl) tttWinsEl.textContent = String(tttGame.wins);
        if (tttDrawsEl) tttDrawsEl.textContent = String(tttGame.draws);
        if (tttLossesEl) tttLossesEl.textContent = String(tttGame.losses);
    }

    function renderTTT(winLine) {
        if (!tttBoardEl) return;
        tttBoardEl.innerHTML = tttGame.board.map((value, index) => {
            const classes = ['ttt-cell'];
            if (value === 'X') classes.push('is-filled');
            if (value === 'O') classes.push('is-filled', 'is-o');
            if (winLine && winLine.includes(index)) classes.push('is-win');
            if (tttGame.over || tttGame.turn !== 'X') classes.push('is-disabled');
            return '<button type="button" class="' + classes.join(' ') + '" data-index="' + index + '"' +
                (value ? ' aria-label="' + value + '"' : ' aria-label="Empty cell"') + '>' + value + '</button>';
        }).join('');
    }

    function setTTTStatus(text) {
        if (tttStatus) tttStatus.textContent = text;
    }

    function finishTTT(result) {
        tttGame.over = true;
        renderTTT(result.line);

        if (result.winner === 'X') {
            tttGame.wins += 1;
            setTTTStatus('You won. Honestly? Respect. (Sharp mode is supposed to be unbeatable.)');
            toast('You beat the computer. Screenshot it.', 'fa-trophy');
        } else if (result.winner === 'O') {
            tttGame.losses += 1;
            setTTTStatus('The computer won. It says "gg" — which is rude, coming from a machine.');
        } else {
            tttGame.draws += 1;
            setTTTStatus('A draw. The most respectful outcome.');
        }

        store.set('ys-ttt-wins', tttGame.wins);
        store.set('ys-ttt-draws', tttGame.draws);
        store.set('ys-ttt-losses', tttGame.losses);
        updateTTTScore();
    }

    function aiTurn() {
        if (tttGame.over) return;
        const move = tttGame.mode === 'sharp' ? bestTTTMove(tttGame.board) : chillTTTMove(tttGame.board);
        if (move === undefined || move === -1) return;

        tttGame.board[move] = 'O';
        tttGame.turn = 'X';

        const result = tttResult(tttGame.board);
        if (result) {
            finishTTT(result);
        } else {
            setTTTStatus('Your move — you\'re X.');
            renderTTT();
        }
    }

    function playTTTCell(index) {
        if (tttGame.over || tttGame.turn !== 'X' || tttGame.board[index]) return;

        tttGame.board[index] = 'X';
        const result = tttResult(tttGame.board);

        if (result) {
            finishTTT(result);
            return;
        }

        tttGame.turn = 'O';
        setTTTStatus('Computer is thinking…');
        renderTTT();
        window.clearTimeout(tttGame.pending);
        tttGame.pending = window.setTimeout(aiTurn, 340);
    }

    function resetTTT() {
        window.clearTimeout(tttGame.pending);
        tttGame.board = Array(9).fill('');
        tttGame.turn = 'X';
        tttGame.over = false;
        setTTTStatus('Your move — you\'re X.');
        renderTTT();
    }

    if (tttBoardEl) {
        renderTTT();
        updateTTTScore();

        tttBoardEl.addEventListener('click', (event) => {
            const cell = event.target.closest('.ttt-cell');
            if (!cell) return;
            playTTTCell(parseInt(cell.getAttribute('data-index'), 10));
        });
    }

    if (tttResetBtn) tttResetBtn.addEventListener('click', resetTTT);

    if (tttModeEl) {
        tttModeEl.addEventListener('click', (event) => {
            const button = event.target.closest('button[data-mode]');
            if (!button) return;
            tttGame.mode = button.getAttribute('data-mode');
            $$('button', tttModeEl).forEach((btn) => btn.classList.toggle('is-active', btn === button));
            resetTTT();
        });
    }

    /* ============================================================
       TERMINAL
       ============================================================ */
    const termBody = $('#termBody');
    const termForm = $('#termForm');
    const termInput = $('#termInput');
    const termHistory = [];
    let termHistoryIndex = 0;

    function escapeHTML(str) {
        return str.replace(/[&<>"']/g, (char) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[char]));
    }

    function termPrint(html, className = '') {
        if (!termBody) return;
        const line = document.createElement('p');
        line.className = 'term-line' + (className ? ' ' + className : '');
        line.innerHTML = html;
        termBody.appendChild(line);
        termBody.scrollTop = termBody.scrollHeight;
    }

    const termCommands = {
        help() {
            return [
                '<span class="t-muted">Available commands:</span>',
                '  <span class="t-cmd">whoami</span>      — the short bio',
                '  <span class="t-cmd">skills</span>      — what I work with',
                '  <span class="t-cmd">projects</span>    — things I have built',
                '  <span class="t-cmd">contact</span>     — how to reach me',
                '  <span class="t-cmd">socials</span>     — GitHub, LinkedIn, WhatsApp',
                '  <span class="t-cmd">theme</span>       — flip light / dark mode',
                '  <span class="t-cmd">play</span>        — a small celebration',
                '  <span class="t-cmd">coffee</span>      — morale support',
                '  <span class="t-cmd">joke</span>        — questionable humour',
                '  <span class="t-cmd">date</span>        — current time in Egypt',
                '  <span class="t-cmd">clear</span>       — tidy the screen',
                '  <span class="t-muted">…and a few hidden ones.</span>'
            ];
        },
        whoami() {
            return [
                '<span class="t-key">name</span>:     Yassen Aboelhassan',
                '<span class="t-key">role</span>:     Junior Software Engineer',
                '<span class="t-key">based</span>:    Egypt (Africa/Cairo)',
                '<span class="t-key">focus</span>:    full-stack web — .NET / Node.js',
                '<span class="t-key">status</span>:   <span class="t-ok">open to junior roles</span>',
                '<span class="t-muted">"Early in my career, serious about the work."</span>'
            ];
        },
        skills() {
            return [
                '<span class="t-key">back end</span>:  C#, .NET, ASP.NET Core, Node.js, Express',
                '<span class="t-key">front end</span>: HTML, CSS, JavaScript, React, Angular',
                '<span class="t-key">data</span>:      SQL Server, MongoDB, Entity Framework',
                '<span class="t-key">tooling</span>:   Git, GitHub, Docker, Postman, VS Code',
                '<span class="t-muted">currently learning: testing, clean architecture, CI/CD</span>'
            ];
        },
        projects() {
            return [
                '<span class="t-ok">1.</span> Patient Portal — Angular + Express + MongoDB <span class="t-muted">(in progress)</span>',
                '<span class="t-ok">2.</span> Wewa Login Page — HTML / CSS / JS <span class="t-muted">(live)</span>',
                '<span class="t-ok">3.</span> Vacuum Cleaner Simulation — Python',
                '<span class="t-ok">4.</span> Tic Tac Toe AI — Python / C++',
                '<span class="t-ok">5.</span> Task Dashboard — ASP.NET + React <span class="t-muted">(concept)</span>',
                '<span class="t-ok">6.</span> Chat Application — Node + Socket.io <span class="t-muted">(concept)</span>',
                '<span class="t-muted">Scroll up to the Work section for the full stories.</span>'
            ];
        },
        contact() {
            return [
                '<span class="t-key">email</span>:    <a href="mailto:yassenshazly253@gmail.com">yassenshazly253@gmail.com</a>',
                '<span class="t-key">phone</span>:    01159478308',
                '<span class="t-key">location</span>: Egypt',
                '<span class="t-muted">Usually replies within a day. Sometimes faster.</span>'
            ];
        },
        socials() {
            return [
                '<span class="t-key">github</span>:   <a href="https://github.com/yassen2005" target="_blank" rel="noopener">github.com/yassen2005</a>',
                '<span class="t-key">linkedin</span>: <a href="https://www.linkedin.com/in/yassen-aboelhassan/" target="_blank" rel="noopener">linkedin.com/in/yassen-aboelhassan</a>',
                '<span class="t-key">whatsapp</span>: <a href="https://wa.me/2001159478308" target="_blank" rel="noopener">wa.me/2001159478308</a>'
            ];
        },
        theme() {
            applyTheme(currentTheme() === 'light' ? 'dark' : 'light');
            return ['<span class="t-ok">Theme switched to ' + currentTheme() + '.</span> Your eyes can thank me later.'];
        },
        play() {
            burstConfetti(110);
            return ['<span class="t-ok">🎉 Celebration deployed to production.</span> No rollback needed.'];
        },
        coffee() {
            return [
                '      ( (',
                '       ) )',
                '    ........',
                '    |      |]',
                '    \\      /',
                '     `----\'',
                '<span class="t-ok">Coffee.exe is running.</span> Cannot be killed.'
            ];
        },
        joke() {
            const jokes = [
                'Why do programmers prefer dark mode? Because light attracts bugs.',
                'There are 10 types of people: those who understand binary and those who do not.',
                'I would tell you a UDP joke, but you might not get it.',
                'My code does not have bugs — it has undocumented features.',
                'A SQL query walks into a bar, approaches two tables and asks: "May I join you?"'
            ];
            return [jokes[Math.floor(Math.random() * jokes.length)]];
        },
        date() {
            return [new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'full', timeStyle: 'medium' }) + ' <span class="t-muted">(Africa/Cairo)</span>'];
        },
        ls() {
            return [
                'about/        projects/     skills/       playground/',
                'contact/      cv.pdf        secrets.txt   <span class="t-muted">(nice try)</span>'
            ];
        },
        sudo() {
            return ['<span class="t-cmd">sudo:</span> permission denied. Nice try though. This incident will be reported to absolutely nobody.'];
        },
        hire() {
            burstConfetti(80);
            return ['<span class="t-ok">Excellent decision.</span> Email <a href="mailto:yassenshazly253@gmail.com">yassenshazly253@gmail.com</a> and let\'s talk.'];
        },
        clear() {
            if (termBody) termBody.innerHTML = '';
            return null;
        }
    };

    function runTerminal(raw) {
        const input = raw.trim();
        if (!input) return;

        termPrint('<span class="t-prompt">➜ ~</span> <span class="t-cmd">' + escapeHTML(input) + '</span>', 'is-command');

        const [command, ...args] = input.split(/\s+/);
        const key = command.toLowerCase();

        if (key === 'exit' || key === 'logout') {
            termPrint('There is no escape. But you can scroll away.');
            return;
        }

        if (key === 'echo') {
            termPrint(escapeHTML(args.join(' ')) || '&nbsp;');
            return;
        }

        const handler = termCommands[key];
        if (handler) {
            const result = handler();
            if (Array.isArray(result)) result.forEach((line) => termPrint(line));
            if (key === 'theme') {
                termPrint('<span class="t-muted">Tip: the moon button in the header does the same thing.</span>');
            }
            return;
        }

        termPrint('<span class="t-cmd">' + escapeHTML(command) + '</span>: command not found. Type <span class="t-cmd">help</span> for the list.');
    }

    if (termForm && termInput) {
        termForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const value = termInput.value;
            if (!value.trim()) return;
            termHistory.push(value);
            termHistoryIndex = termHistory.length;
            runTerminal(value);
            termInput.value = '';
        });

        termInput.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowUp') {
                event.preventDefault();
                if (!termHistory.length) return;
                termHistoryIndex = Math.max(0, termHistoryIndex - 1);
                termInput.value = termHistory[termHistoryIndex] || '';
            } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                termHistoryIndex = Math.min(termHistory.length, termHistoryIndex + 1);
                termInput.value = termHistory[termHistoryIndex] || '';
            } else if (event.key === 'l' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                if (termBody) termBody.innerHTML = '';
            }
        });
    }

    const term = $('#term');
    if (term) {
        term.addEventListener('click', (event) => {
            if (event.target.closest('a')) return;
            if (termInput) termInput.focus();
        });
    }

    /* ============================================================
       COMMAND PALETTE
       ============================================================ */
    const palette = $('#palette');
    const paletteInput = $('#paletteInput');
    const paletteList = $('#paletteList');
    const paletteBtn = $('#paletteBtn');
    let paletteSelection = 0;
    let paletteVisibleItems = [];
    let paletteLastFocused = null;

    function goToSection(hash) {
        const target = document.querySelector(hash);
        if (!target) return;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', hash);
    }

    function getPaletteCommands() {
        return [
            { label: 'Go to About', hint: 'section', icon: 'fas fa-user', keywords: 'about bio me', run: () => goToSection('#about') },
            { label: 'Go to Services', hint: 'section', icon: 'fas fa-layer-group', keywords: 'services offer work', run: () => goToSection('#services') },
            { label: 'Go to Tech Stack', hint: 'section', icon: 'fas fa-server', keywords: 'skills stack tools tech', run: () => goToSection('#skills') },
            { label: 'Go to Projects', hint: 'section', icon: 'fas fa-folder-open', keywords: 'projects work portfolio', run: () => goToSection('#projects') },
            { label: 'Go to Playground', hint: 'section', icon: 'fas fa-gamepad', keywords: 'games playground fun', run: () => goToSection('#playground') },
            { label: 'Go to Journey', hint: 'section', icon: 'fas fa-route', keywords: 'journey timeline history', run: () => goToSection('#journey') },
            { label: 'Go to Contact', hint: 'section', icon: 'fas fa-envelope', keywords: 'contact email hire talk', run: () => goToSection('#contact') },
            { label: 'Toggle theme', hint: currentTheme() === 'light' ? 'switch to dark' : 'switch to light', icon: currentTheme() === 'light' ? 'fas fa-moon' : 'fas fa-sun', keywords: 'theme dark light mode colour', run: () => applyTheme(currentTheme() === 'light' ? 'dark' : 'light') },
            { label: 'Copy email address', hint: 'clipboard', icon: 'far fa-copy', keywords: 'email copy clipboard contact', run: () => copyText('yassenshazly253@gmail.com', 'Email copied — talk soon.') },
            { label: 'Play Bug Smash', hint: 'game', icon: 'fas fa-bug', keywords: 'game bug smash play', run: () => { goToSection('#playground'); activateGame('bug'); window.setTimeout(startBugGame, 500); } },
            { label: 'Open the terminal', hint: 'playground', icon: 'fas fa-terminal', keywords: 'terminal shell command console', run: () => { goToSection('#playground'); activateGame('terminal'); window.setTimeout(() => termInput && termInput.focus({ preventScroll: true }), 500); } },
            { label: 'Play Memory', hint: 'game', icon: 'fas fa-clone', keywords: 'game memory match cards', run: () => { goToSection('#playground'); activateGame('memory'); } },
            { label: 'Play Tic Tac Toe', hint: 'game', icon: 'fas fa-hashtag', keywords: 'game tic tac toe ai', run: () => { goToSection('#playground'); activateGame('ttt'); } },
            { label: 'Download CV', hint: 'pdf', icon: 'fas fa-file-arrow-down', keywords: 'cv resume download pdf', run: () => { window.location.href = 'assets/Yassen_Shazly_CV.pdf'; } },
            { label: 'GitHub', hint: 'external', icon: 'fab fa-github', keywords: 'github code repos', run: () => window.open('https://github.com/yassen2005', '_blank', 'noopener') },
            { label: 'LinkedIn', hint: 'external', icon: 'fab fa-linkedin-in', keywords: 'linkedin work social', run: () => window.open('https://www.linkedin.com/in/yassen-aboelhassan/', '_blank', 'noopener') },
            { label: 'Surprise me', hint: 'confetti', icon: 'fas fa-wand-magic-sparkles', keywords: 'surprise confetti party fun', run: () => { burstConfetti(140); toast('Surprise. Confetti. No further explanation.', 'fa-wand-magic-sparkles'); } }
        ];
    }

    function renderPalette(query = '') {
        if (!paletteList) return;
        const term = query.trim().toLowerCase();
        const all = getPaletteCommands();
        paletteVisibleItems = term
            ? all.filter((command) => (command.label + ' ' + command.keywords + ' ' + command.hint).toLowerCase().includes(term))
            : all;

        paletteSelection = 0;

        if (!paletteVisibleItems.length) {
            paletteList.innerHTML = '<li class="palette-empty">Nothing matches "' + escapeHTML(query) + '". Try "projects" or "theme".</li>';
            return;
        }

        paletteList.innerHTML = paletteVisibleItems.map((command, index) =>
            '<li class="palette-item' + (index === 0 ? ' is-selected' : '') + '" role="option" data-index="' + index + '" aria-selected="' + (index === 0) + '">' +
            '<i class="' + command.icon + '" aria-hidden="true"></i>' +
            '<span>' + command.label + '</span>' +
            '<small>' + command.hint + '</small>' +
            '</li>'
        ).join('');

        paletteList.scrollTop = 0;
    }

    function updatePaletteSelection(nextIndex) {
        if (!paletteVisibleItems.length) return;
        paletteSelection = (nextIndex + paletteVisibleItems.length) % paletteVisibleItems.length;
        $$('.palette-item', paletteList).forEach((item, index) => {
            const on = index === paletteSelection;
            item.classList.toggle('is-selected', on);
            item.setAttribute('aria-selected', on ? 'true' : 'false');
            if (on && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
        });
    }

    function openPalette() {
        if (!palette) return;
        paletteLastFocused = document.activeElement;
        palette.classList.add('is-open');
        palette.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        renderPalette('');
        if (paletteInput) {
            paletteInput.value = '';
            window.setTimeout(() => paletteInput.focus(), 60);
        }
    }

    function closePalette() {
        if (!palette) return;
        palette.classList.remove('is-open');
        palette.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (paletteLastFocused && typeof paletteLastFocused.focus === 'function') paletteLastFocused.focus();
    }

    function runPaletteCommand(index) {
        const command = paletteVisibleItems[index];
        if (!command) return;
        closePalette();
        window.setTimeout(command.run, 120);
    }

    if (paletteBtn) paletteBtn.addEventListener('click', openPalette);

    if (palette) {
        $$('[data-close-palette]', palette).forEach((el) => el.addEventListener('click', closePalette));

        if (paletteInput) {
            paletteInput.addEventListener('input', () => renderPalette(paletteInput.value));
            paletteInput.addEventListener('keydown', (event) => {
                if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    updatePaletteSelection(paletteSelection + 1);
                } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    updatePaletteSelection(paletteSelection - 1);
                } else if (event.key === 'Enter') {
                    event.preventDefault();
                    runPaletteCommand(paletteSelection);
                }
            });
        }

        if (paletteList) {
            paletteList.addEventListener('click', (event) => {
                const item = event.target.closest('.palette-item');
                if (!item) return;
                runPaletteCommand(parseInt(item.getAttribute('data-index'), 10));
            });
        }
    }

    /* ---------- Global keyboard shortcuts ---------- */
    document.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase();

        if ((event.metaKey || event.ctrlKey) && key === 'k') {
            event.preventDefault();
            if (palette && palette.classList.contains('is-open')) closePalette();
            else openPalette();
            return;
        }

        if (event.key === 'Escape') {
            if (palette && palette.classList.contains('is-open')) closePalette();
            if (projectModal && projectModal.classList.contains('is-open')) closeProject();
            if (mobileMenu && mobileMenu.classList.contains('is-open')) closeMenu();
        }
    });

    /* ============================================================
       KONAMI CODE
       ============================================================ */
    const konami = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    let konamiIndex = 0;

    document.addEventListener('keydown', (event) => {
        const tag = (event.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;

        const key = event.key.toLowerCase();
        if (key === konami[konamiIndex]) {
            konamiIndex += 1;
            if (konamiIndex === konami.length) {
                konamiIndex = 0;
                burstConfetti(150);
                toast('Secret unlocked: you have excellent taste. Hire me?', 'fa-wand-magic-sparkles');
            }
        } else {
            konamiIndex = key === konami[0] ? 1 : 0;
        }
    });

    /* ============================================================
       CONTACT FORM — opens the visitor's mail app
       ============================================================ */
    const contactForm = $('#contactForm');
    const formStatus = $('#formStatus');

    if (contactForm) {
        $$('input, textarea', contactForm).forEach((field) => {
            field.addEventListener('input', () => {
                field.classList.remove('is-invalid');
                if (formStatus) formStatus.textContent = '';
            });
        });

        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                $$('input, textarea', contactForm).forEach((field) => {
                    field.classList.toggle('is-invalid', !field.checkValidity());
                });
                if (formStatus) {
                    formStatus.textContent = 'Check the highlighted fields.';
                    formStatus.classList.add('is-error');
                }
                return;
            }

            const name = $('#name', contactForm).value.trim();
            const email = $('#email', contactForm).value.trim();
            const subject = $('#subject', contactForm).value.trim();
            const message = $('#message', contactForm).value.trim();

            const body = 'Hi Yassen,\n\n' + message + '\n\n— ' + name + '\n' + email;
            const mailto = 'mailto:yassenshazly253@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

            if (formStatus) {
                formStatus.textContent = 'Opening your mail app…';
                formStatus.classList.remove('is-error');
            }

            window.location.href = mailto;
            toast('Opening your email app — just hit send.', 'fa-paper-plane');

            window.setTimeout(() => {
                contactForm.reset();
                if (formStatus) formStatus.textContent = '';
            }, 1800);
        });
    }

    /* ============================================================
       CLOCK, YEAR, BACK TO TOP
       ============================================================ */
    const clockEl = $('#clock');
    const yearEl = $('#year');

    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    if (clockEl) {
        const renderClock = () => {
            const parts = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Africa/Cairo',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).format(new Date());
            clockEl.textContent = parts;
        };
        renderClock();
        window.setInterval(renderClock, 1000);
    }

    const backTop = $('#backTop');
    if (backTop) {
        backTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- Mark JS as ready (useful for future edits) ---------- */
    document.documentElement.classList.add('js-ready');

})();
