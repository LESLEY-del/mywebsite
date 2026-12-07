
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';

const {
    SUPABASE_URL,
    SUPABASE_KEY,
    SUPABASE_SECRET
} = process.env;

if (!SUPABASE_URL || !SUPABASE_KEY || !SUPABASE_SECRET) {
    throw new Error('Missing Supabase environment variables');
}

const db = createClient(SUPABASE_URL, SUPABASE_SECRET, {
    auth: {
        persistSession: false,
        autoRefreshToken: false
    }
});

const auth = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
        persistSession: false,
        autoRefreshToken: false
    }
});

const app = express();

app.set('trust proxy', 1);

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            imgSrc: ["'self'", 'https:', 'data:'],
            mediaSrc: ["'self'", 'https:'],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            upgradeInsecureRequests: null
        }
    }
}));

app.use(express.json({ limit: '100kb' }));

app.use('/api', rateLimit({
    windowMs: 60000,
    limit: 120
}));

app.use(express.static('public'));

const q = async query => {
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
};

const table = name => db.from('tp_' + name);

const wrap = fn => (req, res, next) =>
    Promise.resolve()
        .then(() => fn(req, res, next))
        .catch(next);

const str = (value, length = 2000) =>
    String(value ?? '').trim().slice(0, length);

const uuid = value =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        .test(value || '');

function validUrl(value) {
    if (!value) return '';

    const parsed = new URL(value);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Invalid website URL');
    }

    return parsed.href;
}

// ADMIN AUTHENTICATION

const admin = wrap(async (req, res, next) => {
    const token = (req.headers.authorization || '')
        .replace(/^Bearer /, '');

    if (!token) return res.sendStatus(401);

    const { data, error } = await auth.auth.getUser(token);

    if (error || !data?.user) {
        return res.sendStatus(401);
    }

    const admins = await q(
        table('admins').select('id').eq('id', data.user.id)
    );

    if (!admins.length) return res.sendStatus(403);

    next();
});

app.post('/api/login',
    rateLimit({
        windowMs: 60000,
        limit: 8
    }),
    wrap(async (req, res) => {
        const { data, error } =
            await auth.auth.signInWithPassword({
                email: str(req.body.email, 254),
                password: req.body.password
            });

        if (error || !data?.user || !data?.session) {
            return res.status(401).json({
                error: 'Invalid admin credentials'
            });
        }

        const admins = await q(
            table('admins').select('id').eq('id', data.user.id)
        );

        if (!admins.length) {
            return res.status(401).json({
                error: 'Invalid admin credentials'
            });
        }

        res.json({ token: data.session.access_token });
    })
);

// PUBLIC WEBSITE

app.get('/api/public', wrap(async (req, res) => {
    const [settings, projects, reviews, likes] =
        await Promise.all([
            q(table('settings').select('*').single()),
            q(table('projects').select('*')
                .order('created_at', { ascending: false })),
            q(table('reviews').select('name,rating,body')
                .eq('approved', true)),
            q(table('likes').select('project'))
        ]);

    res.json({
        settings,
        projects: projects.map(project => ({
            ...project,
            likes: likes.filter(
                like => like.project === project.id
            ).length
        })),
        reviews
    });
}));

// WEBSITE VISITORS

app.post('/api/visit', wrap(async (req, res) => {
    if (!uuid(req.body.visitor)) return res.sendStatus(400);

    await q(table('visits').upsert({
        visitor: req.body.visitor,
        day: new Date().toISOString().slice(0, 10)
    }, {
        ignoreDuplicates: true,
        onConflict: 'visitor,day'
    }));

    res.json({ ok: true });
}));

// PROJECT LIKES

app.post('/api/like', wrap(async (req, res) => {
    if (!uuid(req.body.visitor) ||
        !uuid(req.body.project)) {
        return res.sendStatus(400);
    }

    await q(table('likes').upsert({
        visitor: req.body.visitor,
        project: req.body.project
    }, {
        ignoreDuplicates: true,
        onConflict: 'project,visitor'
    }));

    res.json({ ok: true });
}));

// REVIEWS

app.post('/api/review', wrap(async (req, res) => {
    const name = str(req.body.name, 100);
    const body = str(req.body.body);
    const rating = Number(req.body.rating);

    if (!name || !body || !Number.isInteger(rating) ||
        rating < 1 || rating > 5) {
        return res.status(400).json({
            error: 'Please complete your review.'
        });
    }

    await q(table('reviews').insert({
        name, rating, body
    }));

    res.json({ ok: true });
}));

// CUSTOMER ENQUIRIES

app.post('/api/enquiry', wrap(async (req, res) => {
    const { name, email, message } = req.body;

    if (!str(name) ||
        !/^\S+@\S+\.\S+$/.test(email) ||
        !str(message)) {
        return res.status(400).json({
            error: 'Please complete all fields.'
        });
    }

    const enquiry = await q(
        table('enquiries').insert({
            name: str(name, 100),
            email: str(email, 200),
            message: str(message, 5000)
        }).select('token').single()
    );

    res.json(enquiry);
}));

