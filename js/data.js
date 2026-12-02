/* ============================================================
   LIMITLESS COAST — curated identity layer
   GitHub supplies hard facts. This file supplies the island lore,
   accents, emblems and honest notes for every known repository.
   ============================================================ */

export const profile = {
    name: 'Yassen Aboelhassan',
    first: 'Yassen',
    handle: 'yassen2005',
    role: 'Junior Full-Stack Engineer',
    location: 'Egypt',
    timezone: 'Africa/Cairo',
    email: 'yassenshazly253@gmail.com',
    phone: '01159478308',
    phoneIntl: '+201159478308',
    github: 'https://github.com/yassen2005',
    linkedin: 'https://www.linkedin.com/in/yassen-aboelhassan/',
    whatsapp: 'https://wa.me/2001159478308',
    cv: 'assets/Yassen_Shazly_CV.pdf',
    cvHuman: 'assets/Yassen_Shazly_CV_Human.pdf',
    resume: 'resume.html',
    avatar: 'assets/profile.jpg',
    site: 'https://yassen2005.github.io/portfolio/'
};

export const categories = {
    web: { label: 'Web' },
    ai: { label: 'AI & Data' },
    systems: { label: 'Systems' },
    lab: { label: 'Lab' },
    archive: { label: 'Archive' }
};

export const statuses = {
    live: { label: 'Live' },
    shipped: { label: 'Shipped' },
    study: { label: 'Study' },
    prototype: { label: 'Prototype' },
    playable: { label: 'Playable here' },
    experiment: { label: 'Experiment' },
    profile: { label: 'Profile' },
    empty: { label: 'Empty' },
    repo: { label: 'Repository' }
};

