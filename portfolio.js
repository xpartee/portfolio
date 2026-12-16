document.addEventListener('DOMContentLoaded', () => {
    const htmlEl = document.documentElement;
    const sections = document.querySelectorAll('section.page');
    const navLinks = document.querySelectorAll('.sidebar ul li a');
    const sidebar = document.getElementById('sidebar');
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const themeToggle = document.getElementById('themeToggle');

    // --- 1. TOP READING PROGRESS BAR ---
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    document.body.prepend(progressBar);

    const updateScrollState = () => {
        // Reading progress calculation
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = `${Math.min(100, Math.max(0, scrollPercent))}%`;

        // Active section highlight
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - sectionHeight / 3)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    // --- 2. MONOCHROME THEME INVERTER (LIGHT / DARK B&W) ---
    const savedTheme = localStorage.getItem('dossier-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
        htmlEl.setAttribute('data-theme', savedTheme);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = htmlEl.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', next);
            localStorage.setItem('dossier-theme', next);
        });
    }

    // --- 3. MOBILE NAVIGATION DRAWER ---
    if (mobileNavToggle && sidebar) {
        mobileNavToggle.addEventListener('click', () => {
            const isOpen = sidebar.classList.toggle('open');
            mobileNavToggle.textContent = isOpen ? 'CLOSE [X]' : 'INDEX [≡]';
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 860) {
                    sidebar.classList.remove('open');
                    mobileNavToggle.textContent = 'INDEX [≡]';
                }
            });
        });
    }

    // --- 4. LIVE PROJECT CATEGORY FILTERING ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category') || '';
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.classList.remove('hidden-card');
                } else {
                    card.classList.add('hidden-card');
                }
            });
        });
    });

    // --- 5. ONE-CLICK EMAIL COPY ---
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const emailText = document.getElementById('emailText');

    if (copyEmailBtn && emailText) {
        copyEmailBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(emailText.textContent.trim());
                copyEmailBtn.textContent = '[COPIED!]';
                setTimeout(() => {
                    copyEmailBtn.textContent = '[COPY]';
                }, 2000);
            } catch {
                copyEmailBtn.textContent = '[ERROR]';
            }
        });
    }

    // --- 6. INTERACTIVE DOSSIER AI TERMINAL ---
    const aiModal = document.getElementById('aiModal');
    const openAiBtn = document.getElementById('openAiAssistant');
    const closeAiBtn = document.getElementById('closeAiModal');
    const aiChatForm = document.getElementById('aiChatForm');
    const aiUserInput = document.getElementById('aiUserInput');
    const aiChatLog = document.getElementById('aiChatLog');
    const quickPrompts = document.querySelectorAll('.quick-q');

    const knowledgeBase = [
        {
            keywords: ['ai', 'project', 'build', 'cbt', 'xpercbtprep', 'cv', 'studio', 'naijahome', 'xparte'],
            reply: 'KEY BUILDS: (1) XperCBTPrep — AI-powered UTME/JAMB CBT platform with timed exam rooms & math rendering (xpercbtprep.vercel.app). (2) Structural CV Studio — multi-template resume builder with file parsing & exports. (3) Xparte Automation Bot — workflow automation. (4) NaijaHome — decentralized student housing platform.'
        },
        {
            keywords: ['siwes', 'intern', 'internship', 'hire', 'job', 'work', 'available', 'mentorship', 'placement', 'remote'],
            reply: 'AVAILABILITY: Toyeeb is actively open for Industrial Training (SIWES), remote junior web/AI engineering roles, and technical mentorship. Reach out directly at toyeebabdulyakeen@gmail.com or +234 907 742 7128.'
        },
        {
            keywords: ['stack', 'tech', 'skill', 'language', 'react', 'java', 'node', 'mongo', 'firebase'],
            reply: 'CORE STACK: HTML5/CSS3, JavaScript (ES6+), React.js, Redux Toolkit, MathJax/KaTeX, Java (OOP), Node.js/Express, MongoDB, Firebase, LLM/AI API Integration, Git, Vercel, and Cloudflare Pages.'
        },
        {
            keywords: ['book', 'publish', 'author', 'write', 'ebook', 'money', 'xpert'],
            reply: 'PUBLICATION: Authored the 50-page digital monograph "1000 Ways of Making Money Online Using AI and Without Using AI" under the pen name Professor Xpert.'
        },
        {
            keywords: ['school', 'university', 'education', 'degree', 'level', 'kano', 'northwest', 'leader', 'rep', 'sug'],
            reply: 'ACADEMICS & LEADERSHIP: Level 200 B.Sc. Software Engineering student at Northwest University, Kano (2:1 track). Serves as 200L Software Engineering Class Representative and Campaign Director General (DG) for the 2027 SUG elections.'
        },
        {
            keywords: ['contact', 'email', 'phone', 'whatsapp', 'github', 'reach'],
            reply: 'CONTACT REGISTRY: Email: toyeebabdulyakeen@gmail.com | Phone/WhatsApp: +234 (0) 907 742 7128 | GitHub: github.com/xpartee | Location: Kano, Nigeria.'
        }
    ];

    const getAiResponse = (query) => {
        const clean = query.toLowerCase();
        for (const item of knowledgeBase) {
            if (item.keywords.some(kw => clean.includes(kw))) {
                return item.reply;
            }
        }
        return 'QUERY LOGGED: Ask about Toyeeb’s "AI projects", "tech stack", "SIWES availability", "published book", "academics & leadership", or "contact details".';
    };

    const appendMessage = (text, sender) => {
        const msg = document.createElement('p');
        msg.className = `ai-msg ${sender}`;
        aiChatLog.appendChild(msg);

        if (sender === 'user') {
            msg.textContent = `> ${text}`;
            aiChatLog.scrollTop = aiChatLog.scrollHeight;
            return;
        }

        // Crisp terminal typewriter output
        let i = 0;
        const timer = setInterval(() => {
            msg.textContent += text.charAt(i);
            i++;
            aiChatLog.scrollTop = aiChatLog.scrollHeight;
            if (i >= text.length) clearInterval(timer);
        }, 12);
    };

    const toggleModal = (show) => {
        if (!aiModal) return;
        aiModal.classList.toggle('hidden', !show);
        aiModal.setAttribute('aria-hidden', String(!show));
        if (show && aiUserInput) {
            setTimeout(() => aiUserInput.focus(), 50);
        }
    };

    if (openAiBtn) openAiBtn.addEventListener('click', () => toggleModal(true));
    if (closeAiBtn) closeAiBtn.addEventListener('click', () => toggleModal(false));

    if (aiModal) {
        aiModal.addEventListener('click', (e) => {
            if (e.target === aiModal) toggleModal(false);
        });
    }

    if (aiChatForm && aiUserInput) {
        aiChatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = aiUserInput.value.trim();
            if (!query) return;

            appendMessage(query, 'user');
            aiUserInput.value = '';

            setTimeout(() => {
                appendMessage(getAiResponse(query), 'bot');
            }, 180);
        });
    }

    quickPrompts.forEach(btn => {
        btn.addEventListener('click', () => {
            const q = btn.getAttribute('data-q');
            if (!q) return;
            appendMessage(q, 'user');
            setTimeout(() => {
                appendMessage(getAiResponse(q), 'bot');
            }, 180);
        });
    });

    // --- 7. KEYBOARD SHORTCUTS ('/' FOR AI TERMINAL, 'ESC' TO CLOSE) ---
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
            e.preventDefault();
            toggleModal(true);
        } else if (e.key === 'Escape') {
            toggleModal(false);
            if (sidebar && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
                if (mobileNavToggle) mobileNavToggle.textContent = 'INDEX [≡]';
            }
        }
    });
});
