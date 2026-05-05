const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const {
  register, login, getMe, getUsers,
  updateUserRole, deleteUser, updateProfile,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");
const { uploadPlayer } = require("../config/cloudinary");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts, please try again later." },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protect, getMe);
router.put("/profile", protect, uploadPlayer.single("profilePhoto"), updateProfile);
router.get("/users", protect, requireRole("admin"), getUsers);
router.put("/users/:id/role", protect, requireRole("admin"), updateUserRole);
router.delete("/users/:id", protect, requireRole("admin"), deleteUser);

module.exports = router;
