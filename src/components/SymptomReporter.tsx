import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Mic, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";

const SymptomReporter = () => {
  const [symptomText, setSymptomText] = useState("");
  const [severity, setSeverity] = useState("");
  const [duration, setDuration] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [existingConditions, setExistingConditions] = useState("");
  const [currentMedications, setCurrentMedications] = useState("");
  const [allergies, setAllergies] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<{
    analysis: string;
    conditions?: string;
    suggested_medications?: string[];
    recommendations?: string[];
    next_steps?: string;
    urgency: string;
    specialist: string;
    confidence: number;
  } | null>(null);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!symptomText || !severity || !duration || !age || !gender) {
      toast({
        title: "Missing information",
        description: "Please provide symptom details, age, and gender",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Call AI analysis edge function
      const { data: aiData, error: aiError } = await supabase.functions.invoke('analyze-symptoms', {
        body: {
          symptomText,
          severity,
          duration,
          age,
          gender,
          existingConditions,
          currentMedications,
          allergies
        }
      });

      if (aiError) throw aiError;

      // Save symptom report
      const { error: dbError } = await supabase
        .from('symptom_reports')
        .insert({
          user_id: user.id,
          symptom_text: symptomText,
          severity,
          duration,
          symptom_type: 'text',
          ai_analysis: aiData.analysis,
          confidence_score: aiData.confidence,
          recommendations: aiData.recommendations
        });

      if (dbError) throw dbError;

      setAnalysis(aiData);
      toast({
        title: "Analysis complete!",
        description: "AI has analyzed your symptoms with a detailed response",
      });
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-primary" />
          Report Your Symptoms
        </h2>

        <div className="space-y-4">
          <div>
            <Label htmlFor="symptoms">Describe your symptoms</Label>
            <Textarea
              id="symptoms"
              placeholder="e.g., I have a headache and fever since yesterday..."
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              rows={4}
              className="mt-2"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>Age</Label>
              <Input
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g., 32"
                className="mt-2"
                type="number"
                min={0}
              />
            </div>
            <div>
              <Label>Gender</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="non_binary">Non-binary</SelectItem>
                  <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Severity Level</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mild">Mild</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="severe">Severe</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="less_than_day">Less than a day</SelectItem>
                  <SelectItem value="1-3_days">1-3 days</SelectItem>
                  <SelectItem value="4-7_days">4-7 days</SelectItem>
                  <SelectItem value="more_than_week">More than a week</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Existing conditions / medical history</Label>
              <Textarea
                value={existingConditions}
                onChange={(e) => setExistingConditions(e.target.value)}
                placeholder="e.g., asthma, diabetes, hypertension"
                rows={3}
                className="mt-2"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Current medications</Label>
              <Textarea
                value={currentMedications}
                onChange={(e) => setCurrentMedications(e.target.value)}
                placeholder="e.g., ibuprofen, insulin"
                rows={3}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Allergies</Label>
              <Textarea
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g., penicillin, pollen"
                rows={3}
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={handleSubmit} disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Analyze with AI
                </>
              )}
            </Button>
            <Button variant="outline" disabled>
              <Mic className="h-4 w-4" />
            </Button>
            <Button variant="outline" disabled>
              <ImageIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {analysis && (
        <Card className="p-6 border-primary/50 bg-primary/5">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Analysis Results
          </h3>
          <div className="space-y-4">
            <div>
              <p className="font-medium text-muted-foreground mb-2">What is happening:</p>
              <p className="text-lg whitespace-pre-line">{analysis.analysis}</p>
            </div>
            {analysis.conditions && (
              <div>
                <p className="font-medium text-muted-foreground mb-2">Possible Conditions:</p>
                <p className="text-lg whitespace-pre-line">{analysis.conditions}</p>
              </div>
            )}
            {analysis.suggested_medications && analysis.suggested_medications.length > 0 && (
              <div>
                <p className="font-medium text-muted-foreground mb-2">Medication Guidance:</p>
                <ul className="list-disc list-inside space-y-1">
                  {analysis.suggested_medications.map((med: string, idx: number) => (
                    <li key={idx}>{med}</li>
                  ))}
                </ul>
                <p className="text-sm text-muted-foreground mt-2">Note: Confirm any medication plan with a licensed medical professional before starting.</p>
              </div>
            )}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="font-medium text-muted-foreground mb-2">Confidence Score:</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${analysis.confidence}%` }}
                    />
                  </div>
                  <span className="font-semibold">{analysis.confidence}%</span>
                </div>
              </div>
              <div>
                <p className="font-medium text-muted-foreground mb-2">Urgency Level:</p>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  analysis.urgency === 'emergency' ? 'bg-red-100 text-red-800' :
                  analysis.urgency === 'high' ? 'bg-orange-100 text-orange-800' :
                  analysis.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {analysis.urgency?.toUpperCase() || 'UNKNOWN'}
                </span>
              </div>
            </div>
            <div>
              <p className="font-medium text-muted-foreground mb-2">Recommended Specialist:</p>
              <p className="text-lg font-semibold text-primary">{analysis.specialist || 'General Practitioner'}</p>
            </div>
            {analysis.recommendations && (
              <div>
                <p className="font-medium text-muted-foreground mb-2">Recommendations:</p>
                <ul className="list-disc list-inside space-y-1">
                  {analysis.recommendations?.map((rec: string, idx: number) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.next_steps && (
              <div>
                <p className="font-medium text-muted-foreground mb-2">Next Steps:</p>
                <p className="text-lg whitespace-pre-line">{analysis.next_steps}</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SymptomReporter;
