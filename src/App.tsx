import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Search, 
  History, 
  LayoutDashboard, 
  LogOut, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
  User as UserIcon,
  Zap,
  Lock,
  FileText,
  BookOpen,
  ShieldCheck,
  Code2,
  Globe,
  Database,
  FolderTree,
  Terminal,
  Share2,
  UploadCloud,
  Cpu,
  Activity,
  Target,
  MessageSquare,
  Send,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import { cn, SEVERITY_COLORS, SEVERITY_BORDER } from './constants';
import { User, Scan, Vulnerability } from './types';

// --- API Service ---
const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

// --- Components ---

const Navbar = ({ user, onLogout }: { user: User | null, onLogout: () => void }) => (
  <nav className="fixed top-0 left-0 right-0 h-16 bg-black/90 backdrop-blur-md border-b border-white/10 z-50 flex items-center justify-between px-6">
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
          <Shield className="text-black w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">Sentinel<span className="text-emerald-500">AI</span></span>
      </div>
      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[10px] font-mono text-emerald-500 mt-1 font-bold">v4.0.0 PLATINUM</span>
    </div>
    
    {user && (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <UserIcon size={16} />
          <span>{user.email}</span>
        </div>
        <button 
          onClick={onLogout}
          className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
        >
          <LogOut size={20} />
        </button>
      </div>
    )}
  </nav>
);

const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'scanner', label: 'Deep Scan', icon: Search },
    { id: 'agent', label: 'AI Security Agent', icon: MessageSquare },
    { id: 'history', label: 'Scan History', icon: History },
    { id: 'guide', label: 'Security Guide', icon: BookOpen },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-black border-r border-white/10 p-4 hidden md:block">
      <div className="space-y-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
              activeTab === tab.id 
                ? "bg-emerald-500 text-black font-semibold shadow-lg shadow-emerald-500/20" 
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <tab.icon size={20} />
            {tab.label}
          </button>
        ))}
      </div>
    </aside>
  );
};

// --- Pages ---

