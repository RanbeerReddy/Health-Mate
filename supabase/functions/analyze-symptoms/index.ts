import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { symptomText, severity, duration, age, gender, existingConditions, currentMedications, allergies } = await req.json();
    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');

    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY not configured');
    }

    // Call Google Gemini API for symptom analysis
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GOOGLE_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a medical AI assistant. Analyze the following patient information carefully and provide a thoughtful professional response. Return only valid JSON using this structure:
            {
              "analysis": "A clear explanation of what is happening and why",
              "conditions": "A concise list of possible conditions or causes",
              "suggested_medications": ["Medication names and guidance where appropriate"],
              "recommendations": ["General health advice and supportive care suggestions"],
              "next_steps": "Clear steps for the user to take next",
              "urgency": "low|medium|high|emergency",
              "specialist": "Recommended specialist or type of provider",
              "confidence": "Numeric confidence estimate 0-100"
            }

            Patient details:
            - Age: ${age}
            - Gender: ${gender}
            - Symptoms: ${symptomText}
            - Severity: ${severity}
            - Duration: ${duration}
            - Existing conditions: ${existingConditions || 'None provided'}
            - Current medications: ${currentMedications || 'None provided'}
            - Allergies: ${allergies || 'None provided'}

            Instructions:
            1. Prioritize patient safety and encourage medical evaluation.
            2. Do not provide a definitive diagnosis.
            3. Explain clearly what the symptoms likely mean and why they may be occurring.
            4. If medication is appropriate, include likely medication options and note that the user must confirm with a licensed provider.
            5. Recommend the best type of doctor or specialist to see for this issue.
            6. Provide clear next steps the user can take immediately.
            7. Use no markdown formatting, only JSON.`
          }]
        }],
        generationConfig: {
          temperature: 0.15,
          topK: 40,
          topP: 0.9,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 403) {
        return new Response(
          JSON.stringify({ error: 'API access denied. Please check API key configuration.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Google API error: ${response.status}`);
    }

    const data: unknown = await response.json();

    interface AIResponse {
      analysis?: string;
      conditions?: string;
      suggested_medications?: string[] | string;
      recommendations?: string[] | string;
      next_steps?: string;
      urgency?: string;
      specialist?: string;
      confidence?: number | string;
    }

    const extractAIText = (payload: unknown): string => {
      if (!payload || typeof payload !== 'object') return '';
      const p = payload as Record<string, unknown>;

      const candidates = p.candidates;
      if (Array.isArray(candidates) && candidates.length > 0) {
        const candidate = candidates[0] as Record<string, unknown>;
        const content = candidate.content;
        if (typeof content === 'string') {
          return content;
        }
        if (Array.isArray(content) && content.length > 0) {
          const contentItem = content[0];
          if (typeof contentItem === 'string') return contentItem;
          if (typeof contentItem === 'object' && contentItem !== null) {
            const item = contentItem as Record<string, unknown>;
            if (typeof item.text === 'string') return item.text;
            const parts = item.parts;
            if (Array.isArray(parts) && parts.length > 0) {
              const part = parts[0] as Record<string, unknown>;
              if (typeof part.text === 'string') return part.text;
            }
          }
        }
      }

      const output = p.output as Record<string, unknown> | undefined;
      if (output && typeof output.text === 'string') return output.text;
      if (typeof p.outputText === 'string') return p.outputText;
      return '';
    };

    const aiResponse = extractAIText(data);

    const parseJsonFromText = (text: string): AIResponse | null => {
      const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
      try {
        return JSON.parse(cleaned) as AIResponse;
      } catch {
        const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            return JSON.parse(jsonMatch[0]) as AIResponse;
          } catch {
            return null;
          }
        }
        return null;
      }
    };

    let parsedResponse = parseJsonFromText(aiResponse);
    if (!parsedResponse) {
      console.error('Failed to parse AI response, returning raw analysis text instead:', aiResponse);
      parsedResponse = {
        analysis: aiResponse || 'Unable to analyze symptoms. Please consult a healthcare professional.',
        confidence: 50,
        recommendations: [
          'Consult a healthcare professional immediately',
          'Monitor your symptoms closely',
          'Stay hydrated and rest',
          'Keep a record of your symptoms'
        ],
        urgency: 'medium',
        specialist: 'General Practitioner'
      };
    }

    // Ensure confidence is a number
    if (typeof parsedResponse.confidence === 'string') {
      parsedResponse.confidence = parseInt(parsedResponse.confidence) || 50;
    }

    if (typeof parsedResponse.confidence !== 'number') {
      parsedResponse.confidence = 50;
    }

    // Normalize recommendations array
    if (typeof parsedResponse.recommendations === 'string') {
      parsedResponse.recommendations = [parsedResponse.recommendations];
    }
    if (!Array.isArray(parsedResponse.recommendations)) {
      parsedResponse.recommendations = [parsedResponse.recommendations || "Consult a healthcare professional"];
    }

    // Normalize suggested medications array
    if (typeof parsedResponse.suggested_medications === 'string') {
      parsedResponse.suggested_medications = [parsedResponse.suggested_medications];
    }
    if (!Array.isArray(parsedResponse.suggested_medications)) {
      parsedResponse.suggested_medications = parsedResponse.suggested_medications ? [parsedResponse.suggested_medications] : [];
    }

    // Ensure text fields exist
    parsedResponse.conditions = parsedResponse.conditions || "Information not available";
    parsedResponse.next_steps = parsedResponse.next_steps || "Consult a healthcare professional for next steps.";
    parsedResponse.specialist = parsedResponse.specialist || "General Practitioner";

    return new Response(
      JSON.stringify(parsedResponse),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({
        error: errorMessage,
        analysis: "Error analyzing symptoms. Please try again or consult a healthcare professional.",
        confidence: 0,
        recommendations: ["Please consult a healthcare professional immediately"],
        urgency: "high",
        specialist: "General Practitioner"
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
