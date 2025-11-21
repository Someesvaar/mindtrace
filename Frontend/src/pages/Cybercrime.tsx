import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, ArrowLeft, AlertTriangle, TrendingUp, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

const API_BASE_URL = "http://127.0.0.1:8000";

type RiskLevel = "low" | "medium" | "high" | "error";

interface HistoryItem {
  id: number;
  hsrs_score: number;   // 0–1 from backend
  risk_level: RiskLevel;
  created_at: string;
}

const Cybercrime = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const recentIncidents = [
    { id: "INC-7741", type: "Phishing Escalation", risk: "high", status: "Under Review" },
    { id: "INC-7740", type: "Insider Risk Alert", risk: "critical", status: "Escalated" },
    { id: "INC-7739", type: "Credential Harvest Attempt", risk: "medium", status: "Mitigated" }
  ];

  useEffect(() => {
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        // 1) Get security_team user
        const userRes = await fetch(`${API_BASE_URL}/users/by-role/security_team`);
        if (!userRes.ok) {
          const text = await userRes.text();
          console.error("Failed to load security_team user:", userRes.status, text);
          return;
        }
        const userData = await userRes.json();
        const securityUserId = userData.id;

        // 2) Get recent analyses
        const res = await fetch(
          `${API_BASE_URL}/analysis/user/${securityUserId}/recent?limit=50`
        );

        if (!res.ok) {
          const text = await res.text();
          console.error("History error:", res.status, text);
          return;
        }

        const data = await res.json();
        setHistory(data);
      } catch (e) {
        console.error("Failed to load history", e);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, []);

  const totalAnalyses = history.length;

  const criticalAlerts = history.filter((item) => {
    const score100 = item.hsrs_score * 100;
    return item.risk_level === "high" && score100 >= 85;
  }).length;

  const activeCases = history.filter((item) => {
    return item.risk_level === "medium" || item.risk_level === "high";
  }).length;

  const analyzedToday = history.filter((item) => {
    const created = new Date(item.created_at);
    const now = new Date();
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth() &&
      created.getDate() === now.getDate()
    );
  }).length;

  return (
    <div className="min-h-screen bg-gradient-muted">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Cyber Defense Portal</h1>
                  <p className="text-xs text-muted-foreground">
                    Human-state risk for security teams & SOC
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Badge variant="secondary" className="text-xs">
                Analyst ID: SOC-512
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Analysis Panel */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">
                    Cognitive Cyber Defense Dashboard
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Monitor human-state risk signals behind tickets, incidents, and alerts
                  </p>
                </div>
              </div>
            </Card>

            <AnalysisPanel userRole="security_team" context="cybersecurity" />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Human-Factor Risk Overview
              </h3>

              {loadingHistory ? (
                <p className="text-sm text-muted-foreground">Loading stats…</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Critical Risk Signals</span>
                    <span className="text-2xl font-bold text-destructive">
                      {criticalAlerts}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Human-Risk Incidents</span>
                    <span className="text-2xl font-bold text-warning">
                      {activeCases}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Analyzed Today</span>
                    <span className="text-2xl font-bold text-foreground">
                      {analyzedToday}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Analyses</span>
                    <span className="text-2xl font-bold text-info">
                      {totalAnalyses}
                    </span>
                  </div>
                </div>
              )}
            </Card>

            {/* Recent Incidents (static demo) */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Incidents</h3>
              <div className="space-y-3">
                {recentIncidents.map((inc) => (
                  <div key={inc.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{inc.id}</span>
                      <Badge 
                        variant={inc.risk === "critical" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {inc.risk}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{inc.type}</p>
                    <p className="text-xs text-muted-foreground">Status: {inc.status}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Focus Areas */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Detection Focus</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                  <span>Social engineering under emotional pressure</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning mt-0.5" />
                  <span>Rushed approvals and change requests</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-info mt-0.5" />
                  <span>Tickets with panic or confusion cues</span>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-accent mt-0.5" />
                  <span>Drift in human-risk trends across teams</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cybercrime;