/* Curated stroll order through the Forge. */
export const projects = [
    {
        repo: 'library_system',
        slug: 'library-system',
        title: 'Library Management System',
        tagline: 'A lending desk with a real database behind it.',
        category: 'systems',
        status: 'shipped',
        year: '2026',
        emblem: 'book',
        accent: '#8fd3c4',
        accentSoft: '#d8f2ea',
        stack: ['Java 8', 'Swing', 'SQL Server', 'JDBC', 'JUnit', 'Ant'],
        summary: 'A Java Swing application for running a small library — accounts, books, lending and returns, backed by SQL Server.',
        story: [
            'A Java Swing desktop application for running a small library: accounts, book records, lending and returns, backed by Microsoft SQL Server. It was built as a complete CRUD workflow rather than a console exercise — every action runs through a single JDBC configuration layer and prepared statements.',
            'The project also became an exercise in keeping credentials out of source control: database details live in db.properties or environment variables, and the database login is created with only the permissions it needs.'
        ],
        highlights: [
            'Login and registration with validation and clear error dialogs.',
            'Create, search, update and delete books; borrow and return flips availability.',
            'A statistics view for highest price, lowest price and total stock.',
            'JUnit tests, an Ant build, and a schema / seed / least-privilege SQL setup.'
        ],
        demo: '',
        note: 'Desktop application — clone the repo and point it at SQL Server.'
    },
    {
        repo: 'network_intrusion_detection',
        slug: 'sentinel-x1',
        title: 'Sentinel X-1',
        tagline: 'Intrusion detection built to survive imbalance.',
        category: 'ai',
        status: 'study',
        year: '2026',
        emblem: 'shield',
        accent: '#7fc7ec',
        accentSoft: '#d4ecfb',
        stack: ['Python', 'LightGBM', 'scikit-learn', 'PCA', 'SMOTE', 'Flask'],
        summary: 'A machine-learning intrusion-detection study on CICIDS2017, with a Flask prediction API and a browser GUI.',
        story: [
            'Sentinel X-1 is an end-to-end network intrusion detection study built on the CICIDS2017 dataset. The notebook handles heavy class imbalance carefully — random undersampling plus SMOTE applied only to the training split — before comparing tree-based models on the cleaned feature set.',
            'The work ships with more than just a notebook: a Flask API loads the trained artifacts and serves predictions to a browser GUI, and the repo includes the full report, presentation and evaluation figures.'
        ],
        highlights: [
            'Leakage-aware split with RUS + SMOTE applied to training data only.',
            'PCA and SelectKBest tested against the full feature set.',
            'LightGBM and Random Forest compared with precision, recall and per-class F1.',
            'Flask prediction API, HTML GUI, report, deck and eight evaluation figures.'
        ],
        demo: '',
        note: 'Models are large; run the notebook or the Flask app locally.'
    },
    {
        repo: 'NLP_spam_detector',
        slug: 'spam-detector',
        title: 'Spam / Ham / Smishing Detector',
        tagline: 'Text classification with a security mindset.',
        category: 'ai',
        status: 'study',
        year: '2026',
        emblem: 'envelope',
        accent: '#ff9d7a',
        accentSoft: '#ffdacd',
        stack: ['Python', 'scikit-learn', 'XGBoost', 'TF-IDF', 'pandas', 'Jupyter'],
        summary: 'An NLP classifier that separates spam, ham and smishing messages using TF-IDF plus engineered security features.',
        story: [
            'An NLP classification study that separates spam, ham and smishing messages. Instead of feeding raw text straight into a model, it combines TF-IDF features with hand-built flags and smishing-specific signals, then compares five different classifiers.',
            'The notebook is deliberately pedagogical: it includes learning curves, cross-validation, overfitting checks and a full set of visual explanations, alongside a standalone Python predictor and a documentation PDF.'
        ],
        highlights: [
            'TF-IDF with unigrams and bigrams, plus engineered smishing features.',
            'Naive Bayes, logistic regression, linear SVM, random forest and XGBoost compared.',
            'ROC curves, confusion matrices, feature importance and learning curves.',
            'Ships with twelve EDA/model plots, a predictor script and documentation.'
        ],
        demo: '',
        note: 'Notebook-first research project with a local prediction script.'
    },
    {
        repo: 'global_cancer_patient',
        slug: 'cancer-data',
        title: 'Global Cancer Patient Analysis',
        tagline: 'Ten years of patient data through a regression lens.',
        category: 'ai',
        status: 'study',
        year: '2026',
        emblem: 'cell',
        accent: '#ffc874',
        accentSoft: '#ffe7bd',
        stack: ['Python', 'pandas', 'scikit-learn', 'seaborn', 'Jupyter'],
        summary: 'An exploratory machine-learning study over a 2015–2024 global cancer patient dataset.',
        story: [
            'An exploratory machine-learning study over a decade of global cancer patient records. The notebook moves from data cleaning and label encoding through exploratory plots to a Random Forest regression model, with MSE and R² used to judge how much signal the features actually carry.',
            'A presentation deck accompanies the notebook, making the findings readable without opening a single code cell. The biggest lesson was structural: clean, well-understood features matter more than an exotic model.'
        ],
        highlights: [
            'Exploratory analysis across a 2015–2024 global cancer dataset.',
            'Random Forest regression evaluated with MSE and R².',
            'Notebook plus presentation deck for a non-technical read.',
            'Covers the full loop: clean, encode, split, train, explain.'
        ],
        demo: '',
        note: 'Study repository — notebook and slide deck.'
    },
    {
        repo: 'Gym_website',
        slug: 'gym-website',
        title: 'Gym Website',
        tagline: 'A fitness storefront, prototyped in vanilla JS.',
        category: 'web',
        status: 'prototype',
        year: '2026',
        emblem: 'dumbbell',
        accent: '#e9a0a0',
        accentSoft: '#f8d6d6',
        stack: ['HTML5', 'CSS3', 'JavaScript'],
        summary: 'A front-end prototype pairing a gym landing page with a medications storefront interface.',
        story: [
            'A front-end prototype that combines a gym and fitness landing experience with a medications storefront interface. The interesting constraint was holding two very different visual languages inside one navigation system without a framework.',
            'It is intentionally a prototype, not a production storefront. The value is in the layout work: responsive sections, a coherent type system, and reusable UI patterns built from plain HTML, CSS and JavaScript.'
        ],
        highlights: [
            'Two distinct product areas in one responsive front end.',
            'Vanilla HTML, CSS and JavaScript — zero dependencies.',
            'Mobile-first layout and reusable section patterns.',
            'Prototype only; checkout and product data were never wired up.'
        ],
        demo: '',
        note: 'Front-end prototype. No production backend or live deployment.'
    },
    {
        repo: 'E-commerse-Project-',
        slug: 'techxpress',
        title: 'TechXpress Marketplace',
        tagline: 'A layered .NET marketplace, archived as a zip.',
        category: 'systems',
        status: 'prototype',
        year: '2026',
        emblem: 'cart',
        accent: '#a8d08d',
        accentSoft: '#dcefc9',
        stack: ['ASP.NET Core', 'C#', '.NET 9', 'EF Core', 'JWT', 'MailKit'],
        summary: 'A layered e-commerce marketplace solution with separate API, business-logic and data-access projects.',
        story: [
            'An e-commerce marketplace built as a layered ASP.NET Core solution: Buyonic.API for the HTTP surface, Buyonic.BLL for business logic and Buyonic.DAL for data access. The separation is the point — each layer has one job and a clear dependency direction.',
            'The public repository is an archive: the full TechXpress-Marketplace source is stored as a single zip. It includes JWT bearer authentication, EF Core, Swagger/OpenAPI and MailKit for transactional email, and it is best explored after cloning and unzipping.'
        ],
        highlights: [
            'Three-project solution: API, BLL and DAL.',
            'JWT bearer auth, EF Core and Swagger/OpenAPI.',
            'MailKit integration for transactional email.',
            'Archived snapshot — clone the repo, then unzip the marketplace source.'
        ],
        demo: '',
        note: 'Source is archived inside TechXpress-Marketplace.zip.'
    },
    {
        repo: 'portfolio',
        slug: 'limitless-coast',
        title: 'Limitless Coast',
        tagline: 'This island — canvas, coastline and all.',
        category: 'web',
        status: 'live',
        year: '2026',
        emblem: 'browser',
        accent: '#83e5d4',
        accentSoft: '#d6f4ee',
        stack: ['HTML5', 'CSS3', 'JavaScript', 'Canvas', 'GitHub API', 'GitHub Pages'],
        summary: 'The island you are exploring: an interactive map that turns four landmarks into a portfolio you can walk through.',
        story: [
            'The site under your feet: a hand-drawn island rendered on HTML5 canvas, with Gojo Satoru as the guide. Landmarks, paths and keyboard controls turn a set of portfolio sections into somewhere you can actually move through.',
            'It is deliberately framework-free — plain HTML, modular CSS and native ES modules served straight from GitHub Pages. A live GitHub API sync fills the Forge with every public repository; a curated fallback keeps the island complete when the network is not.',
            'The whole world recolours between a moonlit night coast and a sunlit one. That is not an inversion filter: the sky, sea, terrain, buildings, character contrast, particles and interface surfaces each have their own palette and transition into place.'
        ],
        highlights: [
            'Illustrated canvas island with four interactive landmarks.',
            'Click-to-walk, WASD / arrow movement and a teleport dash with afterimages.',
            'Live GitHub sync with a curated offline fallback and shareable hash routes.',
            'Two hand-tuned lighting moods, no build step, no framework.'
        ],
        demo: profile.site,
        note: 'You are standing on it. The source is public.'
    },
    {
        repo: 'Tic-Tac-Toe-Game',
        slug: 'tic-tac-toe',
        title: 'Tic-Tac-Toe AI',
        tagline: 'The smallest board with the largest decision tree.',
        category: 'lab',
        status: 'playable',
        year: '2026',
        emblem: 'grid',
        accent: '#ffd08a',
        accentSoft: '#ffeccb',
        stack: ['Python', 'Tkinter', 'Minimax', 'Game logic'],
        summary: 'A Tkinter Tic-Tac-Toe game with easy, medium and hard AI modes — hard runs minimax.',
        story: [
            'A desktop Tic-Tac-Toe game built with Python and Tkinter, with three difficulty levels. Easy picks a random empty cell, medium tries to win and then block, and hard runs a full minimax search — which makes it unbeatable.',
            'It was the first project where recursion stopped being an abstract idea and became a practical tool. A playable web version of the same logic lives in this dossier so you can test that claim without installing Python.'
        ],
        highlights: [
            'Minimax search for the unbeatable hard mode.',
            'Easy and medium modes with deliberately imperfect heuristics.',
            'Tkinter GUI with replay-friendly game flow.',
            'A live web version of the minimax opponent is embedded below.'
        ],
        demo: '#lab',
        lab: 'ttt',
        note: 'The original is a Tkinter desktop app; the dossier demo is a web port.'
    },
    {
        repo: 'wewa_project-login-page-',
        slug: 'wewa-login',
        title: 'Wewa Login',
        tagline: 'A scalable auth screen that never left the wire.',
        category: 'web',
        status: 'empty',
        year: '2026',
        emblem: 'key',
        accent: '#b9c9c0',
        accentSoft: '#e1ebe6',
        stack: ['HTML5', 'CSS3', 'JavaScript'],
        summary: 'A login and registration concept for a team project — currently an empty repository.',
        story: [
            'A login and registration concept for a team product, intended as a responsive, high-performance entry point. The repository is currently empty: the idea exists, the code does not.',
            'It stays on the island because this is an honest index, not a highlight reel. Not everything ships, and a portfolio that pretends otherwise is less useful to the person reading it.'
        ],
        highlights: [
            'Responsive two-panel authentication concept.',
            'Designed as the entry point for a larger team project.',
            'No source and no live demo — the repository is empty.',
            'Kept visible as part of a complete public index.'
        ],
        demo: '',
        note: 'Empty repository — listed for completeness, not as a shipped build.'
    },
    {
        repo: 'vacum-cleaner-gui',
        slug: 'vacuum-cleaner',
        title: 'Vacuum Cleaner Simulation',
        tagline: 'A robot with a battery, a room, and a plan.',
        category: 'lab',
        status: 'experiment',
        year: '2025',
        emblem: 'robot',
        accent: '#86d7e8',
        accentSoft: '#d5f0f7',
        stack: ['Python', 'Pygame', 'Simulation', 'Algorithms'],
        summary: 'A Python robot-vacuum simulation where battery capacity and room size drive the cleaning route.',
        story: [
            'A Python simulation of a robot vacuum cleaning a room. Battery capacity and room size drive the route: the robot explores, cleans what it can reach, and eventually runs out of charge. Pygame provides the visual layer.',
            'The fun part was making the robot look like it had a plan even when it was following simple rules. It is a small experiment in emergent behaviour, not a robotics stack.'
        ],
        highlights: [
            'Grid-based room with dirt, obstacles and movement rules.',
            'Battery-aware cleaning decisions and route coverage.',
            'Pygame visualisation of the room and robot.',
            'Deliberately small, single-file experiment.'
        ],
        demo: '',
        note: 'Desktop Python simulation — run locally.'
    },
    {
        repo: 'yassen2005',
        slug: 'github-profile',
        title: 'GitHub Profile',
        tagline: 'The front door to the repositories.',
        category: 'archive',
        status: 'profile',
        year: '2023',
        emblem: 'id',
        accent: '#d8bd91',
        accentSoft: '#efe1c8',
        stack: ['Markdown'],
        summary: 'The special profile repository behind github.com/yassen2005.',
        story: [
            'The special GitHub profile repository — the README that greets anyone landing on github.com/yassen2005. It is a small piece of infrastructure rather than a product.',
            'It stays on the island because it is part of the public footprint: the first thing a recruiter or collaborator sees before opening any of the projects above.'
        ],
        highlights: [
            'Profile README rendered on the GitHub account page.',
            'A short introduction and a pointer to the rest of the work.',
            'Markdown only — no build or deployment.',
            'The front door to every other project here.'
        ],
        demo: '',
        note: 'Profile repository, best viewed on GitHub.'
    },
    {
        repo: 'yassen',
        slug: 'yassen',
        title: 'yassen',
        tagline: 'A hello to the family.',
        category: 'archive',
        status: 'empty',
        year: '2023',
        emblem: 'archive',
        accent: '#aebfbc',
        accentSoft: '#dfe9e7',
        stack: ['Markdown'],
        summary: 'The first repository on the account: a README that says “heelo my family”.',
        story: [
            'An early repository with a README that simply says “heelo my family”. It is the oldest public artefact on the account, created in December 2023.',
            'It stays in the index because deleting history is cheating — and because it is a nice reminder of where this island started.'
        ],
        highlights: [
            'Created in December 2023 — the first public repo.',
            'One README, no code, no build.',
            'A timestamp of the beginning.',
            'Included because the index is complete, not curated for polish.'
        ],
        demo: '',
        note: 'README-only repository.'
    }
];

