# 💰 Personal Finance Dashboard

A full-stack expense tracker with analytics — built with HTML, CSS, FastAPI, Python (Pandas, NumPy, Matplotlib), and MSSQL.

---

## 📁 Project Structure

```
finance-dashboard/
├── backend/
│   ├── main.py               ← FastAPI app (all routes)
│   └── requirements.txt      ← Python dependencies
├── frontend/
│   ├── index.html            ← Main UI
│   ├── style.css             ← Styling
│   └── app.js                ← API calls & interactivity
└── database/
    └── schema.sql            ← MSSQL tables + seed data
```

---

## ⚙️ Setup Instructions

### Step 1 — Database (MSSQL)

1. Open SQL Server Management Studio (SSMS)
2. Open `database/schema.sql`
3. Run the script — it creates the database, tables, and inserts sample data

---

### Step 2 — Backend (FastAPI)

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload
```

Server runs at: `http://localhost:8000`  
Swagger API docs: `http://localhost:8000/docs`

> **Note:** Update the DB connection string in `main.py` if your SQL Server has a different name or uses SQL auth:
> ```python
> "DRIVER={SQL Server};SERVER=YOUR_SERVER;DATABASE=finance_db;Trusted_Connection=yes"
> ```

---

### Step 3 — Frontend

Just open `frontend/index.html` in your browser. No server needed.

> Make sure the FastAPI backend is running first, otherwise data won't load.

---

## 🚀 Features

| Feature | Technology Used |
|---|---|
| Add & delete expenses | FastAPI POST/DELETE + MSSQL |
| Category breakdown table | Pandas `groupby` |
| Stats (total, avg, max, min) | NumPy (sum, mean, max, min, std) |
| 4-panel analytics chart | Matplotlib (pie, bar, line, horizontal bar) |
| Responsive sidebar layout | Pure HTML + CSS |

---

## 🎤 Interview Talking Points

- **MSSQL**: "I designed a normalized schema with a foreign key between `users` and `expenses`"
- **FastAPI**: "I used Pydantic models for request validation and automatic Swagger docs"
- **Pandas**: "I loaded SQL results into DataFrames for groupby aggregations"
- **NumPy**: "I used NumPy arrays for statistical calculations on expense amounts"
- **Matplotlib**: "I generated a 4-panel chart server-side and sent it as a base64 string to the frontend"
