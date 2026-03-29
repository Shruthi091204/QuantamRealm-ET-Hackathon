const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const DB_FILE = path.join(__dirname, 'users.json');

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

const getUsers = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const saveUsers = (users) => fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));

app.post('/api/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  
  const users = getUsers();
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'User already exists' });
  
  const newUser = {
    id: Date.now().toString(),
    name, email, password,
    profile: {} // Empty profile till built by AI
  };
  users.push(newUser);
  saveUsers(users);
  
  res.json({ message: 'Signup successful', user: newUser });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ message: 'Login successful', user });
});

app.post('/api/profile', (req, res) => {
  const { userId, profileData } = req.body;
  const users = getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx !== -1) {
    users[idx].profile = { ...users[idx].profile, ...profileData };
    saveUsers(users);
    res.json({ success: true, user: users[idx] });
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