/* Extra palette for repositories that appear later and are not curated yet. */
export const fallbackAccents = [
    ['#8fd3c4', '#d8f2ea'],
    ['#7fc7ec', '#d4ecfb'],
    ['#ff9d7a', '#ffdacd'],
    ['#ffc874', '#ffe7bd'],
    ['#a8d08d', '#dcefc9']
];

export function createProjectFromRepo(repo, index = 0) {
    const name = repo.name || 'repository';
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'node-' + index;
    const title = name.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Untitled landmark';
    const palette = fallbackAccents[index % fallbackAccents.length];

    return {
        repo: name,
        slug,
        title,
        tagline: repo.description || 'A public repository on the island.',
        category: 'archive',
        status: 'repo',
        year: repo.created_at ? String(new Date(repo.created_at).getFullYear()) : '—',
        emblem: 'node',
        accent: palette[0],
        accentSoft: palette[1],
        stack: repo.language ? [repo.language] : ['Unknown'],
        summary: repo.description || 'A public repository pulled live from the GitHub API.',
        story: [
            repo.description || 'This repository was pulled live from the GitHub API and has no curated story yet.',
            'It appears in the Forge automatically so the island always reflects the full public account, not just the projects that were hand-picked.'
        ],
        highlights: [
            repo.language ? 'Primary language: ' + repo.language + '.' : 'Language not detected.',
            'Pulled live from github.com/yassen2005.',
            'No curated notes yet — open the repository for the source.'
        ],
        demo: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : '',
        note: 'Auto-generated entry from the live GitHub index.'
    };
}

