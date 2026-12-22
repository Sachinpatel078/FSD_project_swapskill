const express = require("express");
const authenticate = require("../middleware/auth");
const { users } = require("../data/store");
const publicUser = require("../utils/publicUser");

const router = express.Router();

// GET /api/users/me
router.get("/me", authenticate, (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

// PUT /api/users/me
router.put("/me", authenticate, (req, res) => {
  const { bio, teach, learn } = req.body;

  if (bio !== undefined && typeof bio !== "string") {
    return res.status(400).json({
      success: false,
      message: "About me must be text."
    });
  }

  if (teach !== undefined && !Array.isArray(teach)) {
    return res.status(400).json({
      success: false,
      message: "Skills I can teach must be an array."
    });
  }

  if (learn !== undefined && !Array.isArray(learn)) {
    return res.status(400).json({
      success: false,
      message: "Skills I want to learn must be an array."
    });
  }

  const user = users.find((item) => item.id === req.user.id);
  if (bio !== undefined) user.bio = bio.trim();
  if (teach !== undefined) user.teach = teach.map(String).map((s) => s.trim()).filter(Boolean);
  if (learn !== undefined) user.learn = learn.map(String).map((s) => s.trim()).filter(Boolean);

  res.json({
    success: true,
    message: "Profile updated.",
    user: publicUser(user)
  });
});

// GET /api/users?search=python
router.get("/", authenticate, (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase();

  const results = users
    .filter((user) => user.id !== req.user.id)
    .filter((user) => {
      if (!search) return true;
      const searchable = [
        user.name,
        user.bio,
        ...(user.teach || []),
        ...(user.learn || [])
      ].join(" ").toLowerCase();
      return searchable.includes(search);
    })
    .map(publicUser);

  res.json({ success: true, users: results });
});

module.exports = router;