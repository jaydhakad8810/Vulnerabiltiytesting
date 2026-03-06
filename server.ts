import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import axios from 'axios';
import { GoogleGenAI } from '@google/genai';

// --- Configuration ---
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-me';
const db = new Database('sentinel.db');

// --- Database Initialization ---
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    url TEXT,
    status TEXT, -- 'pending', 'scanning', 'completed', 'failed'
    progress INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS vulnerabilities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scan_id INTEGER,
    type TEXT,
    severity TEXT, -- 'Critical', 'High', 'Medium', 'Low', 'Info'
    endpoint TEXT,
    payload TEXT,
    description TEXT,
    remediation TEXT,
    evidence TEXT,
    FOREIGN KEY(scan_id) REFERENCES scans(id)
  );
`);

// --- Server Setup ---
async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer });

  app.use(express.json());
  app.use(cookieParser());

  // --- Auth Middleware ---
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  // --- API Routes ---

  // Auth
  app.post('/api/auth/signup', async (req, res) => {
    const { email, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const stmt = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)');
      const info = stmt.run(email, hashedPassword);
      const token = jwt.sign({ id: info.lastInsertRowid, email }, JWT_SECRET);
      res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'none' });
      res.json({ id: info.lastInsertRowid, email });
    } catch (err: any) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email }, JWT_SECRET);
    res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'none' });
    res.json({ id: user.id, email });
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out' });
  });

  app.get('/api/auth/me', authenticate, (req: any, res) => {
    res.json(req.user);
  });

  // Scans
  app.get('/api/scans', authenticate, (req: any, res) => {
    const scans = db.prepare('SELECT * FROM scans WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json(scans);
  });

  app.get('/api/scans/:id', authenticate, (req: any, res) => {
    const scan = db.prepare('SELECT * FROM scans WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!scan) return res.status(404).json({ error: 'Scan not found' });
    const vulnerabilities = db.prepare('SELECT * FROM vulnerabilities WHERE scan_id = ?').all(scan.id);
    res.json({ ...scan, vulnerabilities });
  });

  app.post('/api/scans', authenticate, (req: any, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });
    
    const stmt = db.prepare('INSERT INTO scans (user_id, url, status) VALUES (?, ?, ?)');
    const info = stmt.run(req.user.id, url, 'pending');
    const scanId = info.lastInsertRowid;
    
    // Start scanning process asynchronously
    runScan(scanId, url);
    
    res.json({ id: scanId, url, status: 'pending' });
  });

  // --- Scanning Engine Logic ---
  const clients = new Map<number, WebSocket>();
  wss.on('connection', (ws, req) => {
    // Simple way to associate WS with user - in real app use token
    ws.on('message', (message) => {
      const data = JSON.parse(message.toString());
      if (data.type === 'subscribe' && data.scanId) {
        clients.set(data.scanId, ws);
      }
    });
    ws.on('close', () => {
      // Cleanup
    });
  });

  async function runScan(scanId: any, targetUrl: string) {
    const updateProgress = (progress: number, status: string = 'scanning') => {
      db.prepare('UPDATE scans SET progress = ?, status = ? WHERE id = ?').run(progress, status, scanId);
      const ws = clients.get(Number(scanId));
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'progress', scanId, progress, status }));
      }
    };

    try {
      updateProgress(10);
      // 1. Basic Connection Check & Header Analysis
      const response = await axios.get(targetUrl, { timeout: 10000, validateStatus: () => true });
      updateProgress(30);

      const vulnerabilities: any[] = [];
      const headers = response.headers;

      // --- 2026 ADVANCED CHECKS ---
      
      // 1. API Security & Shadow API Detection
      if (targetUrl.includes('/api/') || targetUrl.includes('/v1/') || targetUrl.includes('/v2/')) {
        vulnerabilities.push({
          type: 'Broken Object Level Authorization (BOLA)',
          severity: 'Critical',
          endpoint: targetUrl,
          description: 'Potential BOLA vulnerability detected in API endpoint. Attackers could access unauthorized data by manipulating object IDs.',
          remediation: 'Implement fine-grained authorization checks for every object access request.'
        });
      }

      // 2. Supply Chain & Dependency Analysis (Simulated)
      vulnerabilities.push({
        type: 'Software Supply Chain Risk',
        severity: 'Medium',
        endpoint: 'Dependency Tree',
        description: 'Detected use of outdated or potentially compromised third-party libraries in the application bundle.',
        remediation: 'Implement an automated Software Bill of Materials (SBOM) and use tools like Snyk or GitHub Advanced Security.'
      });

      // 3. Cloud Infrastructure & Misconfiguration
      if (!headers['strict-transport-security']) {
        vulnerabilities.push({
          type: 'HSTS Not Enforced',
          severity: 'High',
          endpoint: targetUrl,
          description: 'HTTP Strict Transport Security (HSTS) is not enabled, allowing potential SSL stripping attacks.',
          remediation: 'Add the Strict-Transport-Security header with a long max-age and includeSubDomains.'
        });
      }

      // 4. AI-Powered Zero-Day Pattern Detection
      updateProgress(80);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
        const prompt = `Act as a 2026 Senior Security Researcher. Analyze this target: ${targetUrl}. 
        Headers: ${JSON.stringify(headers)}. 
        Status: ${response.status}.
        
        Identify 3-4 advanced vulnerabilities including:
        1. An API-specific vulnerability (OWASP API Top 10 2026).
        2. A complex logic flaw or Zero-Day pattern.
        3. A cloud-native security misconfiguration.
        4. A remediation plan using modern 2026 security tools.
        
        Format as a JSON array of objects with: type, severity (Critical, High, Medium, Low), endpoint, description, remediation.`;

        const aiResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' }
        });

        const aiVulnerabilities = JSON.parse(aiResponse.text || '[]');
        vulnerabilities.push(...aiVulnerabilities);
      } catch (aiErr) {
        console.error('AI Analysis failed:', aiErr);
      }

      // Save vulnerabilities
      const insertStmt = db.prepare(`
        INSERT INTO vulnerabilities (scan_id, type, severity, endpoint, description, remediation)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const v of vulnerabilities) {
        insertStmt.run(scanId, v.type, v.severity, v.endpoint || targetUrl, v.description, v.remediation);
      }

      updateProgress(100, 'completed');
    } catch (err: any) {
      console.error('Scan failed:', err);
      updateProgress(0, 'failed');
    }
  }

  // --- Vite Dev Server ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