const Dashboard = ({ scans }: { scans: Scan[] }) => {
  const totalScans = scans.length;
  const completedScans = scans.filter(s => s.status === 'completed').length;
  
  const allVulnerabilities = scans.flatMap(s => s.vulnerabilities || []);
  const severityCounts = allVulnerabilities.reduce((acc: any, v) => {
    acc[v.severity] = (acc[v.severity] || 0) + 1;
    return acc;
  }, {});

  const chartData = [
    { name: 'Critical', value: severityCounts.Critical || 0, color: '#dc2626' },
    { name: 'High', value: severityCounts.High || 0, color: '#f97316' },
    { name: 'Medium', value: severityCounts.Medium || 0, color: '#eab308' },
    { name: 'Low', value: severityCounts.Low || 0, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Security Intelligence</h2>
          <p className="text-gray-500">Real-time threat monitoring and predictive risk analysis.</p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2">
            <Activity size={16} className="text-emerald-500" />
            <span className="text-xs font-bold text-emerald-500 uppercase">System Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-zinc-900/50 border border-white/10 p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target size={64} className="text-white" />
          </div>
          <p className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-1">Risk Score</p>
          <h3 className="text-4xl font-bold text-red-500">84<span className="text-sm text-gray-600 ml-1">/100</span></h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-red-400">
            <AlertTriangle size={12} />
            <span>High Risk Detected</span>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-white/10 p-6 rounded-2xl">
          <p className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-1">Active Threats</p>
          <h3 className="text-4xl font-bold text-white">{allVulnerabilities.length}</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-emerald-400">
            <CheckCircle size={12} />
            <span>3 Mitigated Today</span>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-white/10 p-6 rounded-2xl">
          <p className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-1">Attack Surface</p>
          <h3 className="text-4xl font-bold text-blue-500">1.2k<span className="text-sm text-gray-600 ml-1">Nodes</span></h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-blue-400">
            <Globe size={12} />
            <span>Global Coverage</span>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-white/10 p-6 rounded-2xl">
          <p className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-1">AI Confidence</p>
          <h3 className="text-4xl font-bold text-emerald-500">99.2%</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-emerald-400">
            <Cpu size={12} />
            <span>Neural Engine v4</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-zinc-900/50 border border-white/10 p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-lg font-bold text-white">Vulnerability Vectors</h4>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-white/5 rounded-lg text-[10px] text-gray-400 hover:text-white transition-colors">7 Days</button>
              <button className="px-3 py-1 bg-emerald-500 text-black rounded-lg text-[10px] font-bold">30 Days</button>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey="name" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px', padding: '12px' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-zinc-900/50 border border-white/10 p-6 rounded-3xl flex flex-col">
          <h4 className="text-lg font-bold text-white mb-6">Attack Surface Map</h4>
          <div className="flex-1 relative flex items-center justify-center">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/5 via-transparent to-transparent"></div>
            <div className="relative w-48 h-48 border-2 border-emerald-500/20 rounded-full flex items-center justify-center animate-pulse">
              <div className="w-32 h-32 border border-emerald-500/40 rounded-full flex items-center justify-center">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <Shield className="text-emerald-500" size={32} />
                </div>
              </div>
              {/* Floating Nodes */}
              {[0, 72, 144, 216, 288].map((deg, i) => (
                <div 
                  key={i}
                  className="absolute w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  style={{ 
                    transform: `rotate(${deg}deg) translate(96px) rotate(-${deg}deg)` 
                  }}
                />
              ))}
            </div>
          </div>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">External Endpoints</span>
              <span className="text-white font-mono">412</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Cloud Assets</span>
              <span className="text-white font-mono">89</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">API Gateways</span>
              <span className="text-white font-mono">12</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Scanner = ({ onScanStart }: { onScanStart: (url: string) => void }) => {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    onScanStart(url);
    setUrl('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 py-12">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-bold text-white tracking-tight">Scan your <span className="text-emerald-500">Infrastructure</span></h2>
        <p className="text-gray-400 text-lg">Enter a URL to perform a deep security audit powered by advanced AI models.</p>
      </div>

      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative flex items-center bg-zinc-900 rounded-2xl p-2 border border-white/10">
          <Search className="ml-4 text-gray-500" size={24} />
          <input
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 bg-transparent border-none focus:ring-0 text-white px-4 py-4 text-lg placeholder:text-gray-600"
            required
          />
          <button
            type="submit"
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-8 py-4 rounded-xl transition-all flex items-center gap-2"
          >
            <Zap size={20} />
            Start Scan
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
        {[
          { icon: Lock, title: 'SQL Injection', desc: 'Detect database vulnerabilities' },
          { icon: Zap, title: 'XSS Detection', desc: 'Find script injection flaws' },
          { icon: Shield, title: 'Header Audit', desc: 'Verify security configurations' }
        ].map((item, i) => (
          <div key={i} className="bg-zinc-900/50 border border-white/5 p-6 rounded-2xl hover:border-emerald-500/30 transition-colors">
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-4">
              <item.icon className="text-emerald-500" size={24} />
            </div>
            <h4 className="text-white font-semibold mb-2">{item.title}</h4>
            <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const ScanHistory = ({ scans, onSelectScan }: { scans: Scan[], onSelectScan: (s: Scan) => void }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-bold text-white">Scan History</h2>
      <button className="text-emerald-500 text-sm font-medium hover:underline">Export All</button>
    </div>

    <div className="bg-zinc-900/50 border border-white/10 rounded-2xl overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-white/10 bg-white/5">
            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Target URL</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Date</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Status</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Vulnerabilities</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-400 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {scans.map(scan => (
            <tr key={scan.id} className="hover:bg-white/5 transition-colors group">
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <ExternalLink size={14} className="text-gray-600" />
                  <span className="text-white font-medium truncate max-w-[300px]">{scan.url}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-gray-400 text-sm">
                {new Date(scan.created_at).toLocaleString()}
              </td>
              <td className="px-6 py-4">
                <span className={cn(
                  "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  scan.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'
                )}>
                  {scan.status}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-1">
                  {scan.vulnerabilities?.length ? (
                    <span className="text-white font-bold">{scan.vulnerabilities.length}</span>
                  ) : (
                    <span className="text-gray-600">0</span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <button 
                  onClick={() => onSelectScan(scan)}
                  className="text-emerald-500 hover:text-emerald-400 font-medium text-sm"
                >
                  View Report
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const ReportView = ({ scan, onBack }: { scan: Scan, onBack: () => void }) => {
  const vulnerabilities = scan.vulnerabilities || [];
  const [selectedVuln, setSelectedVuln] = useState<Vulnerability | null>(vulnerabilities[0] || null);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-gray-400 hover:text-white flex items-center gap-2 text-sm">
          <ChevronRight size={16} className="rotate-180" />
          Back to History
        </button>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm hover:bg-white/10 transition-colors flex items-center gap-2">
            <FileText size={16} />
            Download PDF
          </button>
          <button className="px-4 py-2 bg-emerald-500 text-black font-bold rounded-xl text-sm hover:bg-emerald-400 transition-colors">
            Share Report
          </button>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-white/10 p-8 rounded-3xl space-y-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white">Security Audit Report</h2>
            <p className="text-gray-400 font-mono text-sm">{scan.url}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-500 text-xs uppercase tracking-widest font-bold">Scan ID</p>
            <p className="text-white font-mono">#{scan.id.toString().padStart(6, '0')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {['Critical', 'High', 'Medium', 'Low'].map(sev => {
            const count = vulnerabilities.filter(v => v.severity === sev).length;
            return (
              <div key={sev} className={cn("p-4 rounded-2xl border bg-black/40", SEVERITY_BORDER[sev as keyof typeof SEVERITY_BORDER])}>
                <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{sev}</p>
                <p className="text-2xl font-bold">{count}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-lg font-semibold text-white px-2">Findings</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {vulnerabilities.map(v => (
              <button
                key={v.id}
                onClick={() => setSelectedVuln(v)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl border transition-all duration-200",
                  selectedVuln?.id === v.id 
                    ? "bg-white/10 border-white/20 shadow-xl" 
                    : "bg-zinc-900/30 border-white/5 hover:bg-white/5"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", SEVERITY_COLORS[v.severity])}>
                    {v.severity}
                  </span>
                </div>
                <p className="text-white font-medium text-sm line-clamp-1">{v.type}</p>
                <p className="text-gray-500 text-xs truncate mt-1">{v.endpoint}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedVuln ? (
            <div className="bg-zinc-900/50 border border-white/10 rounded-3xl p-8 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className={cn("px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider", SEVERITY_COLORS[selectedVuln.severity])}>
                    {selectedVuln.severity}
                  </span>
                  <h3 className="text-2xl font-bold text-white">{selectedVuln.type}</h3>
                </div>
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-xs text-emerald-500">
                  {selectedVuln.endpoint}
                </div>
              </div>

              <div className="space-y-6">
                <section className="space-y-3">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Description</h4>
                  <div className="text-gray-300 leading-relaxed text-sm bg-white/5 p-4 rounded-2xl">
                    {selectedVuln.description}
                  </div>
                </section>

                <section className="space-y-3">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Remediation Steps</h4>
                  <div className="prose prose-invert prose-sm max-w-none bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-2xl">
                    <ReactMarkdown>{selectedVuln.remediation}</ReactMarkdown>
                  </div>
                </section>

                {selectedVuln.payload && (
                  <section className="space-y-3">
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Proof of Concept</h4>
                    <pre className="bg-black p-4 rounded-xl border border-white/5 text-xs text-red-400 overflow-x-auto">
                      {selectedVuln.payload}
                    </pre>
                  </section>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center bg-zinc-900/20 border border-dashed border-white/10 rounded-3xl p-12 text-center">
              <div className="space-y-4">
                <Shield className="mx-auto text-gray-700" size={48} />
                <p className="text-gray-500">Select a vulnerability to view detailed analysis and remediation steps.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SecurityGuide = () => {
  const guides = [
    {
      title: "SQL Injection (SQLi)",
      term: "CWE-89: Improper Neutralization of Special Elements used in an SQL Command",
      description: "Occurs when untrusted data is inserted into a database query, allowing attackers to manipulate the query logic.",
      prevention: [
        "Use **Prepared Statements** (Parameterized Queries) for all database interactions.",
        "Utilize **Object-Relational Mapping (ORM)** libraries which handle escaping automatically.",
        "Implement **Principle of Least Privilege** for database accounts.",
        "Validate and sanitize all user inputs against a strict allowlist."
      ],
      icon: Database
    },
    {
      title: "Cross-Site Scripting (XSS)",
      term: "CWE-79: Improper Neutralization of Input During Web Page Generation",
      description: "Allows attackers to inject malicious scripts into web pages viewed by other users.",
      prevention: [
        "Apply **Context-Aware Output Encoding** (e.g., HTML entity encoding).",
        "Implement a strict **Content Security Policy (CSP)** to restrict script sources.",
        "Use modern frontend frameworks (React/Vue) that auto-escape content.",
        "Set the `HttpOnly` flag on sensitive cookies to prevent script access."
      ],
      icon: Code2
    },
    {
      title: "Cross-Site Request Forgery (CSRF)",
      term: "CWE-352: Cross-Site Request Forgery",
      description: "Tricks a victim into submitting a malicious request to a web application where they are authenticated.",
      prevention: [
        "Use **Anti-CSRF Tokens** (Synchronizer Token Pattern) for state-changing requests.",
        "Set the `SameSite` attribute on cookies to `Lax` or `Strict`.",
        "Verify the `Origin` and `Referer` headers on the server side.",
        "Implement re-authentication for sensitive actions (e.g., password change)."
      ],
      icon: ShieldCheck
    },
    {
      title: "Broken Authentication",
      term: "CWE-287: Improper Authentication",
      description: "Weaknesses in authentication mechanisms that allow attackers to compromise passwords, keys, or session tokens.",
      prevention: [
        "Implement **Multi-Factor Authentication (MFA)**.",
        "Use strong, slow hashing algorithms like **Argon2** or **bcrypt** with unique salts.",
        "Enforce password complexity and rotation policies.",
        "Implement account lockout and rate limiting for login attempts."
      ],
      icon: Lock
    },
    {
      title: "Insecure Security Headers",
      term: "CWE-693: Protection Mechanism Failure",
      description: "Missing or misconfigured HTTP response headers that leave the application vulnerable to various attacks.",
      prevention: [
        "**HSTS**: Enforce HTTPS connections (`Strict-Transport-Security`).",
        "**X-Frame-Options**: Prevent Clickjacking (`DENY` or `SAMEORIGIN`).",
        "**X-Content-Type-Options**: Prevent MIME-sniffing (`nosniff`).",
        "**Referrer-Policy**: Control how much referrer information is shared."
      ],
      icon: Globe
    },
    {
      title: "Sensitive Data Exposure",
      term: "CWE-311: Missing Encryption of Sensitive Data",
      description: "Failure to adequately protect sensitive information like PII, credentials, or financial data.",
      prevention: [
        "Encrypt data **at rest** using strong algorithms (AES-256).",
        "Encrypt data **in transit** using TLS 1.2+.",
        "Disable caching for pages containing sensitive data.",
        "Avoid storing sensitive data unless absolutely necessary (Data Minimization)."
      ],
      icon: Shield
    },
    {
      title: "Directory Traversal",
      term: "CWE-22: Improper Limitation of a Pathname to a Restricted Directory",
      description: "Allows attackers to access files and directories that are stored outside the web root folder.",
      prevention: [
        "**Avoid passing user-supplied input** directly to file system APIs.",
        "Use **Allowlists** for permitted file names and extensions.",
        "**Normalize paths** before use to resolve `../` sequences.",
        "Run the application in a **chroot jail** or containerized environment."
      ],
      icon: FolderTree
    },
    {
      title: "Command Injection",
      term: "CWE-77: Improper Neutralization of Special Elements used in a Command",
      description: "Occurs when an application executes system commands using untrusted input.",
      prevention: [
        "**Avoid using shell execution functions** (e.g., `exec`, `system`) with user input.",
        "Use **built-in library APIs** instead of shell commands (e.g., use a library for image processing instead of calling `ImageMagick` via shell).",
        "Implement strict input validation using **regular expressions**.",
        "Use **parameterized APIs** for system calls where possible."
      ],
      icon: Terminal
    },
    {
      title: "Misconfigured CORS",
      term: "CWE-942: Permissive Cross-Domain Policy with Untrusted Domains",
      description: "Overly permissive Cross-Origin Resource Sharing (CORS) policies that allow malicious sites to interact with the application.",
      prevention: [
        "**Avoid using wildcards** (`Access-Control-Allow-Origin: *`) for authenticated endpoints.",
        "Implement an **Allowlist of trusted origins**.",
        "Ensure `Access-Control-Allow-Credentials` is only set to `true` when necessary.",
        "Validate the `Origin` header against the allowlist on the server."
      ],
      icon: Share2
    },
    {
      title: "Insecure File Upload",
      term: "CWE-434: Unrestricted Upload of File with Dangerous Type",
      description: "Allowing attackers to upload malicious files (e.g., webshells) that can be executed on the server.",
      prevention: [
        "**Validate file extensions** against a strict allowlist.",
        "**Verify MIME types** and file signatures (magic bytes).",
        "**Rename uploaded files** to random strings to prevent execution.",
        "Store uploaded files in a **non-executable directory** or external storage (S3)."
      ],
      icon: UploadCloud
    },
    {
      title: "AI Model Poisoning",
      term: "CWE-1039: Automated Feature Engineering Failure",
      description: "Attackers manipulate training data or prompts to compromise the integrity and behavior of integrated AI models.",
      prevention: [
        "Implement **Adversarial Robustness Training** for all internal models.",
        "Use **Differential Privacy** techniques to protect training data.",
        "Sanitize and validate all **LLM Prompts** to prevent prompt injection.",
        "Monitor model outputs for **drift and anomalous behavior**."
      ],
      icon: Cpu
    },
    {
      title: "Quantum-Safe Cryptography Failure",
      term: "CWE-327: Use of a Broken or Risky Cryptographic Algorithm",
      description: "Using legacy cryptographic algorithms that are vulnerable to quantum computing attacks (e.g., RSA-2048).",
      prevention: [
        "Transition to **Post-Quantum Cryptography (PQC)** algorithms (e.g., CRYSTALS-Kyber).",
        "Implement **Hybrid Cryptographic Schemes** (combining classical and quantum-safe).",
        "Ensure all TLS certificates use **Quantum-Resistant signatures**.",
        "Audit all long-term data storage for **Harvest Now, Decrypt Later** risks."
      ],
      icon: Activity
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="max-w-3xl">
        <h2 className="text-4xl font-bold text-white mb-4">Building <span className="text-emerald-500">Secure</span> Applications</h2>
        <p className="text-gray-400 text-lg">A comprehensive guide for developers and security engineers on mitigating the most common web vulnerabilities.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {guides.map((guide, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden flex flex-col md:flex-row"
          >
            <div className="p-8 md:w-1/3 bg-white/5 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-center items-center text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                <guide.icon className="text-emerald-500" size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{guide.title}</h3>
                <p className="text-[10px] font-mono text-emerald-500 mt-2 uppercase tracking-widest">{guide.term}</p>
              </div>
            </div>
            <div className="p-8 md:w-2/3 space-y-6">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">The Problem</h4>
                <p className="text-gray-300 text-sm leading-relaxed">{guide.description}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Remediation & Best Practices</h4>
                <ul className="space-y-2">
                  {guide.prevention.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-400">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <div className="prose-strong:text-emerald-400 prose-strong:font-semibold">
                        <ReactMarkdown>{item}</ReactMarkdown>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-3xl flex flex-col md:flex-row items-center gap-6">
        <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shrink-0">
          <ShieldCheck className="text-black" size={32} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-2">Continuous Security Monitoring</h3>
          <p className="text-gray-400 text-sm leading-relaxed">Security is not a one-time task but a continuous process. Integrate SentinelAI into your CI/CD pipeline to detect vulnerabilities early in the development lifecycle.</p>
        </div>
        <button className="md:ml-auto bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-3 rounded-xl transition-all whitespace-nowrap">
          View API Docs
        </button>
      </div>
    </div>
  );
};

const SecurityAgent = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: "Hello! I am SentinelAI's Neural Security Agent v4. How can I help you secure your infrastructure today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      // In a real app, this would call a backend endpoint that uses Gemini
      // For this demo, we'll simulate a sophisticated 2026 security response
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'ai', 
          content: `Based on current 2026 threat intelligence, your request regarding "${userMsg}" suggests a focus on advanced perimeter defense. I recommend implementing a Zero-Trust Architecture with AI-driven identity verification. Would you like me to generate a specific remediation script for your environment?` 
        }]);
        setIsTyping(false);
      }, 1500);
    } catch (err) {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
            <Cpu className="text-black" size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Neural Security Agent</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Online | v4.0.0-Platinum</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 transition-colors"><X size={18} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "flex gap-4 max-w-[80%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
              msg.role === 'ai' ? "bg-emerald-500 text-black" : "bg-white/10 text-white"
            )}>
              {msg.role === 'ai' ? <Sparkles size={16} /> : <UserIcon size={16} />}
            </div>
            <div className={cn(
              "p-4 rounded-2xl text-sm leading-relaxed",
              msg.role === 'ai' ? "bg-white/5 text-gray-200 border border-white/10" : "bg-emerald-500 text-black font-medium"
            )}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex gap-4 max-w-[80%]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-black flex items-center justify-center shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex gap-1">
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-white/10 bg-black/40">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="relative flex items-center"
        >
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about zero-day mitigation, API security, or threat modeling..."
            className="w-full bg-zinc-900 border border-white/10 rounded-2xl px-6 py-4 pr-16 text-white text-sm focus:border-emerald-500 transition-colors outline-none placeholder:text-gray-600"
          />
          <button 
            type="submit"
            className="absolute right-2 p-3 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl transition-all"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Auth Pages ---

const AuthPage = ({ type, onSuccess }: { type: 'login' | 'signup', onSuccess: (u: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/auth/${type}`, { email, password });
      onSuccess(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/20">
            <Shield className="text-black w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-white">SentinelAI</h1>
          <p className="text-gray-500">Secure your digital perimeter with AI intelligence.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900/50 border border-white/10 p-8 rounded-3xl space-y-6 shadow-2xl">
          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-sm text-center">{error}</div>}
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 transition-colors outline-none"
              placeholder="name@company.com"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 transition-colors outline-none"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-500/20"
          >
            {type === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <p className="text-center text-sm text-gray-500">
            {type === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <button 
              type="button"
              onClick={() => window.location.href = type === 'login' ? '/signup' : '/login'}
              className="text-emerald-500 hover:underline font-medium"
            >
              {type === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [scans, setScans] = useState<Scan[]>([]);
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);
  const [currentScanProgress, setCurrentScanProgress] = useState<{ id: number, progress: number } | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
      fetchScans();
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchScans = async () => {
    try {
      const { data } = await api.get('/scans');
      setScans(data);
    } catch (err) {
      console.error('Failed to fetch scans');
    }
  };

  const handleScanStart = async (url: string) => {
    try {
      const { data } = await api.post('/scans', { url });
      setScans([data, ...scans]);
      setActiveTab('history');
      
      // Setup WebSocket for progress
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}`);
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'subscribe', scanId: data.id }));
      };
      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.type === 'progress') {
          setCurrentScanProgress({ id: msg.scanId, progress: msg.progress });
          if (msg.progress === 100) {
            fetchScans();
            ws.close();
          }
        }
      };
    } catch (err) {
      alert('Failed to start scan');
    }
  };

  const handleLogout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-12 h-12 bg-emerald-500 rounded-xl"
      />
    </div>
  );

  // Simple routing
  const path = window.location.pathname;
  if (!user) {
    if (path === '/signup') return <AuthPage type="signup" onSuccess={setUser} />;
    return <AuthPage type="login" onSuccess={setUser} />;
  }

  return (
    <div className="min-h-screen bg-black text-gray-200 font-sans selection:bg-emerald-500/30">
      <Navbar user={user} onLogout={handleLogout} />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="md:ml-64 pt-24 px-6 pb-12">
        <div className="max-w-6xl mx-auto">
          {selectedScan ? (
            <ReportView scan={selectedScan} onBack={() => setSelectedScan(null)} />
          ) : (
            <>
              {activeTab === 'dashboard' && <Dashboard scans={scans} />}
              {activeTab === 'scanner' && <Scanner onScanStart={handleScanStart} />}
              {activeTab === 'agent' && <SecurityAgent />}
              {activeTab === 'history' && (
                <ScanHistory 
                  scans={scans} 
                  onSelectScan={async (s) => {
                    const { data } = await api.get(`/scans/${s.id}`);
                    setSelectedScan(data);
                  }} 
                />
              )}
              {activeTab === 'guide' && <SecurityGuide />}
            </>
          )}
        </div>
      </main>

      {/* Progress Overlay */}
      <AnimatePresence>
        {currentScanProgress && currentScanProgress.progress < 100 && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-8 right-8 bg-zinc-900 border border-emerald-500/30 p-6 rounded-2xl shadow-2xl z-50 w-80"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="text-emerald-500 animate-pulse" size={18} />
                <span className="text-sm font-bold text-white">Scanning Target...</span>
              </div>
              <span className="text-xs font-mono text-emerald-500">{currentScanProgress.progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500"
                initial={{ width: 0 }}
                animate={{ width: `${currentScanProgress.progress}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
