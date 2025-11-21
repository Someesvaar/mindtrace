import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Brain, Shield, Users, Activity, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-muted">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">MindTrace</h1>
            </div>
            <nav className="flex items-center gap-6">
              <Link to="/police">
                <Button variant="ghost">Police Portal</Button>
              </Link>
              <Link to="/psychologist">
                <Button variant="ghost">Psychologist Portal</Button>
              </Link>
              <Link to="/cybercrime">
                <Button variant="ghost">Cybercrime Portal</Button>
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Activity className="w-4 h-4" />
            Human-State Intelligence Platform
          </div>
          <h2 className="text-5xl font-bold text-foreground mb-6">
            Detecting Risk Before It Happens
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            MindTrace analyzes emotional and cognitive states from digital communication to identify 
            cybersecurity threats, mental health concerns, and crisis indicators in real-time.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/police">
              <Button size="lg" className="bg-gradient-primary">
                Access Dashboards
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="container mx-auto px-6 py-16">
        <Card className="p-8 bg-card border-destructive/20">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-3xl font-bold text-foreground mb-4">The Real Problem</h3>
            <div className="flex items-center gap-6 mb-6">
              <div className="text-6xl font-bold text-destructive">82%</div>
              <p className="text-lg text-muted-foreground">
                of cybersecurity breaches happen because a human was stressed, tricked, rushed, 
                scared, or overloaded.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {[
                "Decision fatigue",
                "Panic responses",
                "Emotional instability",
                "Scam pressure",
                "Rushed actions",
                "Burnout mistakes",
                "Crisis oversharing",
                "Confusion loops"
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-destructive" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* Solution Section */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h3 className="text-4xl font-bold text-foreground mb-4">Our Solution</h3>
          <p className="text-lg text-muted-foreground">
            A cross-domain AI that generates Human-State Risk Signals (HSRS) — 
            an early-warning system for cyber, emotional, and decision risk.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Activity,
              title: "Emotional Analysis",
              description: "Detect emotional tone, urgency, and panic markers in communication"
            },
            {
              icon: Brain,
              title: "Cognitive Assessment",
              description: "Identify stress spikes and cognitive overload patterns"
            },
            {
              icon: Shield,
              title: "Risk Prediction",
              description: "Predict escalation through psycholinguistic analysis"
            },
            {
              icon: Users,
              title: "Expert Insights",
              description: "Actionable insights for professionals across domains"
            }
          ].map((feature) => (
            <Card key={feature.title} className="p-6 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-gradient-accent rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-accent-foreground" />
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h4>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Target Segments */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-foreground mb-8 text-center">Who We Serve</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <Link to="/police">
              <Card className="p-6 hover:shadow-lg transition-all hover:border-accent cursor-pointer">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-xl font-semibold text-foreground mb-2">Law Enforcement</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Cybercrime units, district police, emergency response teams analyzing threats and panic messages.
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Access Portal
                </Button>
              </Card>
            </Link>

            <Link to="/psychologist">
              <Card className="p-6 hover:shadow-lg transition-all hover:border-accent cursor-pointer">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-accent" />
                </div>
                <h4 className="text-xl font-semibold text-foreground mb-2">Psychologists</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Mental health professionals analyzing digital communication patterns and emotional states.
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Access Portal
                </Button>
              </Card>
            </Link>

            <Link to="/cybercrime">
              <Card className="p-6 hover:shadow-lg transition-all hover:border-accent cursor-pointer">
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mb-4">
                  <Activity className="w-6 h-6 text-success" />
                </div>
                <h4 className="text-xl font-semibold text-foreground mb-2">Cybersecurity Teams</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  IT security teams and risk officers addressing human-factor vulnerabilities.
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Access Portal
                </Button>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8 mt-16">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© 2024 MindTrace. Human-State Intelligence Platform.</p>
          <p className="mt-2">Preventing danger before it happens through AI-powered analysis.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
