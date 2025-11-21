import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, Square, AlertTriangle, CheckCircle } from "lucide-react";
import { useState, useRef } from "react";

interface AudioRecorderProps {
  onAnalysisComplete: (result: any) => void;
}

export const AudioRecorder = ({ onAnalysisComplete }: AudioRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        analyzeAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const analyzeAudio = (audioBlob: Blob) => {
    setIsAnalyzing(true);

    // Simulate audio analysis
    setTimeout(() => {
      const mockResult = {
        hsrsScore: 65,
        riskLevel: "high" as const,
        emotionalState: "Elevated anxiety, vocal stress detected",
        cognitiveLoad: "Moderate pressure",
        urgencyMarkers: ["Rapid speech", "Voice tremor", "Hesitation patterns"],
        recommendations: [
          "Voice stress indicators detected",
          "Consider follow-up assessment",
          "Monitor for escalation"
        ]
      };
      
      onAnalysisComplete(mockResult);
      setIsAnalyzing(false);
    }, 2500);
  };

  const analyzeSampleAudio = (sampleType: string) => {
    setIsAnalyzing(true);

    setTimeout(() => {
      let mockResult;
      
      if (sampleType === "panic") {
        mockResult = {
          hsrsScore: 85,
          riskLevel: "critical" as const,
          emotionalState: "Severe panic, high distress",
          cognitiveLoad: "Critical overload",
          urgencyMarkers: ["Panic indicators", "Extreme urgency", "Financial threat"],
          recommendations: [
            "Immediate intervention required",
            "High scam probability detected",
            "Verify all claims before action"
          ]
        };
      } else if (sampleType === "stress") {
        mockResult = {
          hsrsScore: 72,
          riskLevel: "high" as const,
          emotionalState: "Burnout indicators, exhaustion",
          cognitiveLoad: "Severe fatigue",
          urgencyMarkers: ["Decision fatigue", "Cognitive impairment", "Stress markers"],
          recommendations: [
            "Employee requires support",
            "Risk of poor decisions elevated",
            "Recommend break/intervention"
          ]
        };
      } else {
        mockResult = {
          hsrsScore: 78,
          riskLevel: "high" as const,
          emotionalState: "Confusion, uncertainty, fear",
          cognitiveLoad: "Impaired judgment",
          urgencyMarkers: ["Coercion patterns", "Manipulation detected", "Authority pressure"],
          recommendations: [
            "Victim of social engineering",
            "Block communication immediately",
            "Security team intervention needed"
          ]
        };
      }
      
      onAnalysisComplete(mockResult);
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Audio Input Analysis</h3>
        <div className="border-2 border-dashed border-border rounded-lg p-12 text-center mb-4">
          <Mic className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-sm text-muted-foreground mb-2">Record audio for analysis</p>
          <p className="text-xs text-muted-foreground mb-4">
            {isRecording ? "Recording in progress..." : "Click below to start recording"}
          </p>
          
          {!isRecording ? (
            <Button 
              variant="outline" 
              size="sm"
              onClick={startRecording}
              disabled={isAnalyzing}
            >
              <Mic className="w-4 h-4 mr-2" />
              Start Recording
            </Button>
          ) : (
            <Button 
              variant="destructive" 
              size="sm"
              onClick={stopRecording}
            >
              <Square className="w-4 h-4 mr-2" />
              Stop Recording
            </Button>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">Sample Audio Scenarios:</p>
          <div className="grid gap-2">
            <Button
              variant="outline"
              size="sm"
              className="justify-start"
              onClick={() => analyzeSampleAudio("panic")}
              disabled={isAnalyzing || isRecording}
            >
              <Mic className="w-4 h-4 mr-2" />
              Panic call - Financial urgency
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="justify-start"
              onClick={() => analyzeSampleAudio("stress")}
              disabled={isAnalyzing || isRecording}
            >
              <Mic className="w-4 h-4 mr-2" />
              Stressed employee - Burnout indicators
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="justify-start"
              onClick={() => analyzeSampleAudio("scam")}
              disabled={isAnalyzing || isRecording}
            >
              <Mic className="w-4 h-4 mr-2" />
              Scam victim - Coercion patterns
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-muted/50">
        <h4 className="text-sm font-semibold text-foreground mb-2">Audio Analysis Capabilities</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Voice stress analysis and tremor detection</li>
          <li>• Speech pattern anomalies and hesitation markers</li>
          <li>• Emotional tone classification (panic, fear, confusion)</li>
          <li>• Cognitive load assessment through speech pace</li>
          <li>• Background noise analysis for environmental stress</li>
        </ul>
      </Card>
    </div>
  );
};
