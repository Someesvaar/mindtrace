import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, ArrowLeft, AlertTriangle, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

const Police = () => {
  const recentCases = [
    { id: "C2024-1847", type: "Cybercrime", risk: "high", status: "Active" },
    { id: "C2024-1846", type: "Threat Assessment", risk: "critical", status: "Urgent" },
    { id: "C2024-1845", type: "Crisis Intervention", risk: "medium", status: "Monitoring" }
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
              <h3 className="text-lg font-semibold text-foreground mb-4">Today's Overview</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Critical Alerts</span>
                  <span className="text-2xl font-bold text-destructive">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Active Cases</span>
                  <span className="text-2xl font-bold text-warning">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Analyzed Today</span>
                  <span className="text-2xl font-bold text-foreground">47</span>
                </div>
              </div>
            </Card>

            {/* Recent Cases */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Cases</h3>
              <div className="space-y-3">
                {recentCases.map((case_) => (
                  <div key={case_.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{case_.id}</span>
                      <Badge 
                        variant={case_.risk === "critical" ? "destructive" : "secondary"}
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
