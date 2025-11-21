import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, ArrowLeft, AlertTriangle, TrendingUp } from "lucide-react";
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

interface CaseItem {
  id: string;
  type: string;
  risk: "low" | "medium" | "high";
  status: string;
}

const Police = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        // 1) Get the police user
        const userRes = await fetch(`${API_BASE_URL}/users/by-role/police`);
        if (!userRes.ok) {
          const text = await userRes.text();
          console.error("Failed to load police user:", userRes.status, text);
          return;
        }
        const userData = await userRes.json();
        const policeUserId = userData.id;

        // 2) Get recent analyses for that user
        const res = await fetch(
          `${API_BASE_URL}/analysis/user/${policeUserId}/recent?limit=50`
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

  // ---- Sidebar stats ----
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

  // ---- Recent Cases derived from history ----
  const derivedRecentCases: CaseItem[] = history
    .filter((item) => item.risk_level === "high" || item.risk_level === "medium")
    .slice(0, 3)
    .map((item) => {
      const created = new Date(item.created_at);
      const year = created.getFullYear();
      const caseId = `C${year}-${String(item.id).padStart(4, "0")}`;

      let type = "Communication Analysis";
      if (item.risk_level === "high") type = "High-Risk Threat Assessment";
      if (item.risk_level === "medium") type = "Moderate-Risk Interaction";

      let status = "Monitoring";
      if (item.risk_level === "high") status = "Urgent";
      if (item.risk_level === "medium") status = "Active";

      return {
        id: caseId,
        type,
        risk: item.risk_level === "high" ? "high" : "medium",
        status,
      };
    });

  // Fallback demo cases if no history yet
  const recentCases: CaseItem[] =
    derivedRecentCases.length > 0
      ? derivedRecentCases
      : [
          { id: "C2024-1847", type: "Cybercrime", risk: "high", status: "Active" },
          { id: "C2024-1846", type: "Threat Assessment", risk: "high", status: "Urgent" },
          { id: "C2024-1845", type: "Crisis Intervention", risk: "medium", status: "Monitoring" },
        ];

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
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Law Enforcement Portal</h1>
                  <p className="text-xs text-muted-foreground">Cybercrime & Threat Analysis</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Badge variant="secondary" className="text-xs">
                Officer ID: LE-2847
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
                  <h2 className="text-2xl font-bold text-foreground">Threat Analysis Dashboard</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Analyze communications for cybercrime indicators, panic markers, and threat escalation
                  </p>
                </div>
              </div>
            </Card>

            <AnalysisPanel userRole="police" context="police" />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Today's Overview
              </h3>

              {loadingHistory ? (
                <p className="text-sm text-muted-foreground">Loading stats…</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Critical Alerts</span>
                    <span className="text-2xl font-bold text-destructive">
                      {criticalAlerts}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Cases</span>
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

            {/* Recent Cases */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Cases</h3>
              {loadingHistory && derivedRecentCases.length === 0 ? (
                <p className="text-sm text-muted-foreground">Loading cases…</p>
              ) : (
                <div className="space-y-3">
                  {recentCases.map((case_) => (
                    <div key={case_.id} className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-foreground">{case_.id}</span>
                        <Badge
                          variant={case_.risk === "high" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {case_.risk}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">{case_.type}</p>
                      <p className="text-xs text-muted-foreground">Status: {case_.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Key Indicators */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Detection Focus</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                  <span>Scam pressure & urgency tactics</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning mt-0.5" />
                  <span>Panic response patterns</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-info mt-0.5" />
                  <span>Authority impersonation</span>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-accent mt-0.5" />
                  <span>Escalation prediction</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Police;
