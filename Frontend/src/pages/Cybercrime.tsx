import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, ArrowLeft, Shield, TrendingDown } from "lucide-react";
import { Link } from "react-router-dom";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

const Cybercrime = () => {
  const recentIncidents = [
    { id: "CYB-2024-9471", type: "Phishing", target: "Employee", risk: "critical", status: "Investigating" },
    { id: "CYB-2024-9470", type: "Social Engineering", target: "Executive", risk: "high", status: "Mitigated" },
    { id: "CYB-2024-9469", type: "Credential Theft", target: "IT Admin", risk: "medium", status: "Resolved" }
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
                <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Cybercrime Unit Portal</h1>
                  <p className="text-xs text-muted-foreground">Human-Factor Security Analysis</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Badge variant="secondary" className="text-xs">
                Analyst ID: CYB-8392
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
                  <h2 className="text-2xl font-bold text-foreground">Human-Factor Risk Analysis</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Detect psychological manipulation, decision fatigue, and human vulnerability in cyber incidents
                  </p>
                </div>
              </div>
            </Card>

            <AnalysisPanel userRole="security_team" context="cybersecurity" />


            {/* Threat Intelligence */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Human-Factor Threat Intelligence</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium text-foreground mb-2 text-sm">Top Attack Vectors</h4>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Urgency Manipulation</span>
                      <span className="text-destructive font-medium">67%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Authority Impersonation</span>
                      <span className="text-warning font-medium">52%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fear Exploitation</span>
                      <span className="text-info font-medium">41%</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium text-foreground mb-2 text-sm">Vulnerable States</h4>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Stress/Burnout</span>
                      <span className="text-destructive font-medium">73%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Decision Fatigue</span>
                      <span className="text-warning font-medium">58%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Information Overload</span>
                      <span className="text-info font-medium">45%</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Security Metrics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Active Threats</span>
                  <span className="text-2xl font-bold text-destructive">5</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Prevented Attacks</span>
                  <span className="text-2xl font-bold text-success">23</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Risk Assessments</span>
                  <span className="text-2xl font-bold text-foreground">89</span>
                </div>
              </div>
            </Card>

            {/* Recent Incidents */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Incidents</h3>
              <div className="space-y-3">
                {recentIncidents.map((incident) => (
                  <div key={incident.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{incident.id}</span>
                      <Badge 
                        variant={incident.risk === "critical" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {incident.risk}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">Type: {incident.type}</p>
                    <p className="text-xs text-muted-foreground mb-1">Target: {incident.target}</p>
                    <p className="text-xs text-muted-foreground">Status: {incident.status}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Detection Focus */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Detection Focus</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-success mt-0.5" />
                  <span>Psychological manipulation tactics</span>
                </div>
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-success mt-0.5" />
                  <span>Decision-making under pressure</span>
                </div>
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-success mt-0.5" />
                  <span>Human vulnerability exploitation</span>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingDown className="w-4 h-4 text-success mt-0.5" />
                  <span>Breach prevention analytics</span>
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
