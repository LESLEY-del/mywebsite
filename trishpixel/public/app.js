
const root = document.getElementById("app");
const currentPath = window.location.pathname;

let adminToken = sessionStorage.getItem("adminToken") || "";

let visitor = localStorage.getItem("tpVisitor");

if (!visitor) {
    visitor = crypto.randomUUID();

    localStorage.setItem("tpVisitor", visitor);
}

const escape = value => String(value ?? "").replace(
    /[&<>"']/g,

    char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]
);

function safeURL(value) {
    try {
        const url = new URL(value);

        return ["http:", "https:"].includes(url.protocol)
            ? escape(url.href)
            : "";

    } catch {
        return "";
    }
}

let noticeTimer;

function notify(message) {
    const element = document.getElementById("notice");

    element.textContent = message;

    clearTimeout(noticeTimer);

    noticeTimer = setTimeout(() => {
        element.textContent = "";
    }, 6000);
}

async function api(endpoint, data, method = "POST") {
    const isFile = data instanceof File;

    const response = await fetch(`/api/${endpoint}`, {
        method: data === undefined ? "GET" : method,

        headers: {
            ...(adminToken ? {
                Authorization: `Bearer ${adminToken}`
            } : {}),

            "Content-Type": isFile
                ? data.type
                : "application/json"
        },

        body: data === undefined
            ? undefined
            : isFile
                ? data
                : JSON.stringify(data)
    });

    if (!response.ok) {
        let details = {};

        try {
            details = await response.json();
        } catch {}

        const error = new Error(
            details.error || `Request failed (${response.status})`
        );

        error.status = response.status;

        throw error;
    }

    return response.json();
}

// =====================================
// PROFESSIONAL STOCK PHOTOGRAPHS
// =====================================

function photo(id) {
    return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;
}

const photos = {
    coding: photo(1181675),
    website: photo(196644),
    dashboard: photo(669610),
    shopping: photo(230544),
    workspace: photo(36496927),
    planning: photo(3184291)
};

const heroSlides = [
    {
        url: photos.coding,
        title: "From code to creation",
        description: "Professional website development."
    },
    {
        url: photos.website,
        title: "Modern website design",
        description: "A professional online presence for your business."
    },
    {
        url: photos.dashboard,
        title: "Powerful business systems",
        description: "Practical dashboards and management tools."
    },
    {
        url: photos.shopping,
        title: "Grow your business online",
        description: "E-commerce and digital business solutions."
    }
];

const serviceDetails = [
    {
        match: /shop|store|commerce/i,
        image: photos.shopping,

        description:
            "We design online stores that showcase your products, organise your catalogue and make it easier for customers to shop. Store functionality and payment integration are planned around your business requirements."
    },
    {
        match: /dashboard|system|management/i,
        image: photos.dashboard,

        description:
            "We develop practical business systems and administration dashboards that help you manage information, customer enquiries and business operations from one convenient platform."
    },
    {
        match: /maintenance|support/i,
        image: photos.coding,

        description:
            "Keep your website useful and up to date through agreed maintenance services, content updates, troubleshooting and improvements to website functionality."
    },
    {
        match: /redesign/i,
        image: photos.planning,

        description:
            "Give your existing website a fresh and professional appearance. We focus on improving navigation, mobile layouts, readability and the overall customer experience."
    },
    {
        match: /development|database|backend/i,
        image: photos.workspace,

        description:
            "We build functional web applications using modern technologies. Projects can include databases, secure administration tools, customer forms and other business features."
    },
    {
        match: /website|design|business/i,
        image: photos.website,

        description:
            "We create professional, responsive websites that represent your business, explain your services and help customers contact you. Every project begins with understanding your goals and audience."
    }
];

// =====================================
// REUSABLE WEBSITE COMPONENTS
// =====================================

const navigation = [
    ["/", "Home"],
    ["/services", "Services"],
    ["/portfolio", "Portfolio"],
    ["/reviews", "Reviews"],
    ["/about", "About"],
    ["/contact", "Contact"]
];

function brand(name = "TrishPixel Design") {
    return `
        <a class="brand" href="/">
            <img src="/logo.png" alt="TrishPixel logo">
            <span>${escape(name)}</span>
        </a>
    `;
}

function navLinks(items) {
    return items.map(([url, label]) => `
        <a href="${url}"
           class="${currentPath === url ? "active" : ""}">
            ${label}
        </a>
    `).join("");
}

function heading(category, title, description = "") {
    return `
        <div class="eyebrow">${escape(category)}</div>
        <h1>${escape(title)}</h1>

        ${description
            ? `<p class="intro">${escape(description)}</p>`
            : ""}
    `;
}

function back(url = "/", label = "Back to home") {
    return `<a class="back" href="${url}">← ${label}</a>`;
}

function phoneLink(settings = {}) {
    let phone = String(
        settings.phone || "0834771997"
    ).replace(/[^\d+]/g, "");

    if (/^0\d{9}$/.test(phone)) {
        phone = "+27" + phone.slice(1);
    }

    return escape(phone);
}

function contactButtons(settings = {}) {
    const email = escape(
        settings.email || "madakabull@gmail.com"
    );

    return `
        <div class="contact-buttons">
            <a class="btn"
               href="tel:${phoneLink(settings)}">
                ☎ Call Us
            </a>

            <a class="btn secondary"
               href="mailto:${email}">
                ✉ Email Us
            </a>
        </div>
    `;
}

const fieldLabels = {
    name: "Full name",
    email: "Email address",
    password: "Password",
    message: "Tell us about your project",
    body: "Your message",
    title: "Project title",
    description: "Project description",
    url: "Live website link",
    phone: "Business phone",
    tagline: "Homepage headline",
    about: "About the company",
    services: "Services — one per line"
};

function field(name, value = "", type = "text", required = true) {
    return `
        <label>
            ${fieldLabels[name] || escape(name)}

            <input
                type="${type}"
                name="${name}"
                value="${escape(value)}"
                ${required ? "required" : ""}
            >
        </label>
    `;
}

function textarea(name, value = "") {
    return `
        <label>
            ${fieldLabels[name] || escape(name)}

            <textarea
                name="${name}"
                required
            >${escape(value)}</textarea>
        </label>
    `;
}

function form(id, content, button = "Save") {
    return `
        <form id="${id}">
            ${content}

            <button class="primary-button" type="submit">
                ${button}
            </button>
        </form>
    `;
}

