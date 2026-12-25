/* Every fact on the site lives here, in English and in French, and every fact comes from the CV, the official study plan or her GitHub repositories. */

export const person = {
  email: 'sghairiwafa9@gmail.com',
  github: 'https://github.com/wafasghairi',
  sonede: 'https://github.com/wafasghairi/sonede-bi',
  cv: `${import.meta.env.BASE_URL}Wafa-Sghairi-CV.pdf`,
};

export const sections = ['home', 'about', 'skills', 'projects', 'experience', 'qualifications', 'contact'] as const;

export type Step = { name: string; figure: string; detail: string };
/* `usedIn` is a project id, only set where the CV names the skill inside that project. */
export type Skill = { name: string; usedIn?: string; note?: string };
type SkillGroup = { group: string; items: Skill[] };
type OtherProject = { id: string; name: string; text: string; role: string; tech: string[]; live?: string; code?: string };
type Entry = { when: string; title: string; place: string; points: string[] };

const en = {
  title: 'Wafa Sghairi, Business Intelligence student',
  description: 'Portfolio of Wafa Sghairi, a third-year Business Intelligence student in Tunis working with data warehouses, Power BI and Odoo ERP.',
  headline: 'Business Intelligence student',
  intro:
    'From data analysis to software development, I design digital solutions that meet real business needs. My training brings together data and AI, software development, ERP and management, networks and security.',
  nav: { home: 'Home', about: 'About', skills: 'Skills', projects: 'Projects', experience: 'Experience', qualifications: 'Education', contact: 'Contact' },
  ui: {
    skip: 'Skip to content', mainNav: 'Main', introduction: 'Introduction', openMenu: 'Open menu', closeMenu: 'Close menu',
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode', top: 'Back to top',
    viewCv: 'View CV', explore: 'Explore projects', github: 'GitHub profile', mail: 'Send an email',
  },
  portrait: 'Illustrated portrait of a young woman in a patterned grey hijab, resting her chin on her hand behind an HP Victus laptop. Her eyes follow the cursor.',
  /* Fields of the degree, from the official study plan. Two lines per book spine. */
  hello: 'Hi!',
  books: [['Data', 'and BI'], ['Statistics', 'and AI'], ['ERP and', 'management'], ['Software', 'development'], ['Networks', 'and security']],
  about: {
    heading: 'From raw data to a decision, with every check in between.',
    text: [
      "I am in the third year of a Business Intelligence degree at FSEGT, University of Tunis El Manar. It combines data and statistics, software development, and management.",
      'I am rigorous about data quality. In the SONEDE BI project, every rejected row has a documented reason and the figures were reconciled between staging and warehouse.',
      'I also founded RICORDI, a business that prints and sells personalised photo products. I manage its orders, purchasing and customer relations, and led a team of five on its Odoo ERP deployment.',
    ],
    facts: [
      ['Based in', 'Tunis, Tunisia'],
      ['Focus', 'Business intelligence, data warehousing, ERP and entrepreneurship'],
      ['Strengths', 'Leadership, Teamwork, Rigour, Entrepreneurial mindset, Communication, Discipline, Time management'],
      ['Outside work', 'Competitive karate and physical preparation'],
    ],
  },
  skillsHeading: 'Skills',
  skillsHint: 'Select an outlined skill to see the project where I used it.',
  usedIn: (skill: string) => `${skill} was used in`,
  skills: [
    {
      group: 'BI and data warehousing',
      items: [
        { name: 'Power BI', usedIn: 'sonede' }, { name: 'DAX', usedIn: 'sonede' }, { name: 'SSIS', usedIn: 'sonede' },
        { name: 'SSAS (tabular)', usedIn: 'sonede' }, { name: 'Dimensional modelling', usedIn: 'sonede' },
        { name: 'ETL', usedIn: 'sonede' }, { name: 'KPIs', usedIn: 'sonede' }, { name: 'Talend', note: 'currently learning' },
      ],
    },
    {
      group: 'Databases',
      items: [
        { name: 'SQL Server', usedIn: 'sonede' }, { name: 'SQL' }, { name: 'PostgreSQL', usedIn: 'fitzone' },
        { name: 'MySQL' }, { name: 'Oracle' }, { name: 'MongoDB' },
      ],
    },
    {
      group: 'ERP',
      items: [
        { name: 'Odoo 20 Enterprise', usedIn: 'ricordi' }, { name: 'Odoo Studio', usedIn: 'ricordi' }, { name: 'CRM', usedIn: 'ricordi' },
        { name: 'Sales', usedIn: 'ricordi' }, { name: 'Purchasing', usedIn: 'ricordi' }, { name: 'Inventory', usedIn: 'ricordi' },
        { name: 'Manufacturing', usedIn: 'ricordi' }, { name: 'Accounting', usedIn: 'ricordi' },
      ],
    },
    {
      group: 'Programming',
      items: [
        { name: 'Python' }, { name: 'Java', usedIn: 'sos' }, { name: 'C' }, { name: 'JavaScript', usedIn: 'cyberquest' },
        { name: 'TypeScript', usedIn: 'my-world' }, { name: 'HTML', usedIn: 'designer' }, { name: 'CSS', usedIn: 'designer' },
      ],
    },
    {
      group: 'Networks and systems',
      items: [
        { name: 'Networking fundamentals' }, { name: 'Operating systems' }, { name: 'IT security' },
        { name: 'Virtualisation', usedIn: 'duel' },
      ],
    },
    {
      group: 'Methods',
      items: [
        { name: 'UML' }, { name: 'BPMN 2.0', usedIn: 'ricordi' }, { name: 'Project management' }, { name: 'Operations research' },
      ],
    },
    {
      group: 'Tools',
      items: [
        { name: 'SSMS' }, { name: 'Advanced Excel' }, { name: 'Oracle SQL Developer' }, { name: 'bpmn.io' },
        { name: 'Git and GitHub' }, { name: 'Docker', usedIn: 'duel' }, { name: 'Android Studio' }, { name: 'VS Code' },
      ],
    },
  ] as SkillGroup[],
  projectsHeading: 'Projects',
  projectsHint: 'Two of them are shown as the process they follow. Select a stage to see what happened there.',
  stages: (name: string) => `Stages of ${name}`,
  openLive: 'Open it',
  viewCode: 'View code',
  visitGithub: 'Visit my GitHub',
  sonede: {
    id: 'sonede',
    name: 'SONEDE BI',
    subtitle: 'A decision-support system for drinking water',
    date: 'Nov to Dec 2026',
    role: 'Worked in a team of 10 on the full chain, from staging to dashboard.',
    tech: ['SQL Server', 'SSIS', 'SSAS', 'DAX', 'Power BI'],
    steps: [
      { name: 'Sources', figure: '41 files', detail: 'Profiled 41 open-data files published by ONAGRI and data.gov.tn.' },
      { name: 'Cleaning', figure: '16 rules', detail: 'Recorded 86 anomalies and handled them with 16 cleaning rules.' },
      { name: 'ETL', figure: '5,306 rows', detail: 'A replayable SSIS pipeline with staging, typing, lookups, an execution log and a reject table. Of 5,306 rows extracted, 79 were rejected, each with a documented reason.' },
      { name: 'Warehouse', figure: '9 facts', detail: 'A constellation schema with 9 fact tables and 6 dimensions.' },
      { name: 'Model', figure: '45 measures', detail: 'An SSAS tabular model with 45 DAX measures.' },
      { name: 'Dashboard', figure: '15 KPIs', detail: 'KPIs tied to 5 strategic priorities, among them network efficiency, losses, demand and quality, shown in a 5-page Power BI dashboard. Figures are reconciled between staging and warehouse.' },
    ] as Step[],
  },
  ricordi: {
    id: 'ricordi',
    name: 'RICORDI',
    subtitle: 'An Odoo 20 ERP deployment with BI and agentic AI',
    date: 'Nov to Dec 2026',
    role: 'Led a team of 5, and was responsible for accounting and AI.',
    tech: ['Odoo 20 Enterprise', 'Odoo Studio', 'BPMN 2.0'],
    steps: [
      { name: 'CRM', figure: 'Lead', detail: 'A personalised order starts as a CRM lead. From there it is tracked across 11 Odoo applications.' },
      { name: 'Sales', figure: 'Order', detail: 'The lead becomes a sales order, with purchasing handled in the same system.' },
      { name: 'Stock', figure: '2 warehouses', detail: 'Inventory is managed across two warehouses.' },
      { name: 'Production', figure: 'Bills of materials', detail: 'Manufacturing runs on bills of materials. A Studio app tracks production and calculates material cost.' },
      { name: 'Delivery', figure: 'Invoice', detail: 'The order is delivered and invoiced.' },
      { name: 'Payment', figure: 'Reconciled', detail: 'Cash and bank journals are set up, and the payment is matched through bank reconciliation.' },
    ] as Step[],
    extras: [
      'Designed AI agents, a copilot and an invoicing auditor, then tested and corrected them on real cases.',
      'Built BI dashboards for revenue by product, stock and pipeline.',
      'Mapped the business processes in BPMN.',
    ],
  },
  otherProjects: [
    {
      id: 'cyberquest',
      name: 'CyberQuest',
      text: 'A browser game that teaches cybersecurity from zero. The player joins a fictional company\'s security team and works through eight worlds of simulated labs, from networking and Linux to SQL and incident response.',
      role: 'Browser game',
      tech: ['JavaScript', 'HTML', 'CSS'],
      live: 'https://wafasghairi.github.io/cyberquest/',
      code: 'https://github.com/wafasghairi/cyberquest',
    },
    {
      id: 'my-world',
      name: 'My World',
      text: 'A learning adventure for children of about eight, in Arabic, French and English. Each child creates a teacher and explores eight islands with it.',
      role: 'Educational web app',
      tech: ['React', 'TypeScript'],
      live: 'https://wafasghairi.github.io/my-world/',
      code: 'https://github.com/wafasghairi/my-world',
    },
    {
      id: 'louage',
      name: 'Louage!',
      text: 'An anime-style game about three friends crossing Tunisia by louage. I added the FSEGT exam, a chapter three friends can play online, and the music for the rides.',
      role: 'Contribution to a team project',
      tech: ['JavaScript'],
      live: 'https://bensalemfatma.github.io/louage-game/',
      code: 'https://github.com/wafasghairi/louage-game',
    },
    {
      id: 'designer',
      name: 'Product designer portfolio',
      text: 'An animated portfolio for a product design student, in French and English. Objects can be picked up and thrown, and a leather bag unfolds into a jacket on scroll.',
      role: 'Freelance work',
      tech: ['HTML', 'CSS', 'JavaScript'],
      live: 'https://product-designer-sousse.vercel.app/',
      code: 'https://github.com/wafasghairi/product-designer-portfolio',
    },
    {
      id: 'sos',
      name: 'SOS Intervention',
      text: 'A directory of experts for home emergencies. It filters by trade and availability, sorts by GPS distance and shows everyone on a map.',
      role: 'Android app, team of 3',
      tech: ['Android', 'Java', 'Google Maps'],
      code: 'https://github.com/wafasghairi/-SOS-Intervention',
    },
    {
      id: 'douane',
      name: 'Douane Temporelle',
      text: 'A customs desk for time travellers. It registers them, validates their tickets and detects paradox risks, with an AI chatbot as the customs agent.',
      role: 'Android app, done in a pair',
      tech: ['Android', 'Java'],
      code: 'https://github.com/wafasghairi/Douane-Temporelle',
    },
    {
      id: 'duel',
      name: 'Le Duel des Infrastructures',
      text: 'A cloud computing study comparing virtual machines and containers on resources, security and scalability, with a demonstration of a containerised deployment.',
      role: 'Done in a pair, 2026',
      tech: ['Docker', 'Virtualisation'],
    },
    {
      id: 'fitzone',
      name: 'FitZone',
      text: 'A migration from Firebase to a normalised, indexed relational schema in PostgreSQL.',
      role: 'Database migration',
      tech: ['React', 'Node.js', 'PostgreSQL'],
    },
  ] as OtherProject[],
  timelineHeading: 'Experience',
  timeline: [
    {
      when: '2025 to today', title: 'Founder, RICORDI (Ricordi.tn)', place: 'Printing and sale of personalised photo products',
      points: ['Managing orders, purchasing and customer relations.', 'Assessed how the business was organised and moved it from Excel tracking to an ERP.'],
    },
    {
      when: '2026', title: 'Sports coach', place: '',
      points: ['Group classes, private coaching and physical preparation for athletes.', 'Personalised programmes and progress tracking.'],
    },
  ] as Entry[],
  education: {
    heading: 'Education',
    degrees: [
      { when: '2024 to today', name: "Bachelor's degree (Licence) in Business Intelligence", detail: 'Business Computing. Third year in progress.', place: 'FSEGT, Faculty of Economics and Management of Tunis, University of Tunis El Manar' },
      { when: '2023', name: 'Baccalaureate, Mathematics section', detail: '', place: 'Lycée Borj Cedria' },
    ],
    languages: 'Languages',
  },
  languages: [
    { name: 'Arabic', level: 'Native language' },
    { name: 'French', level: 'B2' },
    { name: 'English', level: 'B2, professional communication' },
  ],
  contact: {
    heading: "Let's work together",
    text: 'I am open to professional opportunities, projects and collaborations in data, web and mobile development, and ERP. I work in Arabic, French and English.',
    copy: 'Copy email', copied: 'Email address copied', blocked: 'Copying is blocked here. Select the address above instead.', download: 'Download CV',
  },
};

