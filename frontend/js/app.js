const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("swapskill_token");
}

function saveSession(data) {
  localStorage.setItem("swapskill_token", data.token);
  localStorage.setItem("swapskill_user", JSON.stringify(data.user));
}

function clearSession() {
  localStorage.removeItem("swapskill_token");
  localStorage.removeItem("swapskill_user");
}

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("swapskill_user") || "null");
  } catch {
    return null;
  }
}

async function apiRequest(endpoint, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = { success: false, message: "Unexpected server response." };
  }

  if (response.status === 401 && endpoint !== "/auth/login" && endpoint !== "/auth/register") {
    clearSession();
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

function showMessage(elementId, message, isError = false) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.textContent = message;
  element.style.color = isError ? "#c0392b" : "#5940ce";
}

function parseSkills(value) {
  return value.split(",").map((skill) => skill.trim()).filter(Boolean);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function requireLogin() {
  if (!getToken()) {
    window.location.href = "/login.html";
    return false;
  }
  return true;
}

document.addEventListener("DOMContentLoaded", () => {
  // Registration form
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = registerForm.querySelector("button[type='submit']");
      button.disabled = true;
      button.textContent = "Creating account...";

      try {
        const data = await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value
          })
        });
        saveSession(data);
        window.location.href = "/dashboard.html";
      } catch (error) {
        showMessage("formMessage", error.message, true);
        button.disabled = false;
        button.textContent = "Create account →";
      }
    });
  }

  // Login form
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = loginForm.querySelector("button[type='submit']");
      button.disabled = true;
      button.textContent = "Logging in...";

      try {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: document.getElementById("email").value.trim(),
            password: document.getElementById("password").value
          })
        });
        saveSession(data);
        window.location.href = "/dashboard.html";
      } catch (error) {
        showMessage("formMessage", error.message, true);
        button.disabled = false;
        button.textContent = "Log in →";
      }
    });
  }

  // Logout buttons
  document.querySelectorAll("#logoutButton").forEach((button) => {
    button.addEventListener("click", () => {
      clearSession();
      window.location.href = "/";
    });
  });

  // Dashboard
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    if (!requireLogin()) return;
    loadDashboard();

    profileForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = profileForm.querySelector("button[type='submit']");
      button.disabled = true;

      try {
        const data = await apiRequest("/users/me", {
          method: "PUT",
          body: JSON.stringify({
            teach: parseSkills(document.getElementById("teach").value),
            learn: parseSkills(document.getElementById("learn").value),
            bio: document.getElementById("bio").value.trim()
          })
        });
        localStorage.setItem("swapskill_user", JSON.stringify(data.user));
        updateDashboardCounts(data.user);
        showMessage("profileMessage", "Your profile has been updated.");
      } catch (error) {
        showMessage("profileMessage", error.message, true);
      } finally {
        button.disabled = false;
      }
    });
  }

  // Discover page
  const memberCards = document.getElementById("memberCards");
  if (memberCards) {
    if (!requireLogin()) return;
    loadMembers("");
    const searchButton = document.getElementById("searchButton");
    const searchInput = document.getElementById("searchInput");
    searchButton.addEventListener("click", () => loadMembers(searchInput.value.trim()));
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") loadMembers(searchInput.value.trim());
    });
  }
});

async function loadDashboard() {
  try {
    const data = await apiRequest("/users/me");
    const user = data.user;
    document.getElementById("welcomeName").textContent = user.name.split(" ")[0];
    document.getElementById("teach").value = (user.teach || []).join(", ");
    document.getElementById("learn").value = (user.learn || []).join(", ");
    document.getElementById("bio").value = user.bio || "";
    updateDashboardCounts(user);
    await loadRequests();
  } catch (error) {
    showMessage("profileMessage", error.message, true);
  }
}

function updateDashboardCounts(user) {
  document.getElementById("teachCount").textContent = (user.teach || []).length;
  document.getElementById("learnCount").textContent = (user.learn || []).length;
}

async function loadRequests() {
  const container = document.getElementById("requestList");
  try {
    const data = await apiRequest("/requests");
    if (!data.requests.length) {
      container.textContent = "You haven't sent or received any requests yet.";
      return;
    }

    container.innerHTML = data.requests.map((request) => {
      const outgoing = request.fromUserId === getSavedUser()?.id;
      const otherName = outgoing ? request.to?.name : request.from?.name;
      const direction = outgoing ? "Sent to" : "Received from";
      return `<p><strong>${direction} ${escapeHtml(otherName || "member")}</strong><br>Status: ${escapeHtml(request.status)}</p>`;
    }).join("");
  } catch (error) {
    container.textContent = error.message;
  }
}

async function loadMembers(search) {
  const container = document.getElementById("memberCards");
  container.innerHTML = "<p class='muted'>Searching members...</p>";

  try {
    const data = await apiRequest(`/users?search=${encodeURIComponent(search)}`);
    if (!data.users.length) {
      container.innerHTML = "<p class='muted'>No members found. Try a different skill or name.</p>";
      return;
    }

    container.innerHTML = data.users.map((user) => {
      const teachTags = (user.teach || []).map((skill) => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join("") || "Not added yet";
      const learnTags = (user.learn || []).map((skill) => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join("") || "Not added yet";

      return `
        <article class="member-card">
          <h3>${escapeHtml(user.name)}</h3>
          <p>${escapeHtml(user.bio || "Open to learning and sharing skills.")}</p>
          <strong>Can teach</strong>
          <p>${teachTags}</p>
          <strong>Wants to learn</strong>
          <p>${learnTags}</p>
          <button class="button send-request" type="button" data-user-id="${escapeHtml(user.id)}">Send swap request</button>
        </article>`;
    }).join("");

    container.querySelectorAll(".send-request").forEach((button) => {
      button.addEventListener("click", async () => {
        button.disabled = true;
        button.textContent = "Sending...";
        try {
          const result = await apiRequest("/requests", {
            method: "POST",
            body: JSON.stringify({ targetUserId: button.dataset.userId })
          });
          showMessage("discoverMessage", result.message);
          button.textContent = "Request sent ✓";
        } catch (error) {
          showMessage("discoverMessage", error.message, true);
          button.disabled = false;
          button.textContent = "Send swap request";
        }
      });
    });
  } catch (error) {
    container.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
  }
}