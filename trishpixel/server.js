
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    newEnquiryEmail,
    customerReplyEmail,
    customerFollowUpEmail
} from "./mailer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {
    SUPABASE_URL,
    SUPABASE_KEY,
    SUPABASE_SECRET
} = process.env;

if (
    !SUPABASE_URL ||
    !SUPABASE_KEY ||
    !SUPABASE_SECRET ||
    SUPABASE_SECRET.startsWith("replace")
) {
    throw new Error("Configure Supabase environment variables.");
}

const options = {
    auth: {
        persistSession: false,
        autoRefreshToken: false
    }
};

const db = createClient(
    SUPABASE_URL,
    SUPABASE_SECRET,
    options
);

const auth = createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    options
);

const app = express();

if (process.env.RENDER === "true") {
    app.set("trust proxy", 1);
}

app.use(helmet({
    referrerPolicy: {
        policy: "no-referrer"
    },

    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", "https:", "data:"],
            mediaSrc: ["'self'", "https:"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            connectSrc: ["'self'"],
            upgradeInsecureRequests: null
        }
    }
}));

app.use(express.json({
    limit: "200kb"
}));

app.use("/api", rateLimit({
    windowMs: 60000,
    limit: 120
}));

app.use(express.static(path.join(__dirname, "public")));

app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

// =====================================
// HELPERS
// =====================================

const table = name => db.from("tp_" + name);