const fr: typeof en = {
  title: 'Wafa Sghairi, étudiante en Business Intelligence',
  description: 'Portfolio de Wafa Sghairi, étudiante en 3e année de Business Intelligence à Tunis : entrepôts de données, Power BI et ERP Odoo.',
  headline: 'Étudiante en Business Intelligence',
  intro:
    "De l'analyse de données au développement logiciel, je conçois des solutions numériques qui répondent à de vrais besoins métier. Ma formation réunit données et IA, développement logiciel, ERP et gestion, réseaux et sécurité.",
  nav: { home: 'Accueil', about: 'À propos', skills: 'Compétences', projects: 'Projets', experience: 'Expérience', qualifications: 'Formation', contact: 'Contact' },
  ui: {
    skip: 'Aller au contenu', mainNav: 'Navigation principale', introduction: 'Présentation', openMenu: 'Ouvrir le menu', closeMenu: 'Fermer le menu',
    toLight: 'Passer en mode clair', toDark: 'Passer en mode sombre', top: 'Retour en haut',
    viewCv: 'Voir le CV', explore: 'Voir mes projets', github: 'Profil GitHub', mail: 'Envoyer un e-mail',
  },
  portrait: "Portrait illustré d'une jeune femme au hijab gris à motifs, le menton posé sur la main derrière un ordinateur HP Victus. Son regard suit le curseur.",
  hello: 'Bonjour !',
  books: [['Données et', 'décisionnel'], ['Statistiques', 'et IA'], ['ERP et', 'gestion'], ['Développement', 'logiciel'], ['Réseaux et', 'sécurité']],
  about: {
    heading: 'De la donnée brute à la décision, chaque étape vérifiée.',
    text: [
      "Je suis en 3e année de licence en Business Intelligence à la FSEGT, Université de Tunis El Manar. Ma formation associe données et statistiques, développement logiciel et gestion.",
      'Je suis rigoureuse sur la qualité des données. Dans le projet SONEDE BI, chaque ligne rejetée est justifiée et les chiffres sont réconciliés entre le staging et l\'entrepôt.',
      "J'ai aussi fondé RICORDI, une activité d'impression et de vente de produits photo personnalisés. Je gère les commandes, les achats et la relation client, et j'ai dirigé une équipe de cinq personnes pour le déploiement de son ERP Odoo.",
    ],
    facts: [
      ['Localisation', 'Tunis, Tunisie'],
      ['Domaines', 'Business intelligence, entrepôts de données, ERP et entrepreneuriat'],
      ['Savoir-être', "Leadership, travail en équipe, rigueur, esprit d'entreprise, communication, discipline, gestion du temps"],
      ["Centres d'intérêt", 'Karaté en compétition et préparation physique'],
    ],
  },
  skillsHeading: 'Compétences',
  skillsHint: "Choisissez une compétence encadrée pour voir le projet où je l'ai utilisée.",
  usedIn: (skill) => `${skill}, utilisé dans le projet`,
  skills: [
    {
      group: 'BI et entrepôts de données',
      items: [
        { name: 'Power BI', usedIn: 'sonede' }, { name: 'DAX', usedIn: 'sonede' }, { name: 'SSIS', usedIn: 'sonede' },
        { name: 'SSAS (tabulaire)', usedIn: 'sonede' }, { name: 'Modélisation dimensionnelle', usedIn: 'sonede' },
        { name: 'ETL', usedIn: 'sonede' }, { name: 'KPI', usedIn: 'sonede' }, { name: 'Talend', note: 'en cours' },
      ],
    },
    {
      group: 'Bases de données',
      items: [
        { name: 'SQL Server', usedIn: 'sonede' }, { name: 'SQL' }, { name: 'PostgreSQL', usedIn: 'fitzone' },
        { name: 'MySQL' }, { name: 'Oracle' }, { name: 'MongoDB' },
      ],
    },
    {
      group: 'ERP',
      items: [
        { name: 'Odoo 20 Entreprise', usedIn: 'ricordi' }, { name: 'Odoo Studio', usedIn: 'ricordi' }, { name: 'CRM', usedIn: 'ricordi' },
        { name: 'Ventes', usedIn: 'ricordi' }, { name: 'Achats', usedIn: 'ricordi' }, { name: 'Stock', usedIn: 'ricordi' },
        { name: 'Fabrication', usedIn: 'ricordi' }, { name: 'Comptabilité', usedIn: 'ricordi' },
      ],
    },
    {
      group: 'Programmation',
      items: [
        { name: 'Python' }, { name: 'Java', usedIn: 'sos' }, { name: 'C' }, { name: 'JavaScript', usedIn: 'cyberquest' },
        { name: 'TypeScript', usedIn: 'my-world' }, { name: 'HTML', usedIn: 'designer' }, { name: 'CSS', usedIn: 'designer' },
      ],
    },
    {
      group: 'Réseaux et systèmes',
      items: [
        { name: 'Fondamentaux des réseaux' }, { name: "Systèmes d'exploitation" }, { name: 'Sécurité IT' },
        { name: 'Virtualisation', usedIn: 'duel' },
      ],
    },
    {
      group: 'Méthodes',
      items: [
        { name: 'UML' }, { name: 'BPMN 2.0', usedIn: 'ricordi' }, { name: 'Gestion de projet' }, { name: 'Recherche opérationnelle' },
      ],
    },
    {
      group: 'Outils',
      items: [
        { name: 'SSMS' }, { name: 'Excel avancé' }, { name: 'Oracle SQL Developer' }, { name: 'bpmn.io' },
        { name: 'Git et GitHub' }, { name: 'Docker', usedIn: 'duel' }, { name: 'Android Studio' }, { name: 'VS Code' },
      ],
    },
  ],
  projectsHeading: 'Projets',
  projectsHint: "Deux d'entre eux sont présentés étape par étape. Choisissez une étape pour voir ce qui s'y passe.",
  stages: (name) => `Étapes de ${name}`,
  openLive: 'Ouvrir',
  viewCode: 'Voir le code',
  visitGithub: 'Voir mon GitHub',
  sonede: {
    id: 'sonede',
    name: 'SONEDE BI',
    subtitle: "Système décisionnel de l'eau potable",
    date: 'Nov. à déc. 2026',
    role: 'Projet en équipe de 10, sur toute la chaîne, du staging au tableau de bord.',
    tech: ['SQL Server', 'SSIS', 'SSAS', 'DAX', 'Power BI'],
    steps: [
      { name: 'Sources', figure: '41 fichiers', detail: 'Profilage de 41 fichiers open data publiés par ONAGRI et data.gov.tn.' },
      { name: 'Nettoyage', figure: '16 règles', detail: '86 anomalies recensées et traitées par 16 règles de nettoyage.' },
      { name: 'ETL', figure: '5 306 lignes', detail: "Chaîne SSIS rejouable avec staging, typage, lookups, journal d'exécution et table des rejets. Sur 5 306 lignes extraites, 79 rejets, tous justifiés." },
      { name: 'Entrepôt', figure: '9 faits', detail: 'Schéma en constellation avec 9 tables de faits et 6 dimensions.' },
      { name: 'Modèle', figure: '45 mesures', detail: 'Modèle tabulaire SSAS avec 45 mesures DAX.' },
      { name: 'Restitution', figure: '15 KPI', detail: 'KPI reliés à 5 orientations stratégiques, dont le rendement du réseau, les pertes, la demande et la qualité, restitués dans un tableau de bord Power BI de 5 pages. Les chiffres sont réconciliés entre staging et entrepôt.' },
    ],
  },
  ricordi: {
    id: 'ricordi',
    name: 'RICORDI',
    subtitle: "Déploiement de l'ERP Odoo 20 avec BI et IA agentique",
    date: 'Nov. à déc. 2026',
    role: "Cheffe d'une équipe de 5, responsable de la comptabilité et de l'IA.",
    tech: ['Odoo 20 Entreprise', 'Odoo Studio', 'BPMN 2.0'],
    steps: [
      { name: 'CRM', figure: 'Piste', detail: 'Une commande personnalisée commence par une piste CRM. Elle est ensuite suivie sur 11 applications Odoo.' },
      { name: 'Ventes', figure: 'Commande', detail: 'La piste devient une commande client, et les achats sont gérés dans le même système.' },
      { name: 'Stock', figure: '2 entrepôts', detail: 'Le stock est géré sur deux entrepôts.' },
      { name: 'Fabrication', figure: 'Nomenclatures', detail: 'La fabrication repose sur des nomenclatures. Une application Studio suit la production et calcule le coût matières.' },
      { name: 'Livraison', figure: 'Facture', detail: 'La commande est livrée puis facturée.' },
      { name: 'Paiement', figure: 'Lettré', detail: 'Les journaux caisse et banque sont en place, et le paiement est lettré grâce au rapprochement bancaire.' },
    ],
    extras: [
      "Conception d'agents IA, un copilote et un auditeur de facturation, testés et corrigés sur des cas réels.",
      "Tableaux de bord BI : chiffre d'affaires par produit, stock et pipeline.",
      'Cartographie BPMN des processus.',
    ],
  },
  otherProjects: [
    {
      id: 'cyberquest',
      name: 'CyberQuest',
      text: 'Un jeu dans le navigateur pour apprendre la cybersécurité à partir de zéro. On rejoint l\'équipe sécurité d\'une entreprise fictive et on traverse huit mondes de labs simulés, des réseaux et de Linux au SQL et à la réponse aux incidents.',
      role: 'Jeu web',
      tech: ['JavaScript', 'HTML', 'CSS'],
      live: 'https://wafasghairi.github.io/cyberquest/',
      code: 'https://github.com/wafasghairi/cyberquest',
    },
    {
      id: 'my-world',
      name: 'My World',
      text: 'Une aventure éducative pour les enfants d\'environ huit ans, en arabe, français et anglais. Chaque enfant crée son enseignant et explore huit îles avec lui.',
      role: 'Application web éducative',
      tech: ['React', 'TypeScript'],
      live: 'https://wafasghairi.github.io/my-world/',
      code: 'https://github.com/wafasghairi/my-world',
    },
    {
      id: 'louage',
      name: 'Louage!',
      text: 'Un jeu de style anime sur trois amies qui traversent la Tunisie en louage. J\'y ai ajouté l\'examen FSEGT, un chapitre jouable à trois en ligne, et la musique des trajets.',
      role: 'Contribution à un projet en équipe',
      tech: ['JavaScript'],
      live: 'https://bensalemfatma.github.io/louage-game/',
      code: 'https://github.com/wafasghairi/louage-game',
    },
    {
      id: 'designer',
      name: 'Portfolio de designer produit',
      text: 'Un portfolio animé pour une personne étudiante en design produit, en français et en anglais. Les objets s\'attrapent et se lancent, et un sac en cuir se déplie en veste au défilement.',
      role: 'Travail en freelance',
      tech: ['HTML', 'CSS', 'JavaScript'],
      live: 'https://product-designer-sousse.vercel.app/?lang=fr',
      code: 'https://github.com/wafasghairi/product-designer-portfolio',
    },
    {
      id: 'sos',
      name: 'SOS Intervention',
      text: 'Un annuaire d\'experts pour les urgences domestiques. Il filtre par métier et disponibilité, trie par distance GPS et affiche les intervenants sur une carte.',
      role: 'Application Android, équipe de 3',
      tech: ['Android', 'Java', 'Google Maps'],
      code: 'https://github.com/wafasghairi/-SOS-Intervention',
    },
    {
      id: 'douane',
      name: 'Douane Temporelle',
      text: 'Une douane pour voyageurs temporels. Elle les enregistre, valide leurs billets et détecte les risques de paradoxe, avec un chatbot IA dans le rôle du douanier.',
      role: 'Application Android, projet en binôme',
      tech: ['Android', 'Java'],
      code: 'https://github.com/wafasghairi/Douane-Temporelle',
    },
    {
      id: 'duel',
      name: 'Le Duel des Infrastructures',
      text: "Une étude de cloud computing qui compare machines virtuelles et conteneurs (ressources, sécurité, scalabilité), avec la démonstration d'un déploiement conteneurisé.",
      role: 'Projet en binôme, 2026',
      tech: ['Docker', 'Virtualisation'],
    },
    {
      id: 'fitzone',
      name: 'FitZone',
      text: 'Migration de Firebase vers un schéma relationnel PostgreSQL normalisé et indexé.',
      role: 'Migration de base de données',
      tech: ['React', 'Node.js', 'PostgreSQL'],
    },
  ],
  timelineHeading: 'Expérience',
  timeline: [
    {
      when: "2025 à aujourd'hui", title: 'Fondatrice, RICORDI (Ricordi.tn)', place: 'Impression et vente de produits photo personnalisés',
      points: ['Gestion des commandes, des achats et de la relation client.', "Diagnostic de l'organisation et passage d'un suivi Excel à un ERP."],
    },
    {
      when: '2026', title: 'Coach sportive', place: '',
      points: ["Cours collectifs, coaching privé et préparation physique d'athlètes.", 'Programmes personnalisés et suivi des progrès.'],
    },
  ],
  education: {
    heading: 'Formation',
    degrees: [
      { when: "2024 à aujourd'hui", name: 'Licence en Business Intelligence', detail: 'Mention Business Computing. 3e année en cours.', place: 'FSEGT, Faculté des Sciences Économiques et de Gestion de Tunis, Université de Tunis El Manar' },
      { when: '2023', name: 'Baccalauréat, section Mathématiques', detail: '', place: 'Lycée Borj Cedria' },
    ],
    languages: 'Langues',
  },
  languages: [
    { name: 'Arabe', level: 'Langue maternelle' },
    { name: 'Français', level: 'B2' },
    { name: 'Anglais', level: 'B2, communication professionnelle' },
  ],
  contact: {
    heading: 'Travaillons ensemble',
    text: 'Je suis ouverte aux opportunités professionnelles, aux projets et aux collaborations en data, développement web et mobile, et ERP. Je travaille en arabe, français et anglais.',
    copy: "Copier l'e-mail", copied: 'Adresse e-mail copiée', blocked: "La copie est bloquée ici. Sélectionnez l'adresse ci-dessus.", download: 'Télécharger le CV',
  },
};

export const content = { en, fr };
export type Lang = keyof typeof content;
export type Content = typeof en;
