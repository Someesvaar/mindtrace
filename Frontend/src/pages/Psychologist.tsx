import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, ArrowLeft, Activity, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

const Psychologist = () => {
  const recentSessions = [
    { id: "P-2847", patient: "Patient A", risk: "medium", lastContact: "2 hours ago" },
    { id: "P-2846", patient: "Patient B", risk: "high", lastContact: "4 hours ago" },
    { id: "P-2845", patient: "Patient C", risk: "low", lastContact: "1 day ago" }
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
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Brain className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Psychologist Portal</h1>
                  <p className="text-xs text-muted-foreground">Mental Health Communication Analysis</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Badge variant="secondary" className="text-xs">
                Clinician ID: PSY-4721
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
                  <h2 className="text-2xl font-bold text-foreground">Mental State Analysis</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Analyze patient communications for emotional distress, cognitive patterns, and crisis indicators
                  </p>
                </div>
              </div>
            </Card>

            <AnalysisPanel userRole="psychologist" context="psychology" />


            {/* Clinical Notes Section */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Analysis Interpretation Guidelines</h3>
              <div className="space-y-4 text-sm text-muted-foreground">
                <div>
                  <h4 className="font-medium text-foreground mb-2">High HSRS Scores (70-100)</h4>
                  <p>Indicate severe emotional distress, cognitive overload, or crisis states requiring immediate clinical attention. Consider emergency intervention protocols.</p>
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">Medium HSRS Scores (40-69)</h4>
                  <p>Suggest elevated stress, decision fatigue, or emotional instability. Recommend increased monitoring and therapeutic support.</p>
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">Low HSRS Scores (0-39)</h4>
                  <p>Indicate stable emotional and cognitive states. Continue standard therapeutic protocols with routine check-ins.</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Statistics */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Session Overview</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">High Risk Patients</span>
                  <span className="text-2xl font-bold text-destructive">2</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Active Monitoring</span>
                  <span className="text-2xl font-bold text-warning">8</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Analyses Today</span>
                  <span className="text-2xl font-bold text-foreground">15</span>
                </div>
              </div>
            </Card>

            {/* Recent Sessions */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Sessions</h3>
              <div className="space-y-3">
                {recentSessions.map((session) => (
                  <div key={session.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{session.patient}</span>
                      <Badge 
                        variant={session.risk === "high" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {session.risk}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">ID: {session.id}</p>
                    <p className="text-xs text-muted-foreground">Last Contact: {session.lastContact}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Analysis Focus */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Clinical Indicators</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <Activity className="w-4 h-4 text-accent mt-0.5" />
                  <span>Emotional overload patterns</span>
                </div>
                <div className="flex items-start gap-2">
                  <Activity className="w-4 h-4 text-accent mt-0.5" />
                  <span>Cognitive distortion markers</span>
                </div>
                <div className="flex items-start gap-2">
                  <Activity className="w-4 h-4 text-accent mt-0.5" />
                  <span>Crisis escalation signals</span>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-accent mt-0.5" />
                  <span>Social support indicators</span>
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
