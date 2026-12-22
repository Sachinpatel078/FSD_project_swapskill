// Temporary in-memory data store.
// Data resets whenever the server restarts. MongoDB is intentionally not connected.

const users = [];
const requests = [];

module.exports = { users, requests };