function bindForm(id, handler) {
    const element = document.getElementById(id);

    if (!element) return;

    element.addEventListener("submit", async event => {
        event.preventDefault();

        const button = element.querySelector(
            'button[type="submit"]'
        );

        button.disabled = true;

        const originalText = button.textContent;

        button.textContent = "Please wait...";

        try {
            const data = Object.fromEntries(
                new FormData(element)
            );

            await handler(data, element);

        } catch (error) {
            notify(error.message);

        } finally {
            button.disabled = false;
            button.textContent = originalText;
        }
    });
}

// =====================================
// SLIDESHOW COMPONENT
// =====================================

let slideshowTimers = [];

function slideshow(items, captions = false) {
    if (!items.length) {
        return `
            <div class="project-placeholder">
                Project preview
            </div>
        `;
    }

    return `
        <div class="slideshow" data-slideshow>
            <div class="slide-frame">

                ${items.map((item, index) => `
                    <div class="slide ${index === 0 ? "current" : ""}"
                         aria-hidden="${index !== 0}">

                        ${item.kind === "video"

                            ? `<video controls preload="metadata"
                                      src="${safeURL(item.url)}"></video>`

                            : `<img src="${safeURL(item.url)}"
                                    alt="${escape(item.title || "Project photograph")}"
                                    loading="${index === 0 ? "eager" : "lazy"}">`
                        }

                        ${captions ? `
                            <div class="slide-caption">
                                <h3>${escape(item.title)}</h3>
                                <p>${escape(item.description)}</p>
                            </div>
                        ` : ""}

                    </div>
                `).join("")}

            </div>

            ${items.length > 1 ? `
                <div class="slide-controls">

                    <button type="button" data-prev
                        aria-label="Previous slide">←</button>

                    <span class="slide-count">
                        1 / ${items.length}
                    </span>

                    <button type="button" data-next
                        aria-label="Next slide">→</button>

                    <button type="button" data-pause>
                        Pause
                    </button>

                </div>
            ` : ""}

            ${captions ? `
                <small class="photo-credit">
                    Illustrative photography · Pexels
                </small>
            ` : ""}
        </div>
    `;
}

function initialiseSlideshows() {
    slideshowTimers.forEach(clearInterval);
    slideshowTimers = [];

    document.querySelectorAll("[data-slideshow]")
        .forEach(gallery => {
            const slides = [
                ...gallery.querySelectorAll(".slide")
            ];

            if (slides.length < 2) return;

            let index = 0;
            let timer;

            let playing = !window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            const pause = gallery.querySelector("[data-pause]");

            function show(number) {
                slides[index].querySelector("video")?.pause();

                index = (number + slides.length) % slides.length;

                slides.forEach((slide, i) => {
                    slide.classList.toggle("current", i === index);

                    slide.setAttribute(
                        "aria-hidden",
                        String(i !== index)
                    );
                });

                gallery.querySelector(".slide-count").textContent =
                    `${index + 1} / ${slides.length}`;
            }

            function start() {
                clearInterval(timer);

                if (!playing) return;

                timer = setInterval(() => {
                    if (!gallery.isConnected) {
                        clearInterval(timer);
                        return;
                    }

                    const video = slides[index].querySelector("video");

                    if (!document.hidden && (!video || video.paused)) {
                        show(index + 1);
                    }

                }, 5000);

                slideshowTimers.push(timer);
            }

            gallery.querySelector("[data-prev]").onclick = () => {
                show(index - 1);
            };

            gallery.querySelector("[data-next]").onclick = () => {
                show(index + 1);
            };

            pause.onclick = () => {
                playing = !playing;

                pause.textContent = playing
                    ? "Pause"
                    : "Play";

                start();
            };

            pause.textContent = playing ? "Pause" : "Play";

            start();
        });
}

function galleryItems(project = {}) {
    if (
        Array.isArray(project.gallery) &&
        project.gallery.length
    ) {
        return project.gallery;
    }

    return project.media
        ? [{
            url: project.media,
            kind: project.kind || "image"
        }]
        : [];
}

function projectCard(project) {
    return `
        <article class="project">

            ${slideshow(galleryItems(project))}

            <div class="card-content">

                <h3>${escape(project.title)}</h3>

                <p>${escape(project.description)}</p>

                <div class="actions">

                    <button type="button"
                            class="secondary"
                            data-like="${escape(project.id)}">
                        ♡ ${Number(project.likes || 0)} Likes
                    </button>

                    ${safeURL(project.url) ? `
                        <a class="btn"
                           href="${safeURL(project.url)}"
                           target="_blank"
                           rel="noopener noreferrer">
                            Visit website ↗
                        </a>
                    ` : ""}

                </div>
            </div>

        </article>
    `;
}

// =====================================
// HEADER AND FOOTER
// =====================================

function publicLayout(settings, content) {
    root.innerHTML = `
        <header class="site-header">
            <div class="header-inner">

                ${brand(settings.name)}

                <button type="button"
                        class="secondary menu-toggle"
                        id="menu-toggle"
                        aria-expanded="false">
                    ☰ Menu
                </button>

                <nav id="public-nav">
                    ${navLinks(navigation)}
                </nav>

            </div>
        </header>

        <main class="container public-main">

            ${currentPath === "/" ? "" : back(
                currentPath === "/thread" ? "/contact" : "/",
                currentPath === "/thread"
                    ? "Back to contact"
                    : "Back to home"
            )}

            ${content}

        </main>

        <footer>

            <div class="container">

                <div class="footer-grid">

                    <section>
                        ${brand(settings.name)}

                        <p>
                            Thoughtful websites and digital
                            solutions for businesses and individuals.
                        </p>

                        ${contactButtons(settings)}
                    </section>

                    <section class="footer-links">
                        <h3>Explore</h3>
                        <a href="/services">Our services</a>
                        <a href="/portfolio">Our portfolio</a>
                        <a href="/about">About us</a>
                        <a href="/contact">Contact</a>
                    </section>

                    <section class="footer-links">
                        <h3>Information</h3>
                        <a href="/reviews">Customer reviews</a>
                        <a href="/terms">Terms and conditions</a>
                        <a href="/privacy">Privacy policy</a>
                        <a href="/admin">Staff login</a>
                    </section>

                </div>

                <div class="copyright">
                    © ${new Date().getFullYear()}
                    ${escape(settings.name)}.
                    All rights reserved.
                </div>

            </div>

        </footer>
    `;

    const menu = document.getElementById("menu-toggle");

    menu.onclick = () => {
        const nav = document.getElementById("public-nav");

        const open = nav.classList.toggle("open");

        menu.setAttribute("aria-expanded", String(open));
    };

    initialiseSlideshows();
    createTrishBot(settings);
}

// =====================================
// PUBLIC WEBSITE PAGES
// =====================================

