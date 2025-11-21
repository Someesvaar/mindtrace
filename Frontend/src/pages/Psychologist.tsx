import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Brain, AlertTriangle, TrendingUp } from "lucide-react";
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

const Psychologist = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Example static clients list (still just UI/demo)
  const recentClients = [
    { id: "CL-1047", type: "Acute Stress", risk: "high", status: "Active" },
    { id: "CL-1046", type: "Panic Episodes", risk: "critical", status: "Close Monitoring" },
    { id: "CL-1045", type: "Burnout & Fatigue", risk: "medium", status: "Ongoing" }
  ];

  useEffect(() => {
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        // 1) Get psychologist user
        const userRes = await fetch(`${API_BASE_URL}/users/by-role/psychologist`);
        if (!userRes.ok) {
          const text = await userRes.text();
          console.error("Failed to load psychologist user:", userRes.status, text);
          return;
        }
        const userData = await userRes.json();
        const psychologistId = userData.id;

        // 2) Get recent analyses
        const res = await fetch(
          `${API_BASE_URL}/analysis/user/${psychologistId}/recent?limit=50`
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
                  <Brain className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Psychologist Portal</h1>
                  <p className="text-xs text-muted-foreground">
                    Cognitive, emotional, and behavioral state analysis
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Badge variant="secondary" className="text-xs">
                Clinician ID: PSY-104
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
                    Mental State & HSRS Dashboard
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Evaluate emotional load, cognitive distortions, and burnout risk from client narratives
                  </p>
                </div>
              </div>
            </Card>

            <AnalysisPanel userRole="psychologist" context="psychology" />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Today's Caseload Snapshot
              </h3>

              {loadingHistory ? (
                <p className="text-sm text-muted-foreground">Loading stats…</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">High Distress Clients</span>
                    <span className="text-2xl font-bold text-destructive">
                      {criticalAlerts}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Sessions</span>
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

            {/* Recent Clients (static demo) */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Clients</h3>
              <div className="space-y-3">
                {recentClients.map((client) => (
                  <div key={client.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{client.id}</span>
                      <Badge 
                        variant={client.risk === "critical" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {client.risk}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{client.type}</p>
                    <p className="text-xs text-muted-foreground">Status: {client.status}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Focus Areas */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Clinical Focus</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                  <span>Suicidal ideation & self-harm language</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning mt-0.5" />
                  <span>Panic, catastrophic thinking, and cognitive distortions</span>
                </div>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-info mt-0.5" />
                  <span>Burnout, fatigue, and decision overload</span>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-accent mt-0.5" />
                  <span>Tracking improvement & stabilization over time</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Psychologist;