async function q(query) {
    const { data, error } = await query;

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

const wrap = fn => (req, res, next) =>
    Promise.resolve()
        .then(() => fn(req, res, next))
        .catch(next);

const str = (value, max = 2000) =>
    String(value ?? "").trim().slice(0, max);

const uuid = value =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        .test(value || "");

const validEmail = email =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function validURL(value) {
    if (!value) return "";

    const link = new URL(value);

    if (!["https:", "http:"].includes(link.protocol)) {
        throw new Error("Invalid website link.");
    }

    return link.href;
}

const admin = wrap(async (req, res, next) => {
    const token = (req.headers.authorization || "")
        .replace(/^Bearer /i, "");

    if (!token) {
        return res.sendStatus(401);
    }

    const { data, error } = await auth.auth.getUser(token);

    if (error || !data.user) {
        return res.sendStatus(401);
    }

    const admins = await q(
        table("admins")
            .select("id")
            .eq("id", data.user.id)
    );

    if (!admins.length) {
        return res.sendStatus(403);
    }

    next();
});

// =====================================
// ADMIN LOGIN
// =====================================

app.post(
    "/api/login",

    rateLimit({
        windowMs: 60000,
        limit: 8
    }),

    wrap(async (req, res) => {
        const { data, error } =
            await auth.auth.signInWithPassword({
                email: str(req.body.email, 200),
                password: String(req.body.password || "")
            });

        if (error || !data.user || !data.session) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const admins = await q(
            table("admins")
                .select("id")
                .eq("id", data.user.id)
        );

        if (!admins.length) {
            return res.status(403).json({
                error: "Administrator access required."
            });
        }

        res.json({
            token: data.session.access_token
        });
    })
);

// =====================================
// PUBLIC WEBSITE DATA
// =====================================

app.get("/api/public", wrap(async (req, res) => {
    const [settings, projects, reviews, likes] =
        await Promise.all([
            q(table("settings").select("*").single()),

            q(
                table("projects")
                    .select("*")
                    .order("created_at", { ascending: false })
            ),

            q(
                table("reviews")
                    .select("name,rating,body")
                    .eq("approved", true)
            ),

            q(table("likes").select("project"))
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

// =====================================
// VISITOR TRACKING
// =====================================

app.post("/api/visit", wrap(async (req, res) => {
    if (!uuid(req.body.visitor)) {
        return res.sendStatus(400);
    }

    await q(
        table("visits").upsert({
            visitor: req.body.visitor,

            day: new Date()
                .toISOString()
                .slice(0, 10)
        }, {
            ignoreDuplicates: true,
            onConflict: "visitor,day"
        })
    );

    res.json({ ok: true });
}));

// =====================================
// PROJECT LIKES
// =====================================

app.post("/api/like", wrap(async (req, res) => {
    if (
        !uuid(req.body.visitor) ||
        !uuid(req.body.project)
    ) {
        return res.sendStatus(400);
    }

    await q(
        table("likes").upsert({
            visitor: req.body.visitor,
            project: req.body.project
        }, {
            ignoreDuplicates: true,
            onConflict: "project,visitor"
        })
    );

    res.json({ ok: true });
}));

// =====================================
// CUSTOMER REVIEWS
// =====================================

app.post("/api/review", wrap(async (req, res) => {
    const name = str(req.body.name, 100);
    const body = str(req.body.body, 2000);
    const rating = Number(req.body.rating);

    if (
        !name ||
        !body ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5
    ) {
        return res.status(400).json({
            error: "Please enter a valid review."
        });
    }

    await q(table("reviews").insert({
        name,
        rating,
        body
    }));

    res.json({ ok: true });
}));

// =====================================
// CUSTOMER ENQUIRIES
// =====================================

app.post(
    "/api/enquiry",

    rateLimit({
        windowMs: 15 * 60000,
        limit: 5
    }),

    wrap(async (req, res) => {
        const name = str(req.body.name, 100);
        const email = str(req.body.email, 200);
        const message = str(req.body.message, 5000);

        if (!name || !validEmail(email) || !message) {
            return res.status(400).json({
                error: "Please complete all required fields."
            });
        }

        const enquiry = await q(
            table("enquiries")
                .insert({ name, email, message })
                .select("token")
                .single()
        );

        const emailSent = await newEnquiryEmail({
            name,
            email,
            message
        });

        res.json({
            token: enquiry.token,
            saved: true,
            emailSent
        });
    })
);

// =====================================
// PRIVATE CUSTOMER CONVERSATIONS
// =====================================

app.get("/api/thread/:token", wrap(async (req, res) => {
    const enquiry = await q(
        table("enquiries")
            .select("id,name,message")
            .eq("token", req.params.token)
            .maybeSingle()
    );

    if (!enquiry) {
        return res.sendStatus(404);
    }

    const messages = await q(
        table("messages")
            .select("sender,body,created_at")
            .eq("enquiry", enquiry.id)
            .order("created_at")
    );

    res.json({
        ...enquiry,
        messages
    });
}));

app.post(
    "/api/thread/:token",

    rateLimit({
        windowMs: 15 * 60000,
        limit: 10
    }),

    wrap(async (req, res) => {
        const body = str(req.body.body, 5000);

        if (!body) {
            return res.status(400).json({
                error: "Enter your message."
            });
        }

        const enquiry = await q(
            table("enquiries")
                .select("id,name,email")
                .eq("token", req.params.token)
                .maybeSingle()
        );

        if (!enquiry) {
            return res.sendStatus(404);
        }

        await q(table("messages").insert({
            enquiry: enquiry.id,
            sender: "Customer",
            body
        }));

        const emailSent = await customerFollowUpEmail({
            name: enquiry.name,
            email: enquiry.email,
            message: body
        });

        res.json({ ok: true, emailSent });
    })
);

// =====================================
// PROTECTED ADMIN ROUTES
// =====================================

app.use("/api/admin", admin);

app.get("/api/admin/data", wrap(async (req, res) => {
    const names = [
        "projects",
        "enquiries",
        "messages",
        "reviews",
        "likes",
        "visits",
        "settings"
    ];

    const results = await Promise.all(
        names.map(async name => [
            name,
            await q(table(name).select("*"))
        ])
    );

    res.json(Object.fromEntries(results));
}));

// =====================================
// ADD OR EDIT PROJECT
// =====================================

app.post("/api/admin/project", wrap(async (req, res) => {
    const body = req.body;

    const gallery = Array.isArray(body.gallery)
        ? body.gallery.slice(0, 20).map(item => ({
            url: validURL(item.url),

            kind: item.kind === "video"
                ? "video"
                : "image"
        })).filter(item => item.url)
        : [];

    const project = {
        title: str(body.title, 150),
        description: str(body.description, 5000),
        url: validURL(body.url),
        media: gallery[0]?.url || "",
        kind: gallery[0]?.kind || "image",
        gallery
    };

    if (!project.title) {
        return res.status(400).json({
            error: "Project title is required."
        });
    }

    if (body.id) {
        if (!uuid(body.id)) {
            return res.sendStatus(400);
        }

        await q(
            table("projects")
                .update(project)
                .eq("id", body.id)
        );
    } else {
        await q(
            table("projects").insert(project)
        );
    }

    res.json({ ok: true });
}));

app.delete(
    "/api/admin/project/:id",

    wrap(async (req, res) => {
        if (!uuid(req.params.id)) {
            return res.sendStatus(400);
        }

        await q(
            table("projects")
                .delete()
                .eq("id", req.params.id)
        );

        res.json({ ok: true });
    })
);

// =====================================
// ADMIN REPLY AND EMAIL DELIVERY
// =====================================

app.post("/api/admin/reply", wrap(async (req, res) => {
    const body = str(req.body.body, 5000);

    if (!uuid(req.body.enquiry) || !body) {
        return res.status(400).json({
            error: "Enter a valid reply."
        });
    }

    const enquiry = await q(
        table("enquiries")
            .select("id,name,email,token")
            .eq("id", req.body.enquiry)
            .single()
    );

    await q(table("messages").insert({
        enquiry: enquiry.id,
        sender: "TrishPixel",
        body
    }));

    const emailSent = await customerReplyEmail({
        name: enquiry.name,
        email: enquiry.email,
        message: body,
        token: enquiry.token
    });

    res.json({
        ok: true,
        emailSent,

        message: emailSent
            ? "Reply saved. Email submitted for delivery."
            : "Reply saved, but email notification failed."
    });
}));

// =====================================
// MANAGE REVIEWS
// =====================================

app.post("/api/admin/review", wrap(async (req, res) => {
    if (!uuid(req.body.id)) {
        return res.sendStatus(400);
    }

    await q(
        table("reviews")
            .update({
                approved: req.body.approved === true
            })
            .eq("id", req.body.id)
    );

    res.json({ ok: true });
}));

// =====================================
// WEBSITE SETTINGS
// =====================================

app.post("/api/admin/settings", wrap(async (req, res) => {
    const settings = {};

    for (const key of [
        "name",
        "tagline",
        "about",
        "services",
        "email",
        "phone"
    ]) {
        if (key in req.body) {
            settings[key] = str(req.body[key], 5000);
        }
    }

    if (settings.email && !validEmail(settings.email)) {
        return res.status(400).json({
            error: "Invalid business email."
        });
    }

    await q(
        table("settings")
            .update(settings)
            .eq("id", 1)
    );

    res.json({ ok: true });
}));

// =====================================
// IMAGE AND VIDEO UPLOADS
// =====================================

const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm"
};

app.post(
    "/api/admin/upload",

    express.raw({
        type: Object.keys(allowedTypes),
        limit: "50mb"
    }),

    wrap(async (req, res) => {
        const type = req.headers["content-type"];
        const extension = allowedTypes[type];

        if (
            !extension ||
            !Buffer.isBuffer(req.body) ||
            !req.body.length
        ) {
            return res.status(400).json({
                error: "Unsupported or empty media file."
            });
        }

        const filename = `${randomUUID()}.${extension}`;

        await q(
            db.storage
                .from("trishpixel-media")
                .upload(filename, req.body, {
                    contentType: type
                })
        );

        const { data } = db.storage
            .from("trishpixel-media")
            .getPublicUrl(filename);

        res.json({
            url: data.publicUrl
        });
    })
);

// =====================================
// WEBSITE PAGES
// =====================================

app.get([
    "/",
    "/services",
    "/portfolio",
    "/reviews",
    "/about",
    "/contact",
    "/terms",
    "/privacy",
    "/thread",
    "/admin",
    "/admin/:page"
], (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

app.use((req, res) => {
    res.status(404).json({
        error: "Page not found."
    });
});

app.use((error, req, res, next) => {
    console.error(
        req.method,
        req.path,
        error.message
    );

    if (res.headersSent) {
        return next(error);
    }

    res.status(error.status === 413 ? 413 : 400).json({
        error: error.status === 413
            ? "File exceeds the upload limit."
            : "Request failed. Check input and server configuration."
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`TrishPixel Design running on port ${PORT}`);
});
