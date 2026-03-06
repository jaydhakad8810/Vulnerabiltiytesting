export interface User {
  id: number;
  email: string;
}

export interface Scan {
  id: number;
  user_id: number;
  url: string;
  status: 'pending' | 'scanning' | 'completed' | 'failed';
  progress: number;
  created_at: string;
  vulnerabilities?: Vulnerability[];
}

export interface Vulnerability {
  id: number;
  scan_id: number;
  type: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  endpoint: string;
  payload?: string;
  description: string;
  remediation: string;
  evidence?: string;
}
