from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import date
import pyodbc

app = FastAPI(
    title="Finance Dashboard API",
    description="Expense tracker with lightweight, optimized SQL analytics",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_connection():
    return pyodbc.connect(
        "DRIVER={SQL Server};"
        "SERVER=SRIKAR\\PROJECT;"
        "DATABASE=finance_db;"
        "UID=sa;"
        "PWD=111211;"
    )

class Expense(BaseModel):
    user_id: int
    category: str
    amount: float
    description: str
    expense_date: date

class User(BaseModel):
    name: str
    email: str


@app.get("/")
def root():
    return {"message": "Finance Dashboard API is running"}


# ── Users ──────────────────────────────

@app.post("/add-user", tags=["Users"])
def add_user(user: User):
    """Create a new user."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (name, email) VALUES (?, ?)",
            user.name, user.email
        )
        conn.commit()
        return {"message": f"User '{user.name}' created successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if 'conn' in locals():
            conn.close()


@app.get("/users", tags=["Users"])
def get_users():
    """Fetch all users without Pandas."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT user_id, name, email FROM users")
        
        # Get column names dynamically
        columns = [column[0] for column in cursor.description]
        # Zip column names with row data into a dictionary
        users = [dict(zip(columns, row)) for row in cursor.fetchall()]
        
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if 'conn' in locals():
            conn.close()


# ── Expenses ──────────────────────────────

@app.post("/add-expense", tags=["Expenses"])
def add_expense(exp: Expense):
    """Add a new expense entry."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO expenses (user_id, category, amount, description, expense_date)
               VALUES (?, ?, ?, ?, ?)""",
            exp.user_id, 
            exp.category, 
            exp.amount,
            exp.description, 
            str(exp.expense_date)  # Fixed date binding
        )
        conn.commit()
        return {"message": "Expense added successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if 'conn' in locals():
            conn.close()


@app.get("/expenses/{user_id}", tags=["Expenses"])
def get_expenses(user_id: int):
    """Fetch all expenses for a user without Pandas."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM expenses WHERE user_id = ? ORDER BY expense_date DESC",
            user_id
        )
        
        columns = [column[0] for column in cursor.description]
        expenses = []
        
        for row in cursor.fetchall():
            row_dict = dict(zip(columns, row))
            # Convert date objects to strings for clean JSON serialization
            if row_dict.get("expense_date"):
                row_dict["expense_date"] = str(row_dict["expense_date"])
            if row_dict.get("created_at"):
                row_dict["created_at"] = str(row_dict["created_at"])
            expenses.append(row_dict)
            
        return expenses
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if 'conn' in locals():
            conn.close()


@app.delete("/delete-expense/{expense_id}", tags=["Expenses"])
def delete_expense(expense_id: int):
    """Delete an expense by ID."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM expenses WHERE expense_id = ?", expense_id)
        conn.commit()
        return {"message": f"Expense {expense_id} deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if 'conn' in locals():
            conn.close()


# ── Analytics ──────────────────────────────

@app.get("/analytics/{user_id}", tags=["Analytics"])
def get_analytics(user_id: int):
    """
    Returns category-wise totals, monthly totals, and a statistical summary.
    Uses pure, optimized SQL instead of heavy Python libraries.
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT 
                ISNULL(SUM(amount), 0) AS total_spent,
                ISNULL(AVG(amount), 0) AS average_expense,
                ISNULL(MAX(amount), 0) AS max_expense,
                ISNULL(MIN(amount), 0) AS min_expense,
                COUNT(amount) AS total_entries
            FROM expenses 
            WHERE user_id = ?
        """, user_id)
        
        stats_row = cursor.fetchone()
        
        if stats_row.total_entries == 0:
            return {"category_totals": {}, "monthly_totals": {}, "stats": {}}

        stats = {
            "total_spent": round(stats_row.total_spent, 2),
            "average_expense": round(stats_row.average_expense, 2),
            "max_expense": round(stats_row.max_expense, 2),
            "min_expense": round(stats_row.min_expense, 2),
            "total_entries": stats_row.total_entries
        }

        cursor.execute("""
            SELECT category, SUM(amount) 
            FROM expenses 
            WHERE user_id = ? 
            GROUP BY category
        """, user_id)
        category_totals = {row[0]: round(row[1], 2) for row in cursor.fetchall()}

        cursor.execute("""
            SELECT FORMAT(expense_date, 'MMM yyyy'), SUM(amount)
            FROM expenses
            WHERE user_id = ?
            GROUP BY FORMAT(expense_date, 'MMM yyyy')
        """, user_id)
        monthly_totals = {row[0]: round(row[1], 2) for row in cursor.fetchall()}

        return {
            "category_totals": category_totals,
            "monthly_totals": monthly_totals,
            "stats": stats
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if 'conn' in locals():
            conn.close()