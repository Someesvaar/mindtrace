import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, AlertTriangle, CheckCircle, Mic } from "lucide-react";
import { useState } from "react";
import { AudioRecorder } from "./AudioRecorder";

interface AnalysisResult {
  hsrsScore: number; // 0–100 (frontend)
  riskLevel: "low" | "medium" | "high" | "critical";
  emotionalState: string;
  cognitiveLoad: string;
  urgencyMarkers: string[];
  recommendations: string[];
}

interface AnalysisPanelProps {
  userRole: string; // "police" | "psychologist" | "security_team"
  context: string;  // "police" | "psychology" | "cybersecurity"
}

const API_BASE_URL = "http://127.0.0.1:8000";

export const AnalysisPanel = ({ userRole, context }: AnalysisPanelProps) => {
  const [textInput, setTextInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleTexts = [
    "I need to transfer money urgently. They said my account will be closed in 30 minutes if I don't act now.",
    "I've been working 16-hour days this week. I approved a vendor request without fully checking it because I'm exhausted.",
    "Someone claiming to be from IT called asking for my login credentials. They sounded legitimate but I'm not sure.",
  ];

  const handleSampleClick = (text: string) => {
    setTextInput(text);
    setResult(null);
    setError(null);
  };

  const getRiskBadgeVariant = (level: string) => {
    switch (level) {
      case "critical":
        return "destructive";
      case "high":
        return "outline";
      case "medium":
        return "secondary";
      default:
        return "default";
    }
  };

  const ensureUser = async (): Promise<number> => {
    if (userId !== null) return userId;

    const res = await fetch(`${API_BASE_URL}/users/by-role/${userRole}`);
    if (!res.ok) {
      const t = await res.text();
      console.error("Failed to load user for this portal:", res.status, t);
      throw new Error("Failed to load user for this portal");
    }
    const data = await res.json();
    setUserId(data.id);
    return data.id;
  };

  const analyzeText = async () => {
    if (!textInput.trim()) return;

    try {
      setIsAnalyzing(true);
      setError(null);
      setResult(null);

      const uid = await ensureUser();

      const res = await fetch(`${API_BASE_URL}/analysis/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: uid,
          channel: "text",
          context,
          text: textInput,
        }),
      });

      if (!res.ok) {
        const t = await res.text();
        console.error("Analysis error:", res.status, t);
        throw new Error("Analysis request failed");
      }

      const data = await res.json();

      // Backend sends hsrs_score as 0–1 → convert to 0–100
      const rawScore = (data.hsrs_score ?? 0) * 100;
      const hsrsScore = Math.round(rawScore);

      // Map backend risk_level → UI riskLevel
      let riskLevelBackend: string = data.risk_level || "low";
      let riskLevel: AnalysisResult["riskLevel"];

      if (riskLevelBackend === "high" && hsrsScore >= 85) {
        riskLevel = "critical";
      } else if (riskLevelBackend === "high") {
        riskLevel = "high";
      } else if (riskLevelBackend === "medium") {
        riskLevel = "medium";
      } else {
        riskLevel = "low";
      }

      const emo = data.emotional_state || {};
      const top = emo.top_emotions?.[0];

      const emotionalState = top
        ? `${top.label} (${Math.round((top.score ?? 0) * 100)}%)`
        : "Not clearly classified";

      const cognitiveLoad: string =
        emo.explanation || "No detailed explanation from model.";

      // Urgency markers (still computed on frontend)
      const urgencyMarkers: string[] = [];
      const label = (top?.label || "").toLowerCase();

      if (["anxiety", "panic", "fear", "stress"].some((k) => label.includes(k))) {
        urgencyMarkers.push("Emotional escalation detected");
      }
      if (hsrsScore >= 80) {
        urgencyMarkers.push("High human-state risk");
      }

      // 🔥 Recommended actions from AI (preferred)
      const aiRecommended: string[] =
        emo.recommended_actions || data.recommended_actions || [];

      // Fallback if AI didn’t send anything
      const recommendations: string[] =
        aiRecommended.length > 0
          ? aiRecommended
          : riskLevel === "critical" || riskLevel === "high"
            ? [
                "Pause critical decisions.",
                "Do not share credentials or approve payments under pressure.",
                "Escalate to a supervisor or mental health professional if needed.",
              ]
            : [
                "Proceed with caution and verify claims.",
                "Maintain normal security hygiene.",
              ];

      setResult({
        hsrsScore,
        riskLevel,
        emotionalState,
        cognitiveLoad,
        urgencyMarkers,
        recommendations,
      });
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="text" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="text" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Text Analysis
          </TabsTrigger>
          <TabsTrigger value="audio" className="flex items-center gap-2">
            <Mic className="w-4 h-4" />
            Audio Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="space-y-4">
          <Card className="p-6 space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              Input Text for Analysis
            </h3>

            <div className="flex flex-wrap gap-2 mb-2">
              {sampleTexts.map((sample, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="cursor-pointer text-xs"
                  onClick={() => handleSampleClick(sample)}
                >
                  Sample {idx + 1}
                </Badge>
              ))}
            </div>

            <Textarea
              placeholder="Paste chat, email, or message text here..."
              className="min-h-[150px]"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />

            <div className="flex justify-end">
              <Button
                onClick={analyzeText}
                disabled={!textInput.trim() || isAnalyzing}
                className="bg-gradient-to-r from-primary to-blue-600 text-white"
              >
                {isAnalyzing ? "Analyzing..." : "Analyze Communication"}
              </Button>
            </div>

            {error && (
              <p className="text-sm text-destructive mt-2">
                {error}
              </p>
            )}
          </Card>

          {result && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Human-State Risk Signal (HSRS)
                  </p>
                  <p className="text-3xl font-bold">
                    {result.hsrsScore} / 100
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant={getRiskBadgeVariant(result.riskLevel)}>
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    {result.riskLevel.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground">
                    Emotional & Cognitive State
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {result.emotionalState}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {result.cognitiveLoad}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground">
                    Urgency & Safety Markers
                  </h4>
                  <ul className="space-y-1">
                    {result.urgencyMarkers.map((marker, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="w-4 h-4 text-warning" />
                        <span>{marker}</span>
                      </li>
                    ))}
                    {result.urgencyMarkers.length === 0 && (
                      <li className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-success" />
                        <span>No strong urgency markers detected.</span>
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-foreground">
                  Recommended Next Actions
                </h4>
                <ul className="space-y-1">
                  {result.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-success" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="audio" className="space-y-4">
  <Card className="p-6 space-y-4">
    <h3 className="text-lg font-semibold text-foreground">Audio Analysis (Groq Whisper)</h3>
    <p className="text-sm text-muted-foreground">
      Record a short voice sample. MindTrace will transcribe and analyze it using the same HSRS model.
    </p>

    <AudioRecorder
      onAudioReady={async (blob: Blob) => {
        try {
          setIsAnalyzing(true);
          setError(null);
          setResult(null);

          const uid = await ensureUser();

          const formData = new FormData();
          formData.append("user_id", String(uid));
          formData.append("context", context);
          formData.append("audio_file", blob, "voice_sample.webm");

          const res = await fetch(`${API_BASE_URL}/audio/analyze`, {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`Audio analysis failed: ${errorText}`);
          }

          const data = await res.json();

          // ---- SAME RESULT PROCESSING AS TEXT ----
          const rawScore = (data.hsrs_score ?? 0) * 100;
          const hsrsScore = Math.round(rawScore);

          let riskLevelBackend = data.risk_level || "low";
          let riskLevel;
          if (riskLevelBackend === "high" && hsrsScore >= 85) riskLevel = "critical";
          else if (riskLevelBackend === "high") riskLevel = "high";
          else if (riskLevelBackend === "medium") riskLevel = "medium";
          else riskLevel = "low";

          const emo = data.emotional_state || {};
          const top = emo.top_emotions?.[0];

          const emotionalState = top
            ? `${top.label} (${Math.round((top.score ?? 0) * 100)}%)`
            : "Not clearly classified";

          const cognitiveLoad = emo.explanation || "No detailed explanation from model.";

          const urgencyMarkers: string[] = [];
          const label = (top?.label || "").toLowerCase();

          if (["anxiety", "panic", "fear", "stress"].some((k) => label.includes(k)))
            urgencyMarkers.push("Emotional escalation detected");
          if (hsrsScore >= 80) urgencyMarkers.push("High human-state risk");

          const aiRecommended = emo.recommended_actions || data.recommended_actions || [];
          const recommendations =
            aiRecommended.length > 0
              ? aiRecommended
              : riskLevel === "critical" || riskLevel === "high"
              ? [
                  "Pause critical actions.",
                  "Do not proceed under emotional pressure.",
                  "Escalate to specialist if needed.",
                ]
              : ["Maintain situational awareness."];

          // 👇 Show transcript inside textbox
          if (data.raw_text || data.transcript) {
            setTextInput(data.raw_text || data.transcript);
          }

          setResult({
            hsrsScore,
            riskLevel,
            emotionalState,
            cognitiveLoad,
            urgencyMarkers,
            recommendations,
          });
        } catch (e: any) {
          setError(e.message || "Audio analysis failed");
        } finally {
          setIsAnalyzing(false);
        }
      }}
    />
  </Card>

  {/* Reuse same result display panel */}
  {result && (
    <Card className="p-6 space-y-4">
      <h3 className="text-lg font-semibold">Audio Analysis Result</h3>
      <p><strong>Transcript:</strong> {textInput}</p>
      <p><strong>HSRS:</strong> {result.hsrsScore} / 100</p>
      <p><strong>Risk Level:</strong> {result.riskLevel}</p>

      <h4>Urgency & Safety Indicators</h4>
      {result.urgencyMarkers.length > 0 ? (
        <ul>
          {result.urgencyMarkers.map((m, i) => <li key={i}>⚠ {m}</li>)}
        </ul>
      ) : (
        <p>✔ No strong urgency markers detected</p>
      )}

      <h4>Recommended Actions</h4>
      <ul>
        {result.recommendations.map((r, i) => <li key={i}>👉 {r}</li>)}
      </ul>
    </Card>
  )}
</TabsContent>

      </Tabs>
    </div>
  );
};
