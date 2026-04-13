// ─────────────────────────────────────────
// Config
// ─────────────────────────────────────────
const API      = "http://localhost:8000";
const USER_ID  = 1;   // Change this for multi-user support

// ─────────────────────────────────────────
// Init
// ─────────────────────────────────────────
window.onload = () => {
  // Show today's date in topbar
  const today = new Date();
  document.getElementById("current-date").textContent =
    today.toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" });

  // Set default date in form to today
  document.getElementById("expense-date").value = today.toISOString().split("T")[0];

  // Load dashboard analytics on start
  loadAnalytics();
};

// ─────────────────────────────────────────
// Navigation
// ─────────────────────────────────────────
function showSection(name) {
  // Hide all sections
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(a => a.classList.remove("active"));

  // Show target section
  document.getElementById(`section-${name}`).classList.add("active");

  // Mark nav link active
  const links = document.querySelectorAll(".nav-link");
  const labels = { dashboard:"Dashboard", add:"Add Expense", history:"History", charts:"Charts" };
  links.forEach(link => {
    if (link.textContent.toLowerCase().includes(name.replace("add","add"))) {
      link.classList.add("active");
    }
  });

  // Update page title
  document.getElementById("page-title").textContent = labels[name] || name;

  // Auto-load relevant data
  if (name === "history")  loadHistory();
  if (name === "dashboard") loadAnalytics();
}

// ─────────────────────────────────────────
// Add Expense
// ─────────────────────────────────────────
async function addExpense() {
  const category    = document.getElementById("category").value.trim();
  const amount      = parseFloat(document.getElementById("amount").value);
  const description = document.getElementById("description").value.trim();
  const expDate     = document.getElementById("expense-date").value;
  const msgEl       = document.getElementById("form-msg");

  // Basic validation
  if (!category || !amount || !description || !expDate) {
    msgEl.textContent = "⚠️ Please fill in all fields.";
    msgEl.className   = "form-msg error";
    return;
  }
  if (amount <= 0) {
    msgEl.textContent = "⚠️ Amount must be greater than 0.";
    msgEl.className   = "form-msg error";
    return;
  }

  const payload = {
    user_id: USER_ID,
    category,
    amount,
    description,
    expense_date: expDate
  };

  try {
    msgEl.textContent = "Saving...";
    msgEl.className   = "form-msg";

    const res  = await fetch(`${API}/add-expense`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload)
    });
    const data = await res.json();

    if (res.ok) {
      msgEl.textContent = `✅ ${data.message}`;
      msgEl.className   = "form-msg success";

      // Reset form
      document.getElementById("category").value    = "";
      document.getElementById("amount").value      = "";
      document.getElementById("description").value = "";
    } else {
      throw new Error(data.detail || "Unknown error");
    }
  } catch (err) {
    msgEl.textContent = `❌ Error: ${err.message}`;
    msgEl.className   = "form-msg error";
  }
}

// ─────────────────────────────────────────
// Load Analytics → Dashboard
// ─────────────────────────────────────────
async function loadAnalytics() {
  try {
    const res  = await fetch(`${API}/analytics/${USER_ID}`);
    const data = await res.json();

    const s = data.stats || {};

    // Update stat cards
    setText("stat-total", `₹${fmtNum(s.total_spent   || 0)}`);
    setText("stat-avg",   `₹${fmtNum(s.average_expense|| 0)}`);
    setText("stat-max",   `₹${fmtNum(s.max_expense    || 0)}`);
    setText("stat-min",   `₹${fmtNum(s.min_expense    || 0)}`);

    // Category breakdown table
    const cat    = data.category_totals || {};
    const total  = s.total_spent || 1;
    const tbody  = document.getElementById("category-tbody");
    const sorted = Object.entries(cat).sort((a, b) => b[1] - a[1]);

    tbody.innerHTML = sorted.map(([name, amt]) => {
      const pct = ((amt / total) * 100).toFixed(1);
      return `
        <tr>
          <td><span class="category-badge">${name}</span></td>
          <td><strong>₹${fmtNum(amt)}</strong></td>
          <td>
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="progress-bar-bg" style="flex:1">
                <div class="progress-bar-fill" style="width:${pct}%"></div>
              </div>
              <span style="font-size:0.8rem;color:#64748b;min-width:38px">${pct}%</span>
            </div>
          </td>
        </tr>`;
    }).join("");

  } catch (err) {
    console.error("Analytics error:", err);
  }
}

// ─────────────────────────────────────────
// Load Expense History
// ─────────────────────────────────────────
async function loadHistory() {
  const tbody = document.getElementById("history-tbody");
  tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#aaa;">Loading...</td></tr>`;

  try {
    const res  = await fetch(`${API}/expenses/${USER_ID}`);
    const data = await res.json();

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#aaa;">No expenses found.</td></tr>`;
      return;
    }

    tbody.innerHTML = data.map((exp, i) => `
      <tr>
        <td style="color:#94a3b8">${i + 1}</td>
        <td>${formatDate(exp.expense_date)}</td>
        <td><span class="category-badge">${exp.category}</span></td>
        <td>${exp.description}</td>
        <td><strong>₹${fmtNum(exp.amount)}</strong></td>
        <td>
          <button class="btn-delete" onclick="deleteExpense(${exp.expense_id})" title="Delete">🗑️</button>
        </td>
      </tr>
    `).join("");

  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#e11d48;">❌ Could not load data. Is the server running?</td></tr>`;
  }
}

// ─────────────────────────────────────────
// Delete Expense
// ─────────────────────────────────────────
async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  try {
    const res = await fetch(`${API}/delete-expense/${id}`, { method: "DELETE" });
    if (res.ok) {
      loadHistory();
      loadAnalytics();
    }
  } catch (err) {
    alert("Error deleting expense.");
  }
}

// ─────────────────────────────────────────
// Load Chart
// ─────────────────────────────────────────
async function loadChart() {
  const loading = document.getElementById("chart-loading");
  const imgEl   = document.getElementById("chart-img");

  loading.style.display = "block";
  imgEl.src = "";

  try {
    const res  = await fetch(`${API}/chart/${USER_ID}`);
    const data = await res.json();
    loading.style.display = "none";

    if (data.chart) {
      imgEl.src = `data:image/png;base64,${data.chart}`;
    } else {
      alert("No chart data returned.");
    }
  } catch (err) {
    loading.style.display = "none";
    alert("❌ Could not load chart. Is the server running?");
  }
}

// ─────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function fmtNum(n) {
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function formatDate(str) {
  if (!str) return "-";
  const d = new Date(str);
  return d.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
}