/* Six Eyes Archive content. */
export const skillGroups = [
    {
        id: 'web',
        label: '01 / SURFACE',
        title: 'Front end & interfaces',
        description: 'Layouts that hold up on a phone, interactions that explain themselves, and motion with a reason.',
        chips: ['HTML5', 'CSS3', 'JavaScript', 'Responsive layout', 'Canvas', 'UI patterns'],
        repos: ['portfolio', 'Gym_website', 'wewa_project-login-page-']
    },
    {
        id: 'backend',
        label: '02 / STRUCTURE',
        title: 'Backend & data',
        description: 'Layered services, clear dependency direction, and databases that are treated as part of the design.',
        chips: ['Node.js', 'Express', 'ASP.NET Core', 'C#', 'EF Core', 'Java', 'SQL Server', 'JDBC'],
        repos: ['E-commerse-Project-', 'library_system']
    },
    {
        id: 'data',
        label: '03 / PATTERN',
        title: 'Machine learning & data',
        description: 'From messy notebooks to honest evaluation: cleaning, feature engineering, comparison and explanation.',
        chips: ['Python', 'pandas', 'scikit-learn', 'XGBoost', 'LightGBM', 'TF-IDF', 'SMOTE', 'PCA', 'Jupyter'],
        repos: ['global_cancer_patient', 'NLP_spam_detector', 'network_intrusion_detection']
    },
    {
        id: 'tools',
        label: '04 / KIT',
        title: 'Tools & experiments',
        description: 'Small systems that make an idea tangible — games, simulations and the tooling around them.',
        chips: ['Git', 'GitHub', 'VS Code', 'Tkinter', 'Pygame', 'Flask', 'JUnit', 'Ant', 'GitHub Pages'],
        repos: ['Tic-Tac-Toe-Game', 'vacum-cleaner-gui']
    }
];

export const milestones = [
    { year: '2023', title: 'First signal', text: 'The account opens with two small repositories — “heelo my family” and the profile README. Everything else grows from here.', repo: 'yassen' },
    { year: '2025', title: 'Behaviour on a grid', text: 'A Pygame vacuum simulation explores battery-aware routes: simple rules producing something that looks like a plan.', repo: 'vacum-cleaner-gui' },
    { year: '2026 / 01', title: 'Data becomes a discipline', text: 'Cancer trends, spam and smishing, and network intrusion studies push from notebooks into evaluation, APIs and reports.', repo: 'global_cancer_patient' },
    { year: '2026 / 02', title: 'Full-stack structure', text: 'A layered .NET marketplace and a Java/SQL library system focus on boundaries, persistence and clean CRUD workflows.', repo: 'library_system' },
    { year: '2026 / 03', title: 'The island', text: 'All twelve repositories are gathered into a walkable canvas world with live GitHub sync and two lighting moods.', repo: 'portfolio' }
];
