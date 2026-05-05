const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const hpp = require("hpp");
const connectDB = require("./config/db");

console.log("[server] Bootstrapping...");

dotenv.config();
console.log("[server] Env loaded");
connectDB();
console.log("[server] DB connect invoked");

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'"],
        "img-src": ["'self'", "data:", "https://res.cloudinary.com"],
        "script-src": ["'self'", "'unsafe-inline'"],
        "style-src": ["'self'", "'unsafe-inline'"],
        "font-src": ["'self'"],
        "connect-src": ["'self'", "https://res.cloudinary.com"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use((req, res, next) => {
  if (process.env.NODE_ENV === "production" && req.headers["x-forwarded-proto"] !== "https") {
    return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
  }
  return next();
});

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Data sanitization against NoSQL injection
app.use(mongoSanitize());

// Prevent parameter pollution
app.use(hpp());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests from this IP, please try again in 15 minutes",
});

app.use("/api", limiter);

const normalizeOrigin = (value) => (value || "").replace(/\/$/, "");
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .map(normalizeOrigin);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = normalizeOrigin(origin);
      const isAllowed = allowedOrigins.includes(normalizedOrigin);
      const isVercelPreview = /\.vercel\.app$/.test(
        new URL(normalizedOrigin).hostname
      );

      if (isAllowed || isVercelPreview) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
const authRoutes = require("./routes/authRoutes");
const playerRoutes = require("./routes/playerRoutes");
const matchRoutes = require("./routes/matchRoutes");
const galleryRoutes = require("./routes/galleryRoutes");
const hofRoutes = require("./routes/hofRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const leadershipRoutes = require("./routes/leadershipRoutes");
const monthlyContributionRoutes = require("./routes/monthlyContributionRoutes");

console.log("[server] Route types:", {
  authRoutes: typeof authRoutes,
  playerRoutes: typeof playerRoutes,
  matchRoutes: typeof matchRoutes,
  galleryRoutes: typeof galleryRoutes,
  hofRoutes: typeof hofRoutes,
  announcementRoutes: typeof announcementRoutes,
  uploadRoutes: typeof uploadRoutes,
  notificationRoutes: typeof notificationRoutes,
  leadershipRoutes: typeof leadershipRoutes,
  monthlyContributionRoutes: typeof monthlyContributionRoutes,
});

app.use("/api/auth", authRoutes);
app.use("/api/players", playerRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/hof", hofRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/leadership", leadershipRoutes);
app.use("/api/contributions", monthlyContributionRoutes);

app.get("/", (req, res) => {
  res.json({ message: "🏆 Skyliners Hub backend is live" });
});

app.get("/api", (req, res) => {
  res.json({ message: "🏆 Skyliners Hub API is running!" });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Error handling middleware (must be last)
app.use((err, req, res, next) => {
  console.error("[error]", err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
console.log("[server] Listen call registered");