app.get('/api/thread/:token', wrap(async (req, res) => {
    if (!uuid(req.params.token)) return res.sendStatus(404);

    const enquiry = await q(
        table('enquiries')
            .select('id,name,message')
            .eq('token', req.params.token)
            .maybeSingle()
    );

    if (!enquiry) return res.sendStatus(404);

    const messages = await q(
        table('messages')
            .select('sender,body,created_at')
            .eq('enquiry', enquiry.id)
            .order('created_at')
    );

    res.json({ ...enquiry, messages });
}));

app.post('/api/thread/:token', wrap(async (req, res) => {
    if (!uuid(req.params.token)) return res.sendStatus(404);

    const body = str(req.body.body, 5000);

    if (!body) return res.sendStatus(400);

    const enquiry = await q(
        table('enquiries').select('id')
            .eq('token', req.params.token)
            .maybeSingle()
    );

    if (!enquiry) return res.sendStatus(404);

    await q(table('messages').insert({
        enquiry: enquiry.id,
        sender: 'Customer',
        body
    }));

    res.json({ ok: true });
}));

// PROTECTED ADMIN ROUTES

app.use('/api/admin', admin);

app.get('/api/admin/data', wrap(async (req, res) => {
    const names = [
        'projects',
        'enquiries',
        'messages',
        'reviews',
        'likes',
        'visits',
        'settings'
    ];

    const results = await Promise.all(
        names.map(async name => [
            name,
            await q(table(name).select('*'))
        ])
    );

    res.json(Object.fromEntries(results));
}));

// SAVE PROJECT WITH MULTIPLE IMAGES AND VIDEOS

app.post('/api/admin/project', wrap(async (req, res) => {
    const b = req.body;

    if (!str(b.title)) {
        return res.status(400).json({
            error: 'Project title is required'
        });
    }

    if (b.id && !uuid(b.id)) return res.sendStatus(400);

    if (Array.isArray(b.gallery) && b.gallery.length > 20) {
        return res.status(400).json({
            error: 'Maximum 20 media files per project'
        });
    }

    const project = {
        title: str(b.title, 150),
        description: str(b.description, 5000),
        url: validUrl(b.url),
        media: validUrl(b.media),
        kind: b.kind === 'video' ? 'video' : 'image'
    };

    if (Array.isArray(b.gallery)) {
        project.gallery = b.gallery.map(item => ({
            url: validUrl(item.url),
            kind: item.kind === 'video' ? 'video' : 'image'
        })).filter(item => item.url);
    }

    await q(
        b.id
            ? table('projects').update(project).eq('id', b.id)
            : table('projects').insert(project)
    );

    res.json({ ok: true });
}));

app.delete('/api/admin/project/:id', wrap(async (req, res) => {
    if (!uuid(req.params.id)) return res.sendStatus(400);

    await q(
        table('projects').delete().eq('id', req.params.id)
    );

    res.json({ ok: true });
}));

// ADMIN REPLIES

app.post('/api/admin/reply', wrap(async (req, res) => {
    const body = str(req.body.body, 5000);

    if (!uuid(req.body.enquiry) || !body) {
        return res.sendStatus(400);
    }

    await q(table('messages').insert({
        enquiry: req.body.enquiry,
        sender: 'TrishPixel',
        body
    }));

    res.json({ ok: true });
}));

// APPROVE REVIEWS

app.post('/api/admin/review', wrap(async (req, res) => {
    if (!uuid(req.body.id) ||
        typeof req.body.approved !== 'boolean') {
        return res.sendStatus(400);
    }

    await q(table('reviews')
        .update({ approved: req.body.approved })
        .eq('id', req.body.id));

    res.json({ ok: true });
}));

// BUSINESS SETTINGS

app.post('/api/admin/settings', wrap(async (req, res) => {
    const fields = [
        'name', 'tagline', 'about',
        'services', 'email', 'phone'
    ];

    const settings = Object.fromEntries(
        fields.map(key => [key, str(req.body[key], 5000)])
    );

    await q(table('settings').update(settings).eq('id', 1));

    res.json({ ok: true });
}));

// MEDIA UPLOADS

const mediaTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'video/mp4': 'mp4',
    'video/webm': 'webm'
};

app.post('/api/admin/upload',
    express.raw({
        type: Object.keys(mediaTypes),
        limit: '50mb'
    }),
    wrap(async (req, res) => {
        const type = req.headers['content-type'];
        const ext = mediaTypes[type];

        if (!ext || !Buffer.isBuffer(req.body) ||
            !req.body.length) {
            return res.status(400).json({
                error: 'Unsupported media file'
            });
        }

        const filePath = randomUUID() + '.' + ext;

        await q(db.storage
            .from('trishpixel-media')
            .upload(filePath, req.body, {
                contentType: type
            }));

        const { data } = db.storage
            .from('trishpixel-media')
            .getPublicUrl(filePath);

        res.json({ url: data.publicUrl });
    })
);

// FRONTEND PAGES

app.get([
    '/',
    '/services',
    '/portfolio',
    '/reviews',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/thread',
    '/admin',
    '/admin/:page'
], (req, res) => {
    res.sendFile('index.html', { root: 'public' });
});

// ERROR HANDLING

app.use((err, req, res, next) => {
    console.error(req.method, req.path, err.message);

    if (res.headersSent) return next(err);

    res.status(err.status === 413 ? 413 : 400).json({
        error: err.status === 413
            ? 'File is too large.'
            : 'Request failed. Check server configuration.'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log('TrishPixel Design running on port ' + PORT);
});
