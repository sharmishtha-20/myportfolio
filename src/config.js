// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE. Everything on the site comes from here.
//  Images go in  public/images/  and are written as "/images/photo.jpg"
//  Leave an image as "" and a coloured placeholder is drawn for you.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Sharmishtha Singh",            // top-left of the page
  initials: "SS",              // the big chrome letters (1–3 characters work best)
  signature: "Let's Align.",       // the glowing handwriting in the footer
  tagline: ["The world", "inside", "my heart"],
  year: "2027",
  pageTitle: "Sharmishtha Singh | Creative Developer",
  description: "Computer Science student and creative developer building web apps, dashboards and playful digital experiences.",
};

export const about = {
  heading: ["Heyy, I’m SHARMISHTHA", "CREATIVE DEVELOPER", "& TECHNOLOGY ENTHUSIAST"],
  paragraphs: [
    "I'm a Computer Science student and developer passionate about building meaningful digital experiences at the intersection of technology, creativity, and design.",
    "I explore AI, software development, and interactive web experiences, turning curious ideas into functional creations. I love experimenting with new technologies, pushing creative boundaries, and bringing imagination to life through code.",
  ],
  portrait: "/images/me-sticker-2.webp",                // a square-ish photo, e.g. "/images/me.png"
};

export const contact = {
  email: "sharmishthasingh9161@gmail.com",
  links: [
    { label: "Instagram", url: "https://www.instagram.com/_sharmishthaaaaa?evlk=eTVzbjY1bnJrczM4&utm_source=qr" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/sharmishtha-singh20/" },
    { label: "GitHub", url: "https://github.com/sharmishtha-20" },
  ],
};

// Each project opens its own page.
// PHOTOS: just drop them into the project's folder in  src/work/
//   e.g.  folder: "nsr"  →  src/work/nsr/
// Add as many as you like. They show when the project is opened, in name order
// (1.png, 2.png, 3.png…). The pictures on the home page stay as they are.
// Add  live: "https://…"  to show a "Visit site" button inside the page.
// Add  link: "https://…"  to send people to another site instead of the page.
export const projects = [
  {
    folder: "nsr",
    title: "NSR",
    live: "https://www.nsr.co.in/",
    year: "2026",
    role: "Portfolio website developer",
    text: "A portfolio website for an AI filmmaker and visual artist, turning creative requirements into a structured digital experience.",
    points: [
      "Created interactive content sections, visual galleries and navigation flows to organise and showcase the client’s creative work.",
      "Focused on responsive design, UI/UX principles, visual consistency and user-friendly interactions.",
    ],
  },
  {
    folder: "himalaya-insight",
    title: "HimalayaInsight",
    year: "",
    role: "Data dashboards",
    tools: "Tableau, Looker Studio",
    text: "Interactive dashboards that visualise key e-commerce metrics, pricing trends and category-level patterns for decision-makers.",
    points: [],
  },
  {
    folder: "sensibot",
    title: "Sensibot",
    live: "https://sensibot-frontend.vercel.app/",
    year: "",
    role: "AI-powered full-stack application",
    tools: "React.js, Python, FastAPI, MongoDB, Tailwind CSS",
    text: "A mental wellness check-in app. A friendly chatbot asks 10 guided questions, then shows simple wellbeing indicators and supportive suggestions. It is not a diagnosis.",
    points: [
      "Built as a full-stack web application with four modules: Authentication, Chat, Dashboard and Admin, using React.js with a reusable component-based architecture.",
      "Integrated React.js frontend components with FastAPI backend services and MongoDB to support API communication, data storage and application workflows.",
      "Implemented modular frontend functionality and backend integration, gaining hands-on experience in full-stack development, REST APIs and database management.",
    ],
  },
  {
    folder: "scope",
    title: "SCOPE",
    year: "",
    role: "Code similarity and complexity analysis tool",
    tools: "Python, Flask, SQLite, Abstract Syntax Tree (AST)",
    text: "A Python-based code analysis application that uses Abstract Syntax Trees to examine program structure and measure code similarity and complexity.",
    points: [
      "Implemented a Flask-based interface to connect the code analysis with user interactions and result presentation.",
      "Integrated SQLite for storing and retrieving analysis results, applying programming language concepts, code analysis techniques and database management.",
    ],
  },
];

// The stickers people can drag and throw. Add or remove skills freely;
// about 12–22 in total looks best. color = sticker, text = lettering.
export const toolkit = {
  heading: "Toolkit",
  groups: [
    { name: "Design", color: "#ff9fcf", text: "#111114", skills: ["Figma", "UI/UX", "Dashboard design"] },
    { name: "Frontend", color: "#33bbf8", text: "#111114", skills: ["React.js", "JavaScript", "Tailwind CSS", "HTML & CSS"] },
    { name: "Backend", color: "#111114", text: "#f6f6f6", skills: ["Python", "FastAPI", "REST APIs", "C++", "MongoDB", "MySQL", "Git"] },
    { name: "Data", color: "#d8f53c", text: "#111114", skills: ["SQL", "Pandas", "Excel", "Tableau", "Looker Studio", "Cohort analysis"] },
  ],
};

// The sideways gallery. ratio = width ÷ height of the picture.
// SIDE QUESTS: the sideways photo gallery.
// Rewrite any "caption" in your own words. Move a line up or down to change the order.
// "ratio" is the photo's width divided by its height. "alt" describes it for screen readers.
export const galleryTitle = "Side quests";
export const gallery = [
  { caption: "took the long way, for the view", image: "/images/side-quests/hills.webp", ratio: "0.75", alt: "Standing at a railing above green hills" },
  { caption: "my brain, on one page", image: "/images/side-quests/doodles.webp", ratio: "0.686", alt: "A notebook page full of small ink doodles" },
  { caption: "a little treat fixes most things", image: "/images/side-quests/coffee-date.webp", ratio: "0.75", alt: "Coffee in a red cup beside an almond pastry" },
  { caption: "caught the moon smiling", image: "/images/side-quests/moon.webp", ratio: "1", alt: "An orange crescent moon in a black sky" },
  { caption: "chanchal mann: a restless little heart", image: "/images/side-quests/chanchal-mann.webp", ratio: "1.366", alt: "Painted Hindi lettering that reads chanchal mann" },
  { caption: "a temple that floats on green", image: "/images/side-quests/river-temple.webp", ratio: "0.882", alt: "A red and gold temple on pillars over a green river" },
  { caption: "kisses, one step at a time", image: "/images/side-quests/kiss-socks.webp", ratio: "1", alt: "Silver sneakers with lipstick-print socks" },
  { caption: "ofc, i'm spiritual!", image: "/images/side-quests/aarti.webp", ratio: "0.75", alt: "Evening aarti with glowing umbrellas and smoke" },
  { caption: "i'm creative enough!", image: "/images/side-quests/spider-poster.webp", ratio: "1.376", alt: "Hand-painted comic poster: The Amazing Nishchal, Chapter 21" },
  { caption: "picked you some tiny flowers", image: "/images/side-quests/flowers.webp", ratio: "0.643", alt: "A hand holding small pink and orange flowers" },
  { caption: "i carry my own moon", image: "/images/side-quests/moon-tattoo.webp", ratio: "0.75", alt: "A crescent moon tattoo in red light" },
  { caption: "chai tastes better above the clouds", image: "/images/side-quests/chai.webp", ratio: "1", alt: "A glass of chai on a railing above a valley" },
  { caption: "she dances, i draw", image: "/images/side-quests/dandiya-drawing.webp", ratio: "0.677", alt: "Ink drawing of a dandiya dancer framed by a mandala" },
  { caption: "fell for every little dome", image: "/images/side-quests/lucknow.webp", ratio: "1.2", alt: "View over Bara Imambara and its gardens, Lucknow" },
  { caption: "three coffees, zero regrets", image: "/images/side-quests/coffee-trio.webp", ratio: "0.955", alt: "Three iced coffees and a filled doughnut" },
  { caption: "golden hour found the mountains", image: "/images/side-quests/mountain-town.webp", ratio: "1.261", alt: "Blue sky over a hill glowing at sunset" },
  { caption: "and this is me, daydreaming again", image: "/images/side-quests/daydreaming.webp", ratio: "0.75", alt: "Portrait in a leather jacket, sitting on steps and looking away with a smile" },
];

// The things floating in the sky. Three kinds:
//   { shape: "heart" }                    a built-in 3D object (list below)
//   { image: "/images/cat.png" }          your own cut-out, as a transparent PNG
//   { model: "/models/shoe.glb" }         your own 3D model
// size is optional (about 1–3). says is the bubble shown on hover.
//
// Built-in shapes: sparkle, knot, grapes, heart, stool, planet, flower,
// cherries, mushroom, lollipop, cage, cloud, ring, rocket, jelly, bone
export const floating = [
  { shape: "rocket", size: 2.9, says: "brb, space" },
  { shape: "knot", size: 2.3, says: "my brain" },
  { shape: "heart", size: 1.8, says: "♥" },
  { shape: "grapes", size: 2.4, says: "snack?" },
  { shape: "stool", size: 1.6, says: "take a seat" },
  { shape: "sparkle", size: 1.9, says: "ooh, shiny" },
  { shape: "mushroom", size: 1.9, says: "one up" },
  { shape: "planet", size: 1.8, says: "hello, world" },
  { shape: "flower", size: 1.9, says: "for you" },
  { shape: "cherries", size: 1.8, says: "on top" },
  { shape: "cage", size: 1.4, says: "think outside it" },
  { shape: "lollipop", size: 2.0, says: "sweet" },
  { shape: "jelly", size: 1.8, says: "boing" },
  { shape: "cloud", size: 1.9, says: "floating" },
  { shape: "ring", size: 1.1, says: "o" },
  { shape: "bone", size: 1.6, says: "good dog" },
];
