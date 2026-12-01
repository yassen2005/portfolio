/* ============================================================
   SIGNAL ATLAS — curated identity layer
   GitHub gives us the hard facts (language, dates, stars).
   This file gives every node its story, palette and emblem.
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

/* Order here is the curated order of the atlas. */
export const projects = [
    {
        repo: 'library_system',
        slug: 'library-system',
        title: 'Library Management System',
        tagline: 'A desktop lending desk with a real database behind it.',
        category: 'systems',
        status: 'shipped',
        year: '2026',
        emblem: 'book',
        accent: '#9b8cff',
        accentSoft: '#d7d0ff',
        stack: ['Java 8', 'Swing', 'SQL Server', 'JDBC', 'JUnit', 'Ant'],
        summary: 'A Java Swing application for running a small library — accounts, books, lending and returns, backed by SQL Server.',
        story: [
            'A Java Swing desktop application for running a small library: accounts, book records, lending and returns, backed by Microsoft SQL Server. It was built as a complete CRUD workflow rather than a console exercise — every action runs through a single JDBC configuration layer and prepared statements.',
            'The project also became an exercise in keeping credentials out of source control: database details live in db.properties or environment variables, and the database login is created with only the permissions it needs.'
        ],
        highlights: [
            'Login and registration with validation and clear error dialogs.',
            'Create, search, update and delete books; borrow and return actions flip availability.',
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
        tagline: 'Intrusion detection on CICIDS2017, built to survive imbalance.',
        category: 'ai',
        status: 'study',
        year: '2026',
        emblem: 'shield',
        accent: '#6fd6ff',
        accentSoft: '#c4f0ff',
        stack: ['Python', 'LightGBM', 'scikit-learn', 'PCA', 'SMOTE', 'Flask'],
        summary: 'A machine-learning intrusion-detection study on CICIDS2017, with a Flask prediction API and a browser GUI.',
        story: [
            'Sentinel X-1 is an end-to-end network intrusion detection study built on the CICIDS2017 dataset. The notebook handles heavy class imbalance carefully — random undersampling plus SMOTE applied only to the training split — before comparing tree-based models on the cleaned feature set.',
            'The work ships with more than just a notebook: a Flask API loads the trained artifacts and serves predictions to a browser GUI, and the repo includes the full report, presentation and evaluation figures.'
        ],
        highlights: [
            'Leakage-aware split with RUS + SMOTE applied to training data only.',
            'PCA and SelectKBest used to test dimensionality reduction against full features.',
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
        accent: '#ff9f7d',
        accentSoft: '#ffd6c7',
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
        tagline: 'Ten years of cancer data, run through a regression lens.',
        category: 'ai',
        status: 'study',
        year: '2026',
        emblem: 'cell',
        accent: '#ffbe6b',
        accentSoft: '#ffe6b8',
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
        accent: '#ff8ab8',
        accentSoft: '#ffd0e2',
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
        accent: '#a5e87a',
        accentSoft: '#d9ffc2',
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
        slug: 'signal-atlas',
        title: 'This Portfolio',
        tagline: 'A neural atlas, hand-built and API-fed.',
        category: 'web',
        status: 'live',
        year: '2026',
        emblem: 'browser',
        accent: '#b78bff',
        accentSoft: '#e4d6ff',
        stack: ['HTML5', 'CSS3', 'JavaScript', 'Canvas', 'GitHub API', 'GitHub Pages'],
        summary: 'The site you are reading: a violet signal atlas that maps public repositories and opens each one as a dossier.',
        story: [
            'The site you are reading — a violet “signal atlas” that pulls my public repositories from the GitHub API, plots them as nodes, and opens each one as a full dossier. It is intentionally framework-free: plain HTML, CSS and ES modules, served straight from GitHub Pages.',
            'Everything is progressive: curated context keeps the index useful if the API is rate-limited, hash routing makes every dossier shareable without a server, and reduced-motion preferences switch off the canvas and page animations.'
        ],
        highlights: [
            'Live GitHub repository sync with a curated offline fallback.',
            'Hash-routed project dossiers with deep links and keyboard support.',
            'Canvas neural map, command palette and per-project visual identities.',
            'No build step, no framework, deployed on GitHub Pages.'
        ],
        demo: profile.site,
        note: 'You are here. The source is public.'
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
        accent: '#78f0c4',
        accentSoft: '#c7ffea',
        stack: ['Python', 'Tkinter', 'Minimax', 'Game logic'],
        summary: 'A Tkinter Tic-Tac-Toe game with easy, medium and hard AI modes — hard runs minimax.',
        story: [
            'A desktop Tic-Tac-Toe game built with Python and Tkinter, with three difficulty levels. Easy picks a random empty cell, medium tries to win and then block, and hard runs a full minimax search — which makes it unbeatable.',
            'It was the first project where recursion stopped being an abstract idea and became a practical tool. A playable web version of the same logic lives in this dossier so you can test that claim without installing Python.'
        ],
        highlights: [
            'Minimax search for the unbeatable hard mode.',
            'Easy and medium modes with deliberately imperfect heuristics.',
            'Tkinter GUI with score-free, replay-friendly game flow.',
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
        accent: '#ffd166',
        accentSoft: '#ffefbd',
        stack: ['HTML5', 'CSS3', 'JavaScript'],
        summary: 'A login and registration concept for a team project — currently an empty repository.',
        story: [
            'A login and registration concept for a team product, intended as a responsive, high-performance entry point. The repository is currently empty: the idea exists, the code does not.',
            'It stays in the atlas because this is an honest index, not a highlight reel. Not everything ships, and a portfolio that pretends otherwise is less useful to the person reading it.'
        ],
        highlights: [
            'Responsive two-panel authentication concept.',
            'Designed as the entry point for a larger team project.',
            'No source and no live demo — the repository is empty.',
            'Kept visible as part of an honest public index.'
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
        accent: '#6ee7ff',
        accentSoft: '#c8f7ff',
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
        accent: '#c7a9ff',
        accentSoft: '#eee2ff',
        stack: ['Markdown'],
        summary: 'The special profile repository behind github.com/yassen2005.',
        story: [
            'The special GitHub profile repository — the README that greets anyone landing on github.com/yassen2005. It is a small piece of infrastructure rather than a product.',
            'It stays in the atlas because it is part of the public footprint: the first thing a recruiter or collaborator sees before opening any of the projects above.'
        ],
        highlights: [
            'Profile README rendered on the GitHub account page.',
            'A short introduction and a pointer to the rest of the work.',
            'Markdown only — no build or deployment.',
            'The front door to every other node in this atlas.'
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
        accent: '#b0a4c8',
        accentSoft: '#e4dff0',
        stack: ['Markdown'],
        summary: 'The first repository on the account: a README that says “heelo my family”.',
        story: [
            'An early repository with a README that simply says “heelo my family”. It is the oldest public artefact on the account, created in December 2023.',
            'It stays in the index because deleting history is cheating — and because it is a nice reminder of where this started.'
        ],
        highlights: [
            'Created in December 2023 — the first public repo.',
            'One README, no code, no build.',
            'A timestamp of the beginning.',
            'Included because the atlas is complete, not curated for polish.'
        ],
        demo: '',
        note: 'README-only repository.'
    }
];

/* Extra palette for repositories that appear later and are not curated yet. */
export const fallbackAccents = [
    ['#9b8cff', '#d7d0ff'],
    ['#6fd6ff', '#c4f0ff'],
    ['#ff9f7d', '#ffd6c7'],
    ['#78f0c4', '#c7ffea'],
    ['#ff8ab8', '#ffd0e2']
];

export function createProjectFromRepo(repo, index = 0) {
    const name = repo.name || 'repository';
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'node-' + index;
    const title = name.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Untitled node';
    const palette = fallbackAccents[index % fallbackAccents.length];

    return {
        repo: name,
        slug,
        title,
        tagline: repo.description || 'A public repository on the atlas.',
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
            'It appears here automatically so the atlas always reflects the full public account, not just the projects that were hand-picked.'
        ],
        highlights: [
            repo.language ? 'Primary language: ' + repo.language + '.' : 'Language not detected.',
            'Pulled live from github.com/yassen2005.',
            'No curated notes yet — open the repository for the source.'
        ],
        demo: '',
        note: 'Auto-generated node from the live GitHub index.'
    };
}