async function publicPage() {
    const data = await api("public");

    const settings = {
        name: "TrishPixel Design",
        tagline: "Your vision. Our digital expertise.",
        about: "Professional websites built around your business.",
        email: "madakabull@gmail.com",
        phone: "0834771997",

        services:
            "Business websites\nOnline stores\nWebsite redesign\nWebsite maintenance",

        ...data.settings
    };

    const projects = data.projects || [];
    const reviews = data.reviews || [];

    let content = "";

    document.title = (
        navigation.find(item => item[0] === currentPath)?.[1]
        || "TrishPixel"
    ) + " | " + settings.name;

    // HOME

    if (currentPath === "/") {
        content = `
            <section class="hero">
                <div>
                    <div class="eyebrow">
                        Web design & digital solutions
                    </div>

                    <h1>${escape(settings.tagline)}</h1>

                    <p>
                        ${escape(settings.about)}
                    </p>

                    <div class="actions">
                        <a class="btn" href="/contact">
                            Start your project →
                        </a>

                        <a class="btn secondary" href="/portfolio">
                            Explore our work
                        </a>
                    </div>
                </div>

                ${slideshow(heroSlides, true)}
            </section>

            <div class="section-heading">
                <h2>How we can help your business</h2>
                <a href="/services">All services →</a>
            </div>

            <div class="grid">

                ${[
                    [
                        photos.website,
                        "Website design",
                        "Build a professional online presence."
                    ],
                    [
                        photos.coding,
                        "Web development",
                        "Reliable websites with useful features."
                    ],
                    [
                        photos.dashboard,
                        "Business systems",
                        "Manage information and customer enquiries."
                    ]
                ].map(([image, title, description]) => `
                    <article class="service-card">
                        <img src="${image}" alt="${title}" loading="lazy">

                        <div class="card-content">
                            <h3>${title}</h3>
                            <p>${description}</p>
                            <a href="/services">Learn more →</a>
                        </div>
                    </article>
                `).join("")}

            </div>

            <div class="section-heading">
                <h2>Our previous work</h2>
                <a href="/portfolio">View portfolio →</a>
            </div>

            <div class="grid">
                ${projects.slice(0, 3).map(projectCard).join("")
                    || '<p>New projects will be published here.</p>'}
            </div>

            <section class="cta">
                <h2>Let's build something together.</h2>

                <p>
                    Tell us about your vision and let us discuss
                    the best approach for your website.
                </p>

                <a href="/contact" class="btn">
                    Request a quotation →
                </a>

                ${contactButtons(settings)}
            </section>
        `;
    }

    // SERVICES

    if (currentPath === "/services") {
        const services = String(settings.services || "")
            .split("\n")
            .map(item => item.trim())
            .filter(Boolean);

        content = `
            ${heading(
                "Our services",
                "Digital solutions for your business",
                "We develop websites around your goals, audience and business requirements."
            )}

            <div class="services-grid">
                ${services.map((name, i) => {

                    const info = serviceDetails.find(
                        item => item.match.test(name)
                    ) || {
                        image: photos.workspace,

                        description:
                            "Contact TrishPixel Design to discuss your requirements and receive a tailored proposal for your project."
                    };

                    return `
                        <article class="service-card">
                            <img src="${info.image}"
                                 alt="${escape(name)} — illustrative photograph"
                                 loading="lazy">

                            <div class="card-content">

                                <div class="service-number">
                                    SERVICE ${String(i + 1).padStart(2, "0")}
                                </div>

                                <h2>${escape(name)}</h2>
                                <p>${info.description}</p>

                                <a class="btn" href="/contact">
                                    Request a quotation
                                </a>

                            </div>
                        </article>
                    `;
                }).join("")}
            </div>

            <small class="photo-credit">
                Illustrative photographs from Pexels.
            </small>
        `;
    }

    // PORTFOLIO

    if (currentPath === "/portfolio") {
        content = `
            ${heading(
                "Our portfolio",
                "Work that speaks for itself",
                "Explore our published projects, browse photographs and videos, and visit completed websites."
            )}

            <div class="grid">
                ${projects.map(projectCard).join("")
                    || '<div class="panel">New projects coming soon.</div>'}
            </div>
        `;
    }

    // ABOUT

    if (currentPath === "/about") {
        content = `
            <section class="hero">
                <div>

                    ${heading(
                        "Behind the pixels",
                        "Meet TrishPixel Design"
                    )}

                    <p>${escape(settings.about)}</p>

                    <p>
                        TrishPixel Design is an independent
                        website development business focused
                        on helping individuals and businesses
                        establish a professional digital presence.
                    </p>

                    <p>
                        We combine creative design and practical
                        technology to deliver websites tailored
                        to the needs of each project.
                    </p>

                    ${contactButtons(settings)}
                </div>

                <img class="about-image"
                     src="${photos.workspace}"
                     alt="Illustrative web development workspace">
            </section>

            <section class="about-section">

                <img class="about-image"
                     src="${photos.planning}"
                     alt="Illustrative business planning session"
                     loading="lazy">

                <div>
                    <div class="eyebrow">Our approach</div>

                    <h2>Technology built around people.</h2>

                    <p>
                        We believe a website should do more than
                        simply look good. It should help people
                        understand your business, find information
                        easily and communicate with you.
                    </p>

                    <p>
                        Our approach begins with understanding
                        your requirements. From the first
                        consultation through design and
                        development, we work toward a website
                        that reflects your business identity.
                    </p>
                </div>

            </section>

            <section class="about-section">
                <div>
                    <div class="eyebrow">Our mission</div>

                    <h2>Helping businesses grow online.</h2>

                    <p>
                        Our mission is to make professional
                        website development accessible and
                        understandable.
                    </p>

                    <p>
                        Whether you require a business website,
                        online store or management system,
                        we focus on clear communication,
                        usability and the agreed project goals.
                    </p>

                </div>

                <img class="about-image"
                     src="${photos.website}"
                     alt="Illustrative website design workspace"
                     loading="lazy">
            </section>

            <div class="section-heading">
                <h2>How we work</h2>
            </div>

            <div class="grid">
                ${[
                    ["01", "Discover", "We discuss your ideas, requirements, budget and goals."],
                    ["02", "Design & develop", "We design and build the agreed website features."],
                    ["03", "Review & launch", "We review the website together, test the agreed functionality and coordinate launch."]
                ].map(([number, title, description]) => `
                    <div class="panel">
                        <div class="eyebrow">${number}</div>
                        <h3>${title}</h3>
                        <p>${description}</p>
                    </div>
                `).join("")}
            </div>

            <small class="photo-credit">
                Photographs are illustrative and do not depict
                our actual staff or offices.
            </small>

            <div class="cta">
                <h2>Have a project in mind?</h2>
                <a class="btn" href="/contact">Let's talk →</a>
            </div>
        `;
    }

    // REVIEWS

    if (currentPath === "/reviews") {
        content = `
            ${heading(
                "Customer feedback",
                "What our clients say",
                "Read published reviews or share your own experience with TrishPixel Design."
            )}

            <div class="grid">

                ${reviews.map(review => `
                    <article class="review-card">

                        <div class="stars">
                            ${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                        </div>

                        <h3>${escape(review.name)}</h3>
                        <p>${escape(review.body)}</p>

                    </article>
                `).join("") || "<p>No published reviews yet.</p>"}

            </div>

            <section class="panel review-form">

                <h2>Leave a review</h2>

                ${form(
                    "review-form",

                    field("name") +

                    `<label>
                        Your rating

                        <select name="rating">
                            <option value="5">★★★★★ Excellent</option>
                            <option value="4">★★★★ Very good</option>
                            <option value="3">★★★ Good</option>
                            <option value="2">★★ Fair</option>
                            <option value="1">★ Poor</option>
                        </select>
                    </label>` +

                    textarea("body") +

                    `<p class="form-small">
                        Approved reviews and your name
                        may appear publicly.
                    </p>`,

                    "Submit review"
                )}

            </section>
        `;
    }

    // CONTACT

    if (currentPath === "/contact") {
        content = `
            ${heading(
                "Get in touch",
                "Let's discuss your project",
                "Have an idea for a website? Tell us what you need and we will discuss your requirements."
            )}

            <div class="contact-layout">

                <section>
                    <div class="contact-method">
                        <h3>Speak to us</h3>

                        <p>
                            Contact TrishPixel directly to
                            discuss your website requirements.
                        </p>

                        <a class="btn"
                           href="tel:${phoneLink(settings)}">
                            ☎ Call Us
                        </a>
                    </div>

                    <div class="contact-method">
                        <h3>Send us an email</h3>

                        <p>
                            Reach us through your preferred
                            email application.
                        </p>

                        <a class="btn secondary"
                           href="mailto:${escape(settings.email)}">
                            ✉ Email Us
                        </a>
                    </div>

                    <div class="contact-method">
                        <h3>Need assistance?</h3>

                        <p>
                            TrishBot can guide you around
                            our website and explain our services.
                        </p>

                        <button class="secondary"
                                id="open-help">
                            🤖 Ask TrishBot
                        </button>
                    </div>
                </section>

                <section class="panel">

                    <h2>Send an enquiry</h2>

                    ${form(
                        "enquiry-form",

                        field("name") +
                        field("email", "", "email") +
                        textarea("message") +

                        `<p class="form-small">
                            By submitting this form, you acknowledge
                            our <a href="/privacy">privacy policy</a>.
                        </p>`,

                        "Send enquiry →"
                    )}

                </section>

            </div>
        `;
    }

    // PRIVATE CONVERSATION

    if (currentPath === "/thread") {
        const token = new URLSearchParams(location.search)
            .get("token");

        if (!token) {
            throw new Error("Conversation link is missing.");
        }

        const conversation = await api(
            "thread/" + encodeURIComponent(token)
        );

        content = `
            ${heading(
                "Private conversation",
                "Your enquiry"
            )}

            <div class="conversation panel">

                <p>
                    Welcome, ${escape(conversation.name)}.
                    Keep this private link to view your replies.
                </p>

                <button class="secondary" id="copy-link">
                    Copy conversation link
                </button>

                <div class="message">
                    <strong>Your original enquiry</strong>
                    <p>${escape(conversation.message)}</p>
                </div>

                ${conversation.messages.map(message => `
                    <div class="message ${
                        message.sender === "TrishPixel"
                            ? "admin-message"
                            : ""
                    }">

                        <strong>${escape(message.sender)}</strong>

                        <p>${escape(message.body)}</p>

                        <small>
                            ${escape(
                                new Date(message.created_at)
                                    .toLocaleString("en-ZA")
                            )}
                        </small>

                    </div>
                `).join("")}

                ${form(
                    "thread-form",
                    textarea("body"),
                    "Send reply"
                )}

            </div>
        `;
    }

    // TERMS

    if (currentPath === "/terms") {
        content = `
            ${heading("Legal information", "Terms and conditions")}

            <article class="legal">

                <h2>Website use</h2>

                <p>
                    This website provides information about
                    TrishPixel Design and its services.
                    Visitors must not misuse the website or
                    submit fraudulent or abusive information.
                </p>

                <h2>Quotations and agreements</h2>

                <p>
                    Prices, project scope, timelines, revisions
                    and payment milestones are agreed with
                    each customer before development begins.
                    An enquiry is not a binding purchase.
                </p>

                <h2>Payments and cancellations</h2>

                <p>
                    Deposits, cancellations, refunds and ownership
                    arrangements are governed by the agreed project
                    terms and applicable law.
                </p>

                <h2>Hosting and maintenance</h2>

                <p>
                    Hosting, domains and ongoing maintenance
                    may require separate arrangements.
                    These will be discussed during the quotation
                    process.
                </p>

                <h2>Customer responsibilities</h2>

                <p>
                    Customers are responsible for providing accurate
                    information and ensuring they have permission
                    to use supplied content, images and branding.
                </p>

                <h2>Contact our company</h2>

                ${contactButtons(settings)}

            </article>
        `;
    }

    // PRIVACY POLICY

    if (currentPath === "/privacy") {
        content = `
            ${heading("Legal information", "Privacy policy")}

            <article class="legal">

                <h2>Information we collect</h2>

                <p>
                    We collect information provided through
                    enquiries and reviews, including names,
                    email addresses, messages and ratings.
                </p>

                <h2>How we use information</h2>

                <p>
                    Information is used to respond to enquiries,
                    manage customer relationships and operate
                    the website.
                </p>

                <h2>Website analytics</h2>

                <p>
                    This website locally stores a randomly generated
                    browser identifier to estimate visits and prevent
                    duplicate project likes.
                </p>

                <h2>Third-party services</h2>

                <p>
                    We use Render for website hosting, Supabase
                    for database and media storage, and Brevo
                    for email notifications when configured.
                    Illustrative photographs may load from Pexels.
                </p>

                <h2>Private conversations</h2>

                <p>
                    Enquiry conversation links should be kept
                    private. Anyone with the link may be able
                    to view the associated conversation.
                </p>

                <h2>Website assistant</h2>

                <p>
                    TrishBot is a predefined website help assistant.
                    It does not send questions to an external AI
                    provider. Avoid entering confidential information.
                </p>

                <h2>Your information</h2>

                <p>
                    You may contact us about accessing, correcting
                    or requesting deletion of your personal
                    information, subject to applicable law.
                </p>

                ${contactButtons(settings)}

            </article>
        `;
    }

    publicLayout(settings, content);

    // REGISTER VISIT

    api("visit", { visitor }).catch(() => {});

    // PROJECT LIKES

    document.querySelectorAll("[data-like]").forEach(button => {
        button.onclick = async () => {
            button.disabled = true;

            try {
                await api("like", {
                    visitor,
                    project: button.dataset.like
                });

                notify("Thank you for liking our project!");

                await publicPage();

            } catch (error) {
                notify(error.message);
                button.disabled = false;
            }
        };
    });

    // REVIEW SUBMISSION

    bindForm("review-form", async (values, element) => {
        await api("review", values);

        element.reset();

        notify("Thank you! Your review is awaiting approval.");
    });

    // ENQUIRY SUBMISSION

    bindForm("enquiry-form", async values => {
        const result = await api("enquiry", values);

        sessionStorage.setItem(
            "enquiryNotice",
            result.emailSent
                ? "Enquiry saved and email notification submitted."
                : "Enquiry saved. Email notification is currently unavailable."
        );

        window.location.href =
            "/thread?token=" + encodeURIComponent(result.token);
    });

    // CUSTOMER REPLY

    bindForm("thread-form", async values => {
        const token = new URLSearchParams(location.search)
            .get("token");

        const result = await api(
            "thread/" + encodeURIComponent(token),
            values
        );

        await publicPage();

        notify(result.emailSent
            ? "Reply saved and email notification submitted."
            : "Reply saved. Email notification could not be sent.");
    });

    document.getElementById("copy-link")
        ?.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(location.href);

                notify("Private conversation link copied.");
            } catch {
                notify("Copy the private link from your address bar.");
            }
        });

    document.getElementById("open-help")
        ?.addEventListener("click", () => {
            document.querySelector(".bot-launcher")?.click();
        });

    if (currentPath === "/thread") {
        const message = sessionStorage.getItem("enquiryNotice");

        if (message) {
            notify(message);

            sessionStorage.removeItem("enquiryNotice");
        }
    }
}

