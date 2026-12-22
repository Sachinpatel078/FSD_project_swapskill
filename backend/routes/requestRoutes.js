const express = require("express");
const authenticate = require("../middleware/auth");
const { users, requests } = require("../data/store");

const router = express.Router();

// POST /api/requests
router.post("/", authenticate, (req, res) => {
  const targetUserId = String(req.body.targetUserId || "");
  const message = String(req.body.message || "").trim();

  if (!targetUserId) {
    return res.status(400).json({
      success: false,
      message: "Choose a member before sending a request."
    });
  }

  if (targetUserId === req.user.id) {
    return res.status(400).json({
      success: false,
      message: "You cannot send a request to yourself."
    });
  }

  const targetUser = users.find((user) => user.id === targetUserId);
  if (!targetUser) {
    return res.status(404).json({
      success: false,
      message: "Member not found."
    });
  }

  const duplicate = requests.some((request) =>
    request.fromUserId === req.user.id &&
    request.toUserId === targetUserId &&
    request.status === "pending"
  );

  if (duplicate) {
    return res.status(409).json({
      success: false,
      message: "You already have a pending request with this member."
    });
  }

  const request = {
    id: `request_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    fromUserId: req.user.id,
    toUserId: targetUserId,
    message,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  requests.push(request);

  res.status(201).json({
    success: true,
    message: "Skill swap request sent.",
    request
  });
});

// GET /api/requests — requests sent or received by logged-in user
router.get("/", authenticate, (req, res) => {
  const mine = requests
    .filter((request) =>
      request.fromUserId === req.user.id || request.toUserId === req.user.id
    )
    .map((request) => ({
      ...request,
      from: users.find((user) => user.id === request.fromUserId)
        ? { id: request.fromUserId, name: users.find((user) => user.id === request.fromUserId).name }
        : null,
      to: users.find((user) => user.id === request.toUserId)
        ? { id: request.toUserId, name: users.find((user) => user.id === request.toUserId).name }
        : null
    }));

  res.json({ success: true, requests: mine });
});

module.exports = router;