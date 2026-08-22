require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
const DATA_FILE = path.join(__dirname, 'data.json');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!JWT_SECRET) {
  console.error('Lỗi: JWT_SECRET chưa được cấu hình trong file .env');
  process.exit(1);
}

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [] }, null, 2), 'utf8');
  }
}

function readData() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data.users)) {
      return { users: [] };
    }
    return data;
  } catch {
    return { users: [] };
  }
}

function writeData(data) {
  const tempFile = DATA_FILE + '.tmp';
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, DATA_FILE);
}

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email
  };
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token xác thực không hợp lệ hoặc đã hết hạn' });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const data = readData();
    const user = data.users.find(function (u) { return u.id === decoded.id; });

    if (!user) {
      return res.status(401).json({ error: 'Người dùng không tồn tại' });
    }

    req.user = sanitizeUser(user);
    next();
  } catch {
    return res.status(401).json({ error: 'Token xác thực không hợp lệ hoặc đã hết hạn' });
  }
}

app.post('/api/auth/register', async function (req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Email không hợp lệ' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const data = readData();

    const existing = data.users.find(function (u) {
      return u.email === normalizedEmail;
    });

    if (existing) {
      return res.status(409).json({ error: 'Email đã tồn tại' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password: passwordHash
    };

    data.users.push(newUser);
    writeData(data);

    const token = generateToken(newUser);

    res.status(201).json({
      token,
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Lỗi máy chủ, vui lòng thử lại sau' });
  }
});

app.post('/api/auth/login', async function (req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Email không hợp lệ' });
    }

    if (!password) {
      return res.status(400).json({ error: 'Vui lòng nhập mật khẩu' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const data = readData();

    const user = data.users.find(function (u) {
      return u.email === normalizedEmail;
    });

    if (!user) {
      return res.status(401).json({ error: 'Không tìm thấy tài khoản với email này' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Mật khẩu không đúng' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Lỗi máy chủ, vui lòng thử lại sau' });
  }
});

app.get('/api/auth/me', authMiddleware, function (req, res) {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', authMiddleware, function (req, res) {
  res.json({ message: 'Đăng xuất thành công' });
});

app.listen(PORT, function () {
  ensureDataFile();
  console.log('CloudCost Auth Server đang chạy tại http://localhost:' + PORT);
});
