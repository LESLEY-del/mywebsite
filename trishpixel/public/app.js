
const root = document.querySelector('#app');
const path = location.pathname;

let token = sessionStorage.getItem('adminToken') || '';
let visitor = localStorage.getItem('tpVisitor') ||
    crypto.randomUUID();

localStorage.setItem('tpVisitor', visitor);

const esc = value => String(value ?? '').replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]
);

const note = message => {
    document.querySelector('#notice').textContent = message;
};

async function api(route, body, method = 'POST') {
    const response = await fetch('/api/' + route, {
        method: body === undefined ? 'GET' : method,
        headers: {
            ...(token ? {
                Authorization: 'Bearer ' + token
            } : {}),
            'Content-Type': body instanceof File
                ? body.type
                : 'application/json'
        },
        body: body === undefined
            ? undefined
            : body instanceof File
                ? body
                : JSON.stringify(body)
    });

    if (!response.ok) {
        let error;

        try {
            error = await response.json();
        } catch {}

        throw new Error(
            error?.error || 'Request failed (' + response.status + ')'
        );
    }

    return response.json();
}

const safeUrl = value => {
    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol)
            ? esc(url.href) : '';
    } catch {
        return '';
    }
};

const back = (url, label = 'Back') =>
    `<a class="back" href="${url}">← ${label}</a>`;

const heading = (sub, title) =>
    `<div class="eyebrow">${esc(sub)}</div>
     <h1>${esc(title)}</h1>`;

const brand = name =>
    `<a class="brand" href="/">
        <img src="/logo.png" alt="TrishPixel logo">
        ${esc(name)}
     </a>`;

const contactLinks = settings => {
    const phone = settings.phone || '0834771997';
    const email = settings.email || 'madakabull@gmail.com';

    return `<a href="tel:${esc(phone.replace(/[^+\d]/g, ''))}">
                ${esc(phone)}
            </a> ·
            <a href="mailto:${esc(email)}">${esc(email)}</a>`;
};

const labels = {
    name: 'Name',
    email: 'Email address',
    password: 'Password',
    phone: 'Business phone',
    title: 'Project title',
    description: 'Project description',
    url: 'Live website URL',
    tagline: 'Homepage headline',
    about: 'Company introduction',
    services: 'Services (one per line)',
    body: 'Your message',
    message: 'Tell us about your project'
};

const field = (name, value = '', type = 'text') =>
    `<label>${labels[name] || name}
        <input type="${type}" name="${esc(name)}"
               value="${esc(value)}">
     </label>`;

const area = (name, value = '') =>
    `<label>${labels[name] || name}
        <textarea name="${esc(name)}">${esc(value)}</textarea>
     </label>`;

const form = (id, contents, label = 'Save changes') =>
    `<form id="${id}">
        ${contents}
        <button type="submit">${label}</button>
     </form>`;

function bind(id, callback) {
    document.getElementById(id)?.addEventListener(
        'submit', async event => {
            event.preventDefault();

            const form = event.target;
            const button = form.querySelector(
                'button[type="submit"]'
            );

            button.disabled = true;

            try {
                await callback(
                    Object.fromEntries(new FormData(form)),
                    form
                );
            } catch (error) {
                note(error.message);
            } finally {
                button.disabled = false;
            }
        }
    );
}

const nav = [
    ['/', 'Home'],
    ['/services', 'Services'],
    ['/portfolio', 'Portfolio'],
    ['/reviews', 'Reviews'],
    ['/about', 'About'],
    ['/contact', 'Contact']
];

const adminNav = [
    ['/admin', 'Dashboard'],
    ['/admin/projects', 'Projects'],
    ['/admin/enquiries', 'Enquiries'],
    ['/admin/reviews', 'Reviews'],
    ['/admin/likes', 'Likes'],
    ['/admin/analytics', 'Analytics'],
    ['/admin/settings', 'Settings']
];

const links = items => items.map(([url, name]) =>
    `<a href="${url}"
        class="${path === url ? 'active' : ''}">
        ${name}
     </a>`
).join('');

// SERVICE ILLUSTRATIONS