// =====================================
// TRISHBOT WEBSITE ASSISTANT
// =====================================

function createTrishBot(settings) {
    if (document.getElementById("trishbot")) return;

    const bot = document.createElement("div");

    bot.id = "trishbot";

    bot.innerHTML = `
        <button class="bot-launcher"
                type="button"
                aria-expanded="false">

            <span class="robot-icon">🤖</span>
            Chat with us

        </button>

        <section class="chat-window" hidden>

            <div class="chat-header">

                <span class="robot-icon">🤖</span>

                <div>
                    <strong>TrishBot</strong>
                    <small>● Company assistant</small>
                </div>

                <button class="chat-close"
                        type="button"
                        aria-label="Close chat">×</button>

            </div>

            <div class="chat-messages"
                 role="log"
                 aria-live="polite"></div>

            <div class="quick-questions">
                <button type="button">Services</button>
                <button type="button">Pricing</button>
                <button type="button">Portfolio</button>
                <button type="button">Contact</button>
            </div>

            <form class="chat-form">

                <input
                    name="question"
                    placeholder="Ask TrishBot..."
                    aria-label="Your question"
                    autocomplete="off"
                    maxlength="400"
                    required
                >

                <button type="submit"
                        aria-label="Send message">➤</button>

            </form>

            <div class="chat-disclaimer">
                Automated company assistant.
                Please don't enter private information.
            </div>

        </section>
    `;

    document.body.appendChild(bot);

    const launcher = bot.querySelector(".bot-launcher");
    const windowBox = bot.querySelector(".chat-window");
    const messages = bot.querySelector(".chat-messages");
    const input = bot.querySelector("input");

    const fallback = {
        text:
            "I'm sorry, I can only provide information about TrishPixel Design and our website. Please contact the ICT department or company manager for further assistance.",
        link: "/contact",
        label: "Contact our team"
    };

    const knowledge = [
        {
            pattern: /^(hi|hello|hey|good morning|good afternoon)$/,
            text:
                "Hello! Welcome to TrishPixel Design. How can I help you find information about our company?"
        },
        {
            pattern: /^(services|what services do you offer|what do you do|what services are available)$/,

            text:
                "Our current services include: " +
                String(settings.services || "")
                    .split("\n")
                    .filter(Boolean)
                    .join(", ") +
                ". Visit our Services page for more information.",

            link: "/services",
            label: "Explore services"
        },
        {
            pattern: /^(pricing|prices|price|cost|quote|quotation|how much|how much does a website cost|how much is a website|i need a quote)$/,

            text:
                "Website prices depend on your requirements, number of pages and functionality. Submit an enquiry for a personalised quotation.",

            link: "/contact",
            label: "Request a quotation"
        },
        {
            pattern: /^(portfolio|projects|previous work|show me your work|where can i see your work|your work)$/,

            text:
                "Our Portfolio page contains published projects, screenshots, videos and website links. You can also like projects you enjoy.",

            link: "/portfolio",
            label: "View portfolio"
        },
        {
            pattern: /^(contact|call|phone|email|contact details|how can i contact you|how do i contact you)$/,

            text:
                "Use the Call Us or Email Us buttons on our Contact page, or send an enquiry directly through our website.",

            link: "/contact",
            label: "Contact TrishPixel"
        },
        {
            pattern: /^(about|company|who are you|what is trishpixel|who is trishpixel|about trishpixel)$/,

            text:
                "TrishPixel Design is an independent website design and development business. We help businesses and individuals build a professional digital presence.",

            link: "/about",
            label: "About our company"
        },
        {
            pattern: /^(reviews|ratings|feedback|how do i leave a review)$/,

            text:
                "Visit our Reviews page to rate your experience and submit feedback. Reviews are checked before publication.",

            link: "/reviews",
            label: "Customer reviews"
        },
        {
            pattern: /^(enquiry|enquiries|how do i send an enquiry|how do i check my enquiry|send a message)$/,

            text:
                "Submit the enquiry form on our Contact page. Save the private conversation link provided after submitting so you can view your replies.",

            link: "/contact",
            label: "Send an enquiry"
        },
        {
            pattern: /^(how long|delivery|delivery time|how long does a website take|time frame)$/,

            text:
                "Development time depends on the project scope and content requirements. Our team will discuss an expected timeline during your consultation.",

            link: "/contact",
            label: "Discuss your project"
        },
        {
            pattern: /^(payment|payments|deposit|refund|refunds|payment terms)$/,

            text:
                "Payment arrangements, deposits and costs are agreed with each customer. Please contact our manager for confirmation.",

            link: "/contact",
            label: "Contact our manager"
        },
        {
            pattern: /^(terms|terms and conditions|terms of use)$/,

            text:
                "Our Terms and Conditions explain our general website and service arrangements.",

            link: "/terms",
            label: "Read our terms"
        },
        {
            pattern: /^(privacy|privacy policy|my data)$/,

            text:
                "Our Privacy Policy explains how we handle enquiries, reviews and visitor information.",

            link: "/privacy",
            label: "Read privacy policy"
        },
        {
            pattern: /^(home|homepage|back to home)$/,

            text:
                "Visit the homepage to explore TrishPixel Design and our main services.",

            link: "/",
            label: "Go to homepage"
        },
        {
            pattern: /^(admin|admin login|admin password|password)$/,

            text:
                "The administration area is restricted to authorised staff. Please contact the company manager for assistance."
        },
        {
            pattern: /^(thanks|thank you|thank you very much)$/,

            text:
                "You're welcome! Thank you for visiting TrishPixel Design."
        }
    ];

    function addMessage(text, role, link, label) {
        const message = document.createElement("div");

        message.className = "chat-bubble " + role;
        message.textContent = text;

        if (link) {
            const anchor = document.createElement("a");

            anchor.href = link;
            anchor.textContent = label || "Learn more";

            message.appendChild(anchor);
        }

        messages.appendChild(message);

        while (messages.children.length > 50) {
            messages.firstElementChild.remove();
        }

        messages.scrollTop = messages.scrollHeight;
    }

    addMessage(
        "Hi! 👋 I'm TrishBot. I can help you understand our services, explore our website and contact TrishPixel Design. How may I help you?",
        "bot"
    );

    function send(question) {
        const text = String(question).trim().slice(0, 400);

        if (!text) return;

        addMessage(text, "user");

        const normalized = text
            .toLowerCase()
            .replace(/[?!.]+$/, "")
            .replace(/\s+/g, " ");

        const answer = knowledge.find(
            item => item.pattern.test(normalized)
        ) || fallback;

        addMessage(
            answer.text,
            "bot",
            answer.link,
            answer.label
        );

        input.value = "";
    }

    function openChat() {
        windowBox.hidden = false;
        launcher.hidden = true;

        launcher.setAttribute("aria-expanded", "true");

        input.focus();
    }

    function closeChat() {
        windowBox.hidden = true;
        launcher.hidden = false;

        launcher.setAttribute("aria-expanded", "false");

        launcher.focus();
    }

    launcher.onclick = openChat;

    bot.querySelector(".chat-close").onclick = closeChat;

    bot.querySelector(".chat-form").onsubmit = event => {
        event.preventDefault();

        send(input.value);
    };

    bot.querySelectorAll(".quick-questions button")
        .forEach(button => {
            button.onclick = () => send(button.textContent);
        });

    bot.addEventListener("keydown", event => {
        if (event.key === "Escape") closeChat();
    });
}

// =====================================
// ADMIN DASHBOARD NAVIGATION
// =====================================

const adminNavigation = [
    ["/admin", "▦ Dashboard"],
    ["/admin/projects", "▣ Projects"],
    ["/admin/enquiries", "✉ Enquiries"],
    ["/admin/reviews", "☆ Reviews"],
    ["/admin/likes", "♡ Project likes"],
    ["/admin/analytics", "▥ Analytics"],
    ["/admin/settings", "⚙ Settings"]
];

function adminLayout(content, title) {
    root.innerHTML = `
        <div class="admin-layout">

            <aside class="sidebar">

                ${brand("TrishPixel Admin")}

                <div class="sidebar-label">Workspace</div>

                <nav>
                    ${navLinks(adminNavigation)}
                </nav>

                <div class="sidebar-label">Website</div>

                <nav>
                    <a href="/">↗ Visit website</a>
                </nav>

            </aside>

            <main class="admin-main">

                <div class="admin-topbar">
                    <span>Administration / ${escape(title)}</span>

                    <button class="secondary"
                            id="logout">
                        Sign out
                    </button>
                </div>

                ${back(
                    currentPath === "/admin" ? "/" : "/admin",
                    currentPath === "/admin"
                        ? "Back to website"
                        : "Back to dashboard"
                )}

                <div class="admin-title">

                    <div class="eyebrow">
                        TrishPixel management
                    </div>

                    <h1>${escape(title)}</h1>

                </div>

                ${content}

            </main>

        </div>
    `;

    document.getElementById("logout").onclick = () => {
        sessionStorage.removeItem("adminToken");

        window.location.href = "/admin";
    };
}

