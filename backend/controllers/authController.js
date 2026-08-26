const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { users } = require('../models/userModel');
const jwtConfig = require('../config/jwtConfig');

exports.register = async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  users.push({ username, password: hashedPassword });
  res.status(201).json({ message: "User registered successfully" });
};

exports.login = async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ username }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
  res.json({ token });
};

exports.protectedRoute = (req, res) => {
  res.json({ message: `Hello ${req.user.username}, you accessed a protected route!` });
};
