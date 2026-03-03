import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("finance.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT CHECK(type IN ('income', 'expense', 'capital')),
    amount REAL NOT NULL,
    description TEXT,
    date TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    commission_rate REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS withdrawals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    amount REAL NOT NULL,
    date TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id)
  );
`);

// Seed initial capital if not exists
const initialCapital = db.prepare("SELECT value FROM settings WHERE key = 'initial_capital'").get();
if (!initialCapital) {
  db.prepare("INSERT INTO settings (key, value) VALUES ('initial_capital', '0')").run();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/summary", (req, res) => {
    const capital = db.prepare("SELECT value FROM settings WHERE key = 'initial_capital'").get();
    
    const totals = db.prepare(`
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions
    `).get();

    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7); // YYYY-MM

    const daily = db.prepare(`
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions 
      WHERE date LIKE ?
    `).get(today + '%');

    const monthly = db.prepare(`
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions 
      WHERE date LIKE ?
    `).get(thisMonth + '%');

    const totalWithdrawals = db.prepare("SELECT SUM(amount) as total FROM withdrawals").get();

    res.json({
      initialCapital: parseFloat(capital.value),
      totalIncome: totals.total_income || 0,
      totalExpense: totals.total_expense || 0,
      totalWithdrawals: totalWithdrawals.total || 0,
      daily: {
        income: daily.income || 0,
        expense: daily.expense || 0,
        profit: (daily.income || 0) - (daily.expense || 0)
      },
      monthly: {
        income: monthly.income || 0,
        expense: monthly.expense || 0,
        profit: (monthly.income || 0) - (monthly.expense || 0)
      }
    });
  });

  app.post("/api/settings", (req, res) => {
    const { initialCapital } = req.body;
    db.prepare("UPDATE settings SET value = ? WHERE key = 'initial_capital'").run(initialCapital.toString());
    res.json({ success: true });
  });

  app.get("/api/transactions", (req, res) => {
    const transactions = db.prepare("SELECT * FROM transactions ORDER BY date DESC").all();
    res.json(transactions);
  });

  app.post("/api/transactions", (req, res) => {
    const { type, amount, description, date } = req.body;
    const stmt = db.prepare("INSERT INTO transactions (type, amount, description, date) VALUES (?, ?, ?, ?)");
    const info = stmt.run(type, amount, description, date || new Date().toISOString());
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/transactions/:id", (req, res) => {
    db.prepare("DELETE FROM transactions WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/members", (req, res) => {
    const members = db.prepare("SELECT * FROM members").all();
    
    // Calculate earned commission for each member
    // Commission is calculated from total income * rate / 100
    const totalIncome = db.prepare("SELECT SUM(amount) as total FROM transactions WHERE type = 'income'").get().total || 0;
    
    const membersWithBalance = members.map(member => {
      const earned = (totalIncome * member.commission_rate) / 100;
      const withdrawn = db.prepare("SELECT SUM(amount) as total FROM withdrawals WHERE member_id = ?").get(member.id).total || 0;
      return {
        ...member,
        earned,
        withdrawn,
        balance: earned - withdrawn
      };
    });

    res.json(membersWithBalance);
  });

  app.post("/api/members", (req, res) => {
    const { name, commission_rate } = req.body;
    const info = db.prepare("INSERT INTO members (name, commission_rate) VALUES (?, ?)").run(name, commission_rate);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/members/:id", (req, res) => {
    const { name, commission_rate } = req.body;
    db.prepare("UPDATE members SET name = ?, commission_rate = ? WHERE id = ?").run(name, commission_rate, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/members/:id", (req, res) => {
    db.prepare("DELETE FROM members WHERE id = ?").run(req.params.id);
    db.prepare("DELETE FROM withdrawals WHERE member_id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/withdrawals", (req, res) => {
    const withdrawals = db.prepare(`
      SELECT w.*, m.name as member_name 
      FROM withdrawals w 
      JOIN members m ON w.member_id = m.id 
      ORDER BY w.date DESC
    `).all();
    res.json(withdrawals);
  });

  app.post("/api/withdrawals", (req, res) => {
    const { member_id, amount, date } = req.body;
    const info = db.prepare("INSERT INTO withdrawals (member_id, amount, date) VALUES (?, ?, ?)")
      .run(member_id, amount, date || new Date().toISOString());
    res.json({ id: info.lastInsertRowid });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