function visitorChart(visits) {
    const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(
            Date.now() - (6 - index) * 86400000
        );

        return {
            key: date.toISOString().slice(0, 10),

            label: date.toLocaleDateString("en-ZA", {
                weekday: "short",
                timeZone: "UTC"
            })
        };
    });

    const counts = days.map(day =>
        visits.filter(visit => visit.day === day.key).length
    );

    const maximum = Math.max(1, ...counts);

    return `
        <div class="chart-grid">
            ${days.map((day, index) => `
                <div class="chart-column">

                    <small>${counts[index]}</small>

                    <div class="chart-bar"
                         style="height:${counts[index] / maximum * 78}%">
                    </div>

                    <small>${day.label}</small>

                </div>
            `).join("")}
        </div>
    `;
}

// =====================================
// ADMIN LOGIN
// =====================================

function loginPage() {
    root.innerHTML = `
        <main class="login-panel">

            ${back("/", "Back to website")}

            ${brand()}

            <div class="eyebrow">Authorised staff only</div>

            <h1>Welcome back.</h1>

            <p>Sign in to manage TrishPixel Design.</p>

            ${form(
                "login-form",
                field("email", "", "email") +
                field("password", "", "password"),
                "Sign in"
            )}

        </main>
    `;

    bindForm("login-form", async values => {
        const result = await api("login", values);

        adminToken = result.token;

        sessionStorage.setItem("adminToken", adminToken);

        window.location.href = "/admin";
    });
}

// =====================================
// ADMIN PAGES
// =====================================