function illustration(type, description) {
    const content = {
        web: `
            <rect x="110" y="120" width="220" height="25"
                  rx="5" fill="#173c2a"/>
            <rect x="110" y="165" width="170" height="12"
                  rx="4" fill="#a0b9a3"/>
            <rect x="110" y="200" width="120" height="35"
                  rx="6" fill="#23723e"/>
            <rect x="360" y="120" width="220" height="140"
                  rx="10" fill="#b8dcb0"/>
            <path d="M380 235 L430 175 L480 210 L530 150 L560 235"
                  stroke="#23723e" fill="none" stroke-width="8"/>
            <rect x="110" y="280" width="145" height="65"
                  rx="7" fill="#e3eee1"/>
            <rect x="270" y="280" width="145" height="65"
                  rx="7" fill="#e3eee1"/>
            <rect x="430" y="280" width="145" height="65"
                  rx="7" fill="#e3eee1"/>
        `,
        shop: `
            ${[110, 275, 440].map((x, i) => `
                <rect x="${x}" y="140" width="140" height="170"
                      rx="8" fill="#edf3ec"/>
                <rect x="${x + 15}" y="155"
                      width="110" height="80" rx="5"
                      fill="${['#b8dcb0','#e0d9b8','#a5c8b0'][i]}"/>
                <rect x="${x + 15}" y="252"
                      width="80" height="12" fill="#173c2a"/>
                <rect x="${x + 15}" y="275"
                      width="95" height="16" rx="5" fill="#23723e"/>
            `).join('')}
        `,
        redesign: `
            <rect x="110" y="135" width="205" height="195"
                  fill="#eeeeeb" rx="9"/>
            <rect x="130" y="155" width="160" height="14"
                  fill="#999"/>
            <rect x="130" y="190" width="160" height="110"
                  fill="#ccc"/>
            <path d="M330 230 H375 M360 215 L375 230 L360 245"
                  stroke="#23723e" stroke-width="6" fill="none"/>
            <rect x="390" y="135" width="200" height="195"
                  fill="#d6ead1" rx="9"/>
            <rect x="410" y="155" width="125" height="22"
                  fill="#173c2a" rx="4"/>
            <rect x="410" y="196" width="160" height="75"
                  fill="#83bb7e" rx="8"/>
            <rect x="410" y="290" width="95" height="20"
                  fill="#23723e" rx="5"/>
        `,
        maintenance: `
            <rect x="110" y="135" width="230" height="190"
                  rx="10" fill="#edf3ed"/>
            <path d="M125 285 L165 230 L205 250 L260 170 L315 205"
                  stroke="#23723e" stroke-width="7" fill="none"/>
            <path d="M465 125 L550 155 V230
                     Q550 290 465 335
                     Q380 290 380 230 V155 Z"
                  fill="#b8dcb0"/>
            <path d="M415 230 L450 265 L515 180"
                  stroke="#173c2a" stroke-width="12"
                  stroke-linecap="round" fill="none"/>
        `,
        about: `
            <rect x="110" y="130" width="250" height="185"
                  rx="10" fill="#173c2a"/>
            <path d="M180 175 L150 205 L180 235
                     M270 175 L300 205 L270 235
                     M235 155 L205 260"
                  fill="none" stroke="#b9e99b"
                  stroke-width="7" stroke-linecap="round"/>
            <rect x="390" y="140" width="190" height="45"
                  rx="8" fill="#b8dcb0"/>
            <rect x="390" y="210" width="145" height="12"
                  fill="#9cb5a0"/>
            <rect x="390" y="240" width="180" height="12"
                  fill="#9cb5a0"/>
            <rect x="390" y="270" width="110" height="32"
                  rx="6" fill="#23723e"/>
        `
    };

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 700 420">
            <rect width="700" height="420" fill="#e2eee5"/>
            <circle cx="650" cy="40" r="100" fill="#c8e2c7"/>
            <rect x="80" y="55" width="540" height="315"
                  rx="15" fill="white" stroke="#a4b9a8"/>
            <rect x="80" y="55" width="540" height="40"
                  rx="12" fill="#173c2a"/>
            <circle cx="102" cy="75" r="5" fill="#b9e99b"/>
            <circle cx="119" cy="75" r="5" fill="white"/>
            <circle cx="136" cy="75" r="5" fill="white"/>
            ${content[type] || content.web}
        </svg>`;

    return `<img class="illustration"
        src="data:image/svg+xml,${encodeURIComponent(svg)}"
        alt="${esc(description)}">`;
}

const services = [
    {
        title: 'Business websites',
        type: 'web',
        description: 'We create professional, responsive websites that showcase your business, communicate your services and make it easier for customers to contact you.'
    },
    {
        title: 'Online stores',
        type: 'shop',
        description: 'We develop attractive online stores with organised product listings and a clear shopping experience tailored to your business requirements.'
    },
    {
        title: 'Website redesign',
        type: 'redesign',
        description: 'We transform outdated websites into modern, user-friendly platforms with improved navigation, visual design and mobile responsiveness.'
    },
    {
        title: 'Website maintenance',
        type: 'maintenance',
        description: 'We help keep your website useful and functioning through agreed content updates, troubleshooting and maintenance services.'
    }
];

// PROJECT GALLERY

function galleryItems(project) {
    if (Array.isArray(project.gallery) && project.gallery.length) {
        return project.gallery;
    }

    return project.media
        ? [{ url: project.media, kind: project.kind }]
        : [];
}

function gallery(project) {
    const items = galleryItems(project);

    if (!items.length) return '';

    return `
        <div class="gallery" data-gallery>
            <div class="slides">
                ${items.map((item, i) => `
                    <div class="slide ${i === 0 ? 'current' : ''}"
                         aria-hidden="${i !== 0}">
                        ${item.kind === 'video'
                            ? `<video controls preload="metadata"
                                src="${safeUrl(item.url)}"></video>`
                            : `<img loading="lazy"
                                src="${safeUrl(item.url)}"
                                alt="${esc(project.title)} image ${i + 1}">`}
                    </div>
                `).join('')}
            </div>

            ${items.length > 1 ? `
                <div class="gallery-controls">
                    <button data-prev aria-label="Previous slide">←</button>
                    <span data-count>1 / ${items.length}</span>
                    <button data-next aria-label="Next slide">→</button>
                    <button data-play>Play slideshow</button>
                </div>
            ` : ''}
        </div>`;
}

let timers = [];

function startGalleries() {
    timers.forEach(clearInterval);
    timers = [];

    document.querySelectorAll('[data-gallery]').forEach(g => {
        const slides = [...g.querySelectorAll('.slide')];

        if (slides.length < 2) return;

        let index = 0;
        let timer;

        function show(next) {
            slides[index].querySelector('video')?.pause();
            slides[index].classList.remove('current');
            slides[index].setAttribute('aria-hidden', 'true');

            index = (next + slides.length) % slides.length;

            slides[index].classList.add('current');
            slides[index].setAttribute('aria-hidden', 'false');

            g.querySelector('[data-count]').textContent =
                `${index + 1} / ${slides.length}`;
        }

        g.querySelector('[data-prev]').onclick =
            () => show(index - 1);

        g.querySelector('[data-next]').onclick =
            () => show(index + 1);

        g.querySelector('[data-play]').onclick = event => {
            if (timer) {
                clearInterval(timer);
                timer = null;
                event.target.textContent = 'Play slideshow';
            } else {
                timer = setInterval(() => {
                    const video = slides[index].querySelector('video');

                    if (!video || video.paused) show(index + 1);
                }, 4500);

                timers.push(timer);
                event.target.textContent = 'Pause slideshow';
            }
        };
    });
}

const projectCard = project => `
    <article class="project">
        ${gallery(project)}

        <h2>${esc(project.title)}</h2>
        <p>${esc(project.description)}</p>

        <div class="actions">
            ${project.url ? `
                <a class="secondary btn"
                   href="${safeUrl(project.url)}"
                   target="_blank"
                   rel="noopener noreferrer">
                    View live website ↗
                </a>
            ` : ''}

            <button class="secondary" data-like="${esc(project.id)}">
                ♡ ${project.likes || 0}
            </button>
        </div>
    </article>`;

// PUBLIC WEBSITE

async function publicPage() {
    const { settings: s, projects, reviews } = await api('public');

    let body = '';

    const pageName = nav.find(item => item[0] === path)?.[1];

    document.title = (pageName || 'TrishPixel') + ' | ' + s.name;

    if (path === '/') {
        body = `
            <section class="hero">
                <div>
                    ${heading(
                        'Independent web design & development',
                        s.tagline
                    )}

                    <p>${esc(s.about)}</p>

                    <div class="actions">
                        <a class="btn" href="/contact">
                            Start your project →
                        </a>

                        <a class="secondary btn" href="/portfolio">
                            Explore our work
                        </a>
                    </div>
                </div>

                ${illustration('web', 'Modern website illustration')}
            </section>

            <div class="section-heading">
                <h2>Selected work</h2>
                <a href="/portfolio">View all projects →</a>
            </div>

            <div class="grid">
                ${projects.slice(0, 2).map(projectCard).join('') ||
                    '<p>New projects coming soon.</p>'}
            </div>

            <div class="cta">
                <h2>Ready to take your business online?</h2>
                <a class="btn" href="/contact">Get a quote</a>
            </div>`;
    }

    if (path === '/services') {
        const names = s.services.split('\n').filter(Boolean);

        body = `
            ${heading('What we do', 'Our services')}

            <p class="intro">
                Digital solutions designed around your business,
                your customers and your goals.
            </p>

            <div class="service-grid">
                ${names.map((name, i) => {
                    const service = services.find(
                        item => item.title.toLowerCase() ===
                            name.trim().toLowerCase()
                    ) || {
                        title: name,
                        type: 'web',
                        description: 'Contact us to discuss your specific requirements and receive a tailored quote for your project.'
                    };

                    return `
                        <article class="service">
                            ${illustration(service.type, name)}

                            <div class="service-content">
                                <small class="eyebrow">
                                    Service ${i + 1}
                                </small>

                                <h2>${esc(name)}</h2>
                                <p>${esc(service.description)}</p>

                                <a href="/contact">Request a quote →</a>
                            </div>
                        </article>`;
                }).join('')}
            </div>`;
    }

    if (path === '/portfolio') {
        body = `
            ${heading('Our previous work', 'Portfolio')}

            <p class="intro">
                Explore the websites we have developed.
                Browse project pictures, videos and live websites.
            </p>

            <div class="grid">
                ${projects.map(projectCard).join('') ||
                    '<p>Projects will appear here once published.</p>'}
            </div>`;
    }

    if (path === '/about') {
        body = `
            <section class="hero">
                <div>
                    ${heading('Behind the pixels', 'Meet TrishPixel Design')}

                    <p>${esc(s.about)}</p>

                    <p>
                        TrishPixel Design is an independent web
                        design and development business dedicated
                        to helping businesses and individuals
                        establish a strong online presence.
                    </p>

                    <p>
                        We focus on creating websites that combine
                        thoughtful design with useful functionality,
                        making it easier for businesses to connect
                        with their customers.
                    </p>
                </div>

                ${illustration('about', 'Website development illustration')}
            </section>

            <section class="about-section">

                ${illustration('redesign', 'Website redesign illustration')}

                <div>
                    <h2>Our approach</h2>

                    <p>
                        Every business has a different story.
                        We begin by understanding your requirements,
                        your brand and the people you want to reach.
                    </p>

                    <p>
                        Our goal is to create attractive,
                        responsive websites that are straightforward
                        to use and support your business needs.
                    </p>

                    <p>
                        From business websites and online stores
                        to redesigns and maintenance, we aim to
                        provide practical digital solutions.
                    </p>
                </div>
            </section>

            <h2>How we work</h2>

            <div class="grid">
                <article class="panel">
                    <small class="eyebrow">01</small>
                    <h3>Discovery</h3>
                    <p>
                        We discuss your ideas, goals, budget
                        and website requirements.
                    </p>
                </article>

                <article class="panel">
                    <small class="eyebrow">02</small>
                    <h3>Design and development</h3>
                    <p>
                        We create the agreed design and functionality
                        and invite your feedback.
                    </p>
                </article>

                <article class="panel">
                    <small class="eyebrow">03</small>
                    <h3>Review and launch</h3>
                    <p>
                        We review the website, test the agreed
                        features and coordinate its launch.
                    </p>
                </article>
            </div>

            <div class="cta">
                <h2>Let's build something together.</h2>
                <a class="btn" href="/contact">Contact TrishPixel</a>
            </div>`;
    }

    if (path === '/reviews') {
        body = `
            ${heading('Customer experiences', 'Client reviews')}

            ${reviews.map(review => `
                <article class="line">
                    <strong style="color:#23723e">
                        ${'★'.repeat(review.rating)}
                    </strong>

                    <h3>${esc(review.name)}</h3>
                    <p>${esc(review.body)}</p>
                </article>
            `).join('') || '<p>No published reviews yet.</p>'}

            <h2>Leave a review</h2>

            ${form('review',
                field('name') +
                `<label>Rating
                    <select name="rating">
                        ${[5,4,3,2,1].map(n =>
                            `<option value="${n}">${n} stars</option>`
                        ).join('')}
                    </select>
                </label>` +
                area('body'),
                'Submit review'
            )}

            <p>
                Approved reviews and your name will be publicly visible.
                <a href="/privacy">Privacy policy</a>
            </p>`;
    }

    if (path === '/contact') {
        body = `
            ${heading('Let us help you', 'Contact us')}

            <div class="grid">
                <div>
                    <h2>Tell us about your project</h2>

                    <p>
                        Whether you need a new website or want to
                        improve an existing one, get in touch.
                    </p>

                    <h3>Business contact details</h3>
                    <p>${contactLinks(s)}</p>

                    <p>
                        <a class="btn" href="https://wa.me/27834771997"
                           target="_blank" rel="noopener noreferrer">
                            Chat on WhatsApp
                        </a>
                    </p>
                </div>

                ${form('enquiry',
                    field('name') +
                    field('email', '', 'email') +
                    area('message'),
                    'Send enquiry'
                )}
            </div>

            <p>
                By submitting an enquiry, you acknowledge our
                <a href="/privacy">privacy policy</a>.
            </p>`;
    }

    if (path === '/terms') {
        body = `
            ${heading('TrishPixel Design', 'Terms of use')}

            <article class="legal">

                <h2>Website use</h2>
                <p>
                    Visitors must use this website lawfully and
                    must not submit abusive, misleading or
                    unauthorised content.
                </p>

                <h2>Projects and quotations</h2>
                <p>
                    Sending an enquiry is not a binding purchase.
                    Project scope, pricing, payment milestones,
                    revisions, delivery and ownership must be
                    agreed in writing before work begins.
                </p>

                <h2>Hosting and maintenance</h2>
                <p>
                    Third-party hosting and domain charges and
                    maintenance arrangements will be specified
                    in the relevant project agreement.
                </p>

                <h2>Cancellations and refunds</h2>
                <p>
                    Cancellation, refund and support arrangements
                    are subject to the project agreement and
                    applicable South African consumer law.
                    Nothing here excludes rights that cannot
                    lawfully be waived.
                </p>

                <h2>Contact information</h2>
                <p>${contactLinks(s)}</p>

            </article>`;
    }

    if (path === '/privacy') {
        body = `
            ${heading('Your information', 'Privacy policy')}

            <article class="legal">

                <h2>Information we collect</h2>
                <p>
                    We collect names, email addresses, project
                    enquiries, conversation replies and reviews
                    submitted through our website.
                </p>

                <h2>Website analytics</h2>
                <p>
                    A browser-generated identifier is saved locally
                    to count website visitors and prevent duplicate
                    project likes.
                </p>

                <h2>How information is used</h2>
                <p>
                    Information is used to respond to enquiries,
                    communicate about projects, moderate reviews
                    and understand website activity.
                    Approved reviews are publicly displayed.
                </p>

                <h2>Data storage and access</h2>
                <p>
                    Our website uses Render for hosting and
                    Supabase for database and media storage.
                    Customer enquiries are accessible to authorised
                    administrators. Your private conversation link
                    should not be shared with others.
                </p>

                <h2>Retention and your rights</h2>
                <p>
                    Information is retained as needed for enquiries,
                    business records and applicable obligations.
                    You may request access, correction or deletion
                    of your information, subject to applicable law.
                </p>

                <h2>Privacy enquiries</h2>
                <p>${contactLinks(s)}</p>
                <p>
                    You may also contact the South African
                    <a href="https://inforegulator.org.za/">
                        Information Regulator
                    </a>.
                </p>

            </article>`;
    }

    if (path === '/thread') {
        const key = new URLSearchParams(location.search).get('token');
        const thread = await api('thread/' + encodeURIComponent(key));

        body = `
            ${heading('Private conversation', 'Your enquiry')}

            <p>${esc(thread.message)}</p>

            ${thread.messages.map(message => `
                <div class="thread">
                    <strong>${esc(message.sender)}</strong>
                    <p>${esc(message.body)}</p>
                </div>
            `).join('')}

            ${form('thread', area('body'), 'Send reply')}

            <p>
                Bookmark this private link so you can read future replies.
            </p>`;
    }

    root.innerHTML = `
        <header>
            ${brand(s.name)}
            <nav>${links(nav)}</nav>
        </header>

        <main>
            ${path === '/' ? '' : back(
                path === '/thread' ? '/contact' : '/',
                path === '/thread' ? 'Back to contact' : 'Back to home'
            )}

            ${body}
        </main>

        <footer>
            <div>
                ${brand(s.name)}
                <p>${contactLinks(s)}</p>
            </div>

            <div class="footer-links">
                <a href="/terms">Terms of use</a>
                <a href="/privacy">Privacy policy</a>
                <a href="/admin">Admin</a>
            </div>

            <small>
                © ${new Date().getFullYear()} ${esc(s.name)}
            </small>
        </footer>`;

    startGalleries();

    api('visit', { visitor }).catch(() => {});

    document.querySelectorAll('[data-like]').forEach(button => {
        button.onclick = async () => {
            try {
                await api('like', {
                    visitor,
                    project: button.dataset.like
                });

                await publicPage();
                note('Thank you for supporting our work!');
            } catch (error) {
                note(error.message);
            }
        };
    });

    bind('review', async (data, form) => {
        await api('review', data);
        form.reset();
        note('Your review has been submitted for approval.');
    });

    bind('enquiry', async data => {
        const result = await api('enquiry', data);
        location.href = '/thread?token=' +
            encodeURIComponent(result.token);
    });

    bind('thread', async data => {
        const key = new URLSearchParams(location.search).get('token');
        await api('thread/' + encodeURIComponent(key), data);
        await publicPage();
        note('Reply sent.');
    });
}

// ADMIN LOGIN AND DASHBOARD

async function adminPage() {

    if (!token) {
        root.innerHTML = `
            <main class="login-page">
                ${back('/', 'Back to website')}
                ${brand('TrishPixel Design')}
                ${heading('Private workspace', 'Admin login')}

                ${form('login',
                    field('email', '', 'email') +
                    field('password', '', 'password'),
                    'Sign in'
                )}
            </main>`;

        bind('login', async data => {
            token = (await api('login', data)).token;
            sessionStorage.setItem('adminToken', token);
            location.href = '/admin';
        });

        return;
    }

    let d;

    try {
        d = await api('admin/data');
    } catch (error) {
        if (error.message.includes('401') ||
            error.message.includes('403')) {
            sessionStorage.removeItem('adminToken');
            token = '';
            return adminPage();
        }

        throw error;
    }

    const s = d.settings[0];
    const page = path.split('/')[2] || 'dashboard';

    const visitors = new Set(
        d.visits.map(visit => visit.visitor)
    ).size;

    const average = d.reviews.length
        ? (d.reviews.reduce((sum, r) => sum + r.rating, 0) /
            d.reviews.length).toFixed(1)
        : '—';

    let body = page === 'dashboard'
        ? back('/', 'Back to website')
        : back('/admin', 'Back to dashboard');

    body += heading(
        'Management workspace',
        page === 'dashboard'
            ? 'Overview'
            : page.charAt(0).toUpperCase() + page.slice(1)
    );

    function bars() {
        const days = Array.from({ length: 7 }, (_, i) =>
            new Date(Date.now() - (6 - i) * 86400000)
                .toISOString().slice(0, 10)
        );

        const counts = days.map(day =>
            d.visits.filter(visit => visit.day === day).length
        );

        return days.map((day, i) => `
            <div class="bar">
                <small>${day}</small>
                <i style="width:${
                    counts[i] / Math.max(1, ...counts) * 65
                }%"></i>
                ${counts[i]}
            </div>
        `).join('');
    }

    if (page === 'dashboard') {
        body += `
            <p>Welcome back, Trish. Here is your business activity.</p>

            <div class="grid">
                ${[
                    ['Website visitors', visitors, '/admin/analytics',
                        'Unique browsers'],
                    ['Total enquiries', d.enquiries.length,
                        '/admin/enquiries', 'Open inbox'],
                    ['Project likes', d.likes.length, '/admin/likes',
                        'View engagement'],
                    ['Average rating', average, '/admin/reviews',
                        'Manage feedback']
                ].map(([name, value, url, description]) => `
                    <a class="metric" href="${url}">
                        <small>${name}</small>
                        <strong>${value}</strong>
                        <span>${description} →</span>
                    </a>
                `).join('')}
            </div>

            <div class="quick-actions">
                <a class="btn" href="/admin/projects?new=1">
                    + Add new project
                </a>

                <a class="secondary btn" href="/admin/enquiries">
                    Read enquiries
                </a>

                <a class="secondary btn" href="/admin/settings">
                    Edit website
                </a>
            </div>

            <section class="panel">
                <h2>Visitor activity</h2>
                <p>Last seven days</p>
                ${bars()}
            </section>

            <h2>Recent enquiries</h2>

            ${d.enquiries.slice().sort(
                (a, b) => b.created_at.localeCompare(a.created_at)
            ).slice(0, 5).map(enquiry => `
                <div class="line">
                    <strong>${esc(enquiry.name)}</strong>
                    <p>${esc(enquiry.message.slice(0, 100))}</p>
                </div>
            `).join('') || '<p>No enquiries yet.</p>'}

            <a href="/admin/enquiries">View all enquiries →</a>`;
    }

    if (page === 'analytics') {
        body += `
            <div class="panel">
                <h2>${visitors} unique browsers</h2>
                <p>Website activity for the past seven days.</p>
                ${bars()}
                <small>
                    Visitor counts identify browsers, not individual people.
                </small>
            </div>`;
    }

    if (page === 'projects') {
        const editId = new URLSearchParams(location.search).get('edit');
        const project = d.projects.find(p => p.id === editId) || {};

        body += `
            <h2>${project.id ? 'Edit project' : 'Add a project'}</h2>

            ${form('project',
                `<input type="hidden" name="id"
                    value="${esc(project.id || '')}">` +
                field('title', project.title) +
                area('description', project.description) +
                field('url', project.url, 'url') +

                `<h3>Project media gallery</h3>
                <p>
                    Select up to 20 images or videos.
                    Each file can be up to 50 MB.
                    Uncheck existing items to remove them
                    from the project gallery.
                </p>

                ${galleryItems(project).map((m, i) => `
                    <label class="keep-media">
                        <input type="checkbox" name="keep"
                               value="${i}" checked>
                        ${m.kind === 'video' ? 'Video' : 'Image'} ${i + 1}
                    </label>
                `).join('')}

                <label>Upload pictures or videos
                    <input type="file" name="files" multiple
                      accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm">
                </label>`, 'Save project'
            )}

            <h2>Published projects</h2>

            ${d.projects.map(project => `
                <div class="line">
                    <h3>${esc(project.title)}</h3>
                    <p>${galleryItems(project).length} media files</p>

                    <div class="actions">
                        <a class="secondary btn"
                           href="?edit=${esc(project.id)}">Edit</a>

                        <button class="secondary"
                          data-delete="${esc(project.id)}">
                            Delete
                        </button>
                    </div>
                </div>
            `).join('') || '<p>No projects yet.</p>'}`;
    }

    if (page === 'enquiries') {
        body += d.enquiries.slice().sort(
            (a, b) => b.created_at.localeCompare(a.created_at)
        ).map(enquiry => `
            <section class="panel">
                <h2>${esc(enquiry.name)}</h2>
                <small>${esc(enquiry.email)}</small>
                <p>${esc(enquiry.message)}</p>

                ${d.messages.filter(
                    message => message.enquiry === enquiry.id
                ).sort((a, b) =>
                    a.created_at.localeCompare(b.created_at)
                ).map(message => `
                    <div class="thread">
                        <strong>${esc(message.sender)}</strong>
                        <p>${esc(message.body)}</p>
                    </div>
                `).join('')}

                ${form('reply-' + enquiry.id,
                    area('body'), 'Send reply')}
            </section>
            <br>
        `).join('') || '<p>No enquiries yet.</p>';
    }

    if (page === 'reviews') {
        body += d.reviews.map(review => `
            <article class="line">
                <strong>${esc(review.name)} · ${review.rating}/5</strong>
                <p>${esc(review.body)}</p>

                <button data-review="${esc(review.id)}"
                        data-approved="${!review.approved}">
                    ${review.approved ? 'Hide review' : 'Approve review'}
                </button>
            </article>
        `).join('') || '<p>No reviews yet.</p>';
    }

    if (page === 'likes') {
        body += d.projects.map(project => `
            <div class="line">
                <h3>${esc(project.title)}</h3>

                <p>
                    ♡ ${d.likes.filter(
                        like => like.project === project.id
                    ).length} likes
                </p>
            </div>
        `).join('') || '<p>No projects yet.</p>';
    }

    if (page === 'settings') {
        body += `
            <p>Manage the public information displayed on your website.</p>

            ${form('settings',
                field('name', s.name) +
                field('tagline', s.tagline) +
                area('about', s.about) +
                area('services', s.services) +
                field('phone', s.phone || '0834771997', 'tel') +
                field('email', s.email || 'madakabull@gmail.com', 'email')
            )}`;
    }

    root.innerHTML = `
        <div class="admin">
            <aside>
                ${brand(s.name)}

                <nav>${links(adminNav)}</nav>

                <a href="/">View website ↗</a>

                <p>
                    <button id="logout" class="secondary">
                        Sign out
                    </button>
                </p>
            </aside>

            <main>${body}</main>
        </div>`;

    document.querySelector('#logout').onclick = () => {
        sessionStorage.removeItem('adminToken');
        location.href = '/admin';
    };

    bind('project', async (data, form) => {
        const existing = d.projects.find(
            project => project.id === data.id
        ) || {};

        const existingItems = galleryItems(existing);

        const kept = [...form.querySelectorAll(
            '[name="keep"]:checked'
        )].map(item => existingItems[Number(item.value)]);

        const files = [...form.elements.files.files];

        if (kept.length + files.length > 20) {
            throw new Error('Maximum 20 files per project.');
        }

        if (files.some(file => file.size > 50 * 1024 * 1024)) {
            throw new Error('Each file must be 50 MB or less.');
        }

        data.gallery = kept;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            note(`Uploading ${i + 1} of ${files.length}...`);

            const uploaded = await api('admin/upload', file);

            data.gallery.push({
                url: uploaded.url,
                kind: file.type.startsWith('video/')
                    ? 'video' : 'image'
            });
        }

        data.media = data.gallery[0]?.url || '';
        data.kind = data.gallery[0]?.kind || 'image';

        delete data.files;
        delete data.keep;

        await api('admin/project', data);

        location.href = '/admin/projects';
    });

    bind('settings', async data => {
        await api('admin/settings', data);
        note('Business settings saved.');
        await adminPage();
    });

    d.enquiries.forEach(enquiry => {
        bind('reply-' + enquiry.id, async data => {
            await api('admin/reply', {
                ...data,
                enquiry: enquiry.id
            });

            await adminPage();
            note('Reply sent successfully.');
        });
    });

    document.querySelectorAll('[data-delete]').forEach(button => {
        button.onclick = async () => {
            if (!confirm('Delete this project?')) return;

            try {
                await api(
                    'admin/project/' + button.dataset.delete,
                    {},
                    'DELETE'
                );

                await adminPage();
                note('Project deleted.');
            } catch (error) {
                note(error.message);
            }
        };
    });

    document.querySelectorAll('[data-review]').forEach(button => {
        button.onclick = async () => {
            try {
                await api('admin/review', {
                    id: button.dataset.review,
                    approved: button.dataset.approved === 'true'
                });

                await adminPage();
                note('Review updated.');
            } catch (error) {
                note(error.message);
            }
        };
    });
}

// INITIALISE WEBSITE

(path.startsWith('/admin') ? adminPage() : publicPage())
    .catch(error => {
        root.innerHTML = `
            <main>
                ${back('/', 'Back to website')}
                <h1>Unable to load</h1>
                <p>${esc(error.message)}</p>
                <p>Please check the server and database setup.</p>
            </main>`;
    });
