import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Helper to read DB
async function readDB() {
  const data = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(data);
}

// Helper to write DB
async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// Routes

// User Profile
app.get('/api/user', async (req, res) => {
  const db = await readDB();
  res.json(db.user);
});

app.post('/api/user', async (req, res) => {
  const db = await readDB();
  db.user = { ...db.user, ...req.body };
  await writeDB(db);
  res.json(db.user);
});

// Expenses
app.get('/api/expenses', async (req, res) => {
  const db = await readDB();
  res.json(db.expenses);
});

app.post('/api/expenses', async (req, res) => {
  const db = await readDB();
  const newExpense = { ...req.body, id: uuidv4() };
  db.expenses.unshift(newExpense);
  await writeDB(db);
  res.json(newExpense);
});

app.delete('/api/expenses/:id', async (req, res) => {
  const db = await readDB();
  db.expenses = db.expenses.filter(e => e.id !== req.params.id);
  await writeDB(db);
  res.status(204).send();
});

// Category Budgets
app.get('/api/budgets', async (req, res) => {
  const db = await readDB();
  res.json(db.categoryBudgets);
});

app.post('/api/budgets', async (req, res) => {
  const db = await readDB();
  db.categoryBudgets = req.body;
  await writeDB(db);
  res.json(db.categoryBudgets);
});

// Categories
app.get('/api/categories', async (req, res) => {
  const db = await readDB();
  res.json(db.categories);
});

app.post('/api/categories', async (req, res) => {
  const db = await readDB();
  db.categories = req.body;
  await writeDB(db);
  res.json(db.categories);
});

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