async function adminPage() {
    if (!adminToken) {
        loginPage();
        return;
    }

    let data;

    try {
        data = await api("admin/data");

    } catch (error) {
        if ([401, 403].includes(error.status)) {
            sessionStorage.removeItem("adminToken");

            adminToken = "";

            loginPage();
            return;
        }

        throw error;
    }

    const settings = data.settings[0] || {};
    const page = currentPath.split("/")[2] || "dashboard";

    const uniqueVisitors = new Set(
        data.visits.map(visit => visit.visitor)
    ).size;

    const approvedReviews = data.reviews.filter(
        review => review.approved
    );

    const averageRating = approvedReviews.length

        ? (
            approvedReviews.reduce(
                (total, review) => total + Number(review.rating), 0
            ) / approvedReviews.length
        ).toFixed(1)

        : "—";

    const enquiries = [...data.enquiries].sort(
        (a, b) => String(b.created_at)
            .localeCompare(String(a.created_at))
    );

    let content = "";
    let title = "";

    // DASHBOARD

    if (page === "dashboard") {
        title = "Dashboard";

        const today = new Date().toISOString().slice(0, 10);

        const visitorsToday = data.visits.filter(
            visit => visit.day === today
        ).length;

        const pending = data.reviews.filter(
            review => !review.approved
        ).length;

        content = `
            <p>
                Welcome back! Here's an overview
                of your website activity.
            </p>

            <div class="metrics">

                ${[
                    ["Website visitors", uniqueVisitors, "/admin/analytics", "View analytics"],
                    ["Visitors today", visitorsToday, "/admin/analytics", "Today's activity"],
                    ["Enquiries", enquiries.length, "/admin/enquiries", "Open inbox"],
                    ["Average rating", averageRating, "/admin/reviews", "Customer feedback"],
                    ["Published projects", data.projects.length, "/admin/projects", "Manage portfolio"],
                    ["Project likes", data.likes.length, "/admin/likes", "View engagement"],
                    ["Pending reviews", pending, "/admin/reviews", "Review requests"]
                ].map(([label, value, url, subtitle]) => `
                    <a class="metric" href="${url}">

                        <small>${label}</small>

                        <strong>${value}</strong>

                        <span>${subtitle} →</span>

                    </a>
                `).join("")}

            </div>

            <div class="actions">

                <a class="btn" href="/admin/projects">
                    + Add project
                </a>

                <a class="btn secondary" href="/admin/enquiries">
                    Customer enquiries
                </a>

                <a class="btn secondary" href="/admin/settings">
                    Website settings
                </a>

            </div>

            <div class="dashboard-panels">

                <section class="panel">
                    <h3>Website activity</h3>

                    <p>Daily browser visits over the last seven days.</p>

                    ${visitorChart(data.visits)}
                </section>

                <section class="panel">

                    <h3>Recent enquiries</h3>

                    ${enquiries.slice(0, 5).map(enquiry => `
                        <div class="record">

                            <strong>${escape(enquiry.name)}</strong>

                            <p>${escape(enquiry.message.slice(0, 90))}</p>

                            <a href="/admin/enquiries?open=${escape(enquiry.id)}">
                                Open conversation →
                            </a>

                        </div>
                    `).join("") || "<p>No enquiries yet.</p>"}

                </section>

            </div>
        `;
    }

    // PROJECT MANAGEMENT

    if (page === "projects") {
        title = "Portfolio management";

        const editId = new URLSearchParams(location.search)
            .get("edit");

        const project = data.projects.find(
            item => item.id === editId
        ) || {};

        const existingMedia = galleryItems(project);

        content = `
            <section class="panel admin-section">

                <h2>${project.id ? "Edit project" : "Add new project"}</h2>

                <p>
                    Upload photographs and videos of your work.
                    You may add up to 20 media files per project.
                </p>

                ${form(
                    "project-form",

                    `<input type="hidden"
                            name="id"
                            value="${escape(project.id || "")}">` +

                    field("title", project.title || "") +

                    textarea("description", project.description || "") +

                    field("url", project.url || "", "url", false) +

                    (existingMedia.length ? `
                        <h3>Existing media</h3>

                        <p>Uncheck media you no longer want to display.</p>

                        <div class="media-preview">

                            ${existingMedia.map((media, index) => `
                                <label>

                                    ${media.kind === "video"
                                        ? `<video src="${safeURL(media.url)}"
                                                  preload="metadata"></video>`
                                        : `<img src="${safeURL(media.url)}"
                                                alt="Project media">`
                                    }

                                    <input type="checkbox"
                                           name="keep"
                                           value="${index}"
                                           checked>

                                    Keep media

                                </label>
                            `).join("")}

                        </div>
                    ` : "") +

                    `<label>
                        Upload images or videos

                        <input
                            type="file"
                            name="files"
                            multiple
                            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                        >
                    </label>

                    <small>
                        Select four or more images for a richer
                        slideshow. Maximum 20 files, up to 50 MB each,
                        subject to storage limits.
                    </small>`,

                    "Save project"
                )}

            </section>

            <section class="panel">

                <h2>Published projects</h2>

                ${data.projects.map(item => `
                    <div class="record">

                        <strong>${escape(item.title)}</strong>

                        <p>${escape(item.description)}</p>

                        <small>
                            ${galleryItems(item).length} media files
                        </small>

                        <div class="record-actions">

                            <a class="btn secondary"
                               href="/admin/projects?edit=${escape(item.id)}">
                                Edit
                            </a>

                            <button class="danger"
                                    type="button"
                                    data-delete="${escape(item.id)}">
                                Delete
                            </button>

                        </div>

                    </div>
                `).join("") || "<p>No projects yet.</p>"}

            </section>
        `;

        adminLayout(content, title);

        bindForm("project-form", async (values, element) => {
            const retained = [...element.querySelectorAll(
                'input[name="keep"]:checked'
            )].map(input => existingMedia[Number(input.value)])
              .filter(Boolean);

            const files = [
                ...element.querySelector('input[name="files"]').files
            ];

            if (retained.length + files.length > 20) {
                throw new Error("Maximum 20 media files per project.");
            }

            if (files.some(file => file.size > 50 * 1024 * 1024)) {
                throw new Error("Each file must be below 50 MB.");
            }

            for (let index = 0; index < files.length; index++) {
                notify(`Uploading ${index + 1} of ${files.length}...`);

                const uploaded = await api(
                    "admin/upload",
                    files[index]
                );

                retained.push({
                    url: uploaded.url,

                    kind: files[index].type.startsWith("video/")
                        ? "video"
                        : "image"
                });
            }

            await api("admin/project", {
                id: values.id,
                title: values.title,
                description: values.description,
                url: values.url,
                gallery: retained
            });

            window.location.href = "/admin/projects";
        });

        document.querySelectorAll("[data-delete]").forEach(button => {
            button.onclick = async () => {
                if (!confirm("Delete this project from your portfolio?")) {
                    return;
                }

                try {
                    await api(
                        "admin/project/" + button.dataset.delete,
                        {},
                        "DELETE"
                    );

                    await adminPage();

                    notify("Project deleted.");

                } catch (error) {
                    notify(error.message);
                }
            };
        });

        return;
    }

    // CUSTOMER ENQUIRIES

    if (page === "enquiries") {
        title = "Customer enquiries";

        const selectedId = new URLSearchParams(location.search)
            .get("open");

        const selected = enquiries.find(
            enquiry => enquiry.id === selectedId
        );

        if (selected) {
            const messages = data.messages
                .filter(message => message.enquiry === selected.id)
                .sort((a, b) => String(a.created_at)
                    .localeCompare(String(b.created_at)));

            content = `
                ${back("/admin/enquiries", "Back to inbox")}

                <section class="panel">

                    <h2>${escape(selected.name)}</h2>

                    <p>${escape(selected.email)}</p>

                    <div class="message">
                        <strong>Original enquiry</strong>
                        <p>${escape(selected.message)}</p>
                    </div>

                    ${messages.map(message => `
                        <div class="message ${
                            message.sender === "TrishPixel"
                                ? "admin-message"
                                : ""
                        }">

                            <strong>${escape(message.sender)}</strong>

                            <p>${escape(message.body)}</p>

                        </div>
                    `).join("")}

                    ${form(
                        "reply-form",

                        `<input type="hidden"
                                name="enquiry"
                                value="${escape(selected.id)}">` +

                        textarea("body"),

                        "Send reply and email"
                    )}

                </section>
            `;

        } else {
            content = `
                <section class="panel">

                    <h2>Your inbox</h2>

                    ${enquiries.map(enquiry => {

                        const replied = data.messages.some(
                            message =>
                                message.enquiry === enquiry.id &&
                                message.sender === "TrishPixel"
                        );

                        return `
                            <div class="record">

                                <span class="status-badge">
                                    ${replied ? "Responded" : "Awaiting reply"}
                                </span>

                                <h3>${escape(enquiry.name)}</h3>

                                <p>${escape(enquiry.email)}</p>

                                <p>${escape(enquiry.message.slice(0, 180))}</p>

                                <a class="btn secondary"
                                   href="/admin/enquiries?open=${escape(enquiry.id)}">
                                    Open conversation →
                                </a>

                            </div>
                        `;
                    }).join("") || "<p>No customer enquiries yet.</p>"}

                </section>
            `;
        }
    }

    // ADMIN REVIEWS

    if (page === "reviews") {
        title = "Customer reviews";

        content = `
            <section class="panel">

                <h2>Review moderation</h2>

                ${data.reviews.map(review => `
                    <div class="record">

                        <span class="status-badge">
                            ${review.approved ? "Published" : "Hidden / Pending"}
                        </span>

                        <div class="stars">
                            ${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                        </div>

                        <h3>${escape(review.name)}</h3>

                        <p>${escape(review.body)}</p>

                        <button type="button"
                                class="secondary"
                                data-review="${escape(review.id)}"
                                data-approved="${!review.approved}">

                            ${review.approved ? "Hide review" : "Approve review"}

                        </button>

                    </div>
                `).join("") || "<p>No reviews yet.</p>"}

            </section>
        `;
    }

    // PROJECT LIKES

    if (page === "likes") {
        title = "Project engagement";

        content = `
            <section class="panel">

                <h2>Project likes</h2>

                ${data.projects.map(project => `
                    <div class="record">

                        <h3>${escape(project.title)}</h3>

                        <p>
                            ♡ ${data.likes.filter(
                                like => like.project === project.id
                            ).length} likes
                        </p>

                    </div>
                `).join("") || "<p>No published projects.</p>"}

            </section>
        `;
    }

    // ANALYTICS

    if (page === "analytics") {
        title = "Website analytics";

        content = `
            <div class="metrics">

                <div class="metric">
                    <small>Unique browsers</small>
                    <strong>${uniqueVisitors}</strong>
                </div>

                <div class="metric">
                    <small>Recorded daily visits</small>
                    <strong>${data.visits.length}</strong>
                </div>

                <div class="metric">
                    <small>Enquiries</small>
                    <strong>${enquiries.length}</strong>
                </div>

                <div class="metric">
                    <small>Total likes</small>
                    <strong>${data.likes.length}</strong>
                </div>

            </div>

            <section class="panel">
                <h2>Visitors over the last seven days</h2>

                ${visitorChart(data.visits)}

                <p>
                    Visitor counts are based on unique browser
                    identifiers, not verified individual people.
                </p>
            </section>
        `;
    }

    // SETTINGS

    if (page === "settings") {
        title = "Website settings";

        content = `
            <section class="panel">

                <h2>Company information</h2>

                <p>
                    Update information displayed on your public website.
                </p>

                ${form(
                    "settings-form",

                    field("name", settings.name) +
                    field("tagline", settings.tagline) +
                    textarea("about", settings.about) +
                    textarea("services", settings.services) +

                    field(
                        "email",
                        settings.email || "madakabull@gmail.com",
                        "email"
                    ) +

                    field(
                        "phone",
                        settings.phone || "0834771997",
                        "tel"
                    ),

                    "Save website settings"
                )}

            </section>
        `;
    }

    if (!title) {
        title = "Page not found";
        content = '<a href="/admin">Return to dashboard</a>';
    }

    adminLayout(content, title);

    // SEND ADMIN REPLY

    bindForm("reply-form", async values => {
        const result = await api("admin/reply", values);

        await adminPage();

        notify(result.message);
    });

    // SAVE SETTINGS

    bindForm("settings-form", async values => {
        await api("admin/settings", values);

        notify("Website settings updated successfully.");
    });

    // APPROVE OR HIDE REVIEWS

    document.querySelectorAll("[data-review]").forEach(button => {
        button.onclick = async () => {
            try {
                await api("admin/review", {
                    id: button.dataset.review,

                    approved:
                        button.dataset.approved === "true"
                });

                await adminPage();

                notify("Review status updated.");

            } catch (error) {
                notify(error.message);
            }
        };
    });
}

// =====================================
// START WEBSITE
// =====================================

async function start() {
    try {
        if (currentPath.startsWith("/admin")) {
            await adminPage();
        } else {
            await publicPage();
        }

    } catch (error) {
        root.innerHTML = `
            <main class="container public-main">

                ${back()}

                <section class="panel">
                    <h1>Unable to load</h1>

                    <p>${escape(error.message)}</p>

                    <p>
                        Please try again or contact the company
                        if the problem continues.
                    </p>

                    <button type="button"
                            class="btn"
                            id="retry">
                        Try again
                    </button>
                </section>

            </main>
        `;

        document.getElementById("retry").onclick = () => {
            location.reload();
        };
    }
}

start();
