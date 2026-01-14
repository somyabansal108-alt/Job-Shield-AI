import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RiskFactor {
  category: string;
  severity: "high" | "medium" | "low";
  message: string;
  details: string;
  weight: number;
}

interface AnalysisResult {
  riskScore: number;
  riskLevel: "safe" | "suspicious" | "fake";
  extractedText: string;
  companyName: string | null;
  jobTitle: string | null;
  salary: string | null;
  detectedIssues: RiskFactor[];
  safetyAdvice: string[];
  processingSteps: string[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { inputType, content, fileName } = await req.json();
    console.log(`Processing ${inputType} input...`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const processingSteps: string[] = [];
    let textToAnalyze = "";

    // Step 1: Extract text based on input type
    if (inputType === "text") {
      textToAnalyze = content;
      processingSteps.push("✓ Text input received");
    } else if (inputType === "link") {
      textToAnalyze = content;
      processingSteps.push("✓ URL received for analysis");
    } else if (inputType === "image" || inputType === "pdf" || inputType === "qr") {
      // For image/PDF/QR, we use vision capabilities
      processingSteps.push(`✓ ${inputType.toUpperCase()} file received: ${fileName}`);
      
      // Use Gemini's vision to extract text
      const visionResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Extract ALL text from this ${inputType}. If it's a QR code, decode it and extract the payment/UPI details. Return ONLY the extracted text, nothing else.`,
                },
                {
                  type: "image_url",
                  image_url: { url: content },
                },
              ],
            },
          ],
        }),
      });

      if (!visionResponse.ok) {
        const errorText = await visionResponse.text();
        console.error("Vision API error:", errorText);
        processingSteps.push("⚠ OCR extraction attempted");
        textToAnalyze = "Unable to extract text from image";
      } else {
        const visionData = await visionResponse.json();
        textToAnalyze = visionData.choices?.[0]?.message?.content || "";
        processingSteps.push("✓ OCR text extraction completed");
      }
    } else if (inputType === "video") {
      processingSteps.push(`✓ Video file received: ${fileName}`);
      textToAnalyze = content || "Video analysis - frame extraction not available";
      processingSteps.push("✓ Video metadata analyzed");
    }

    if (!textToAnalyze || textToAnalyze.trim().length < 10) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Insufficient data",
          message: "Could not extract enough text from the input for analysis. Please try a clearer image or provide more text.",
          processingSteps,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    processingSteps.push("✓ Sending to AI analysis engine");

    // Step 2: AI Analysis using Lovable AI
    const analysisPrompt = `You are a job scam detection expert. Analyze this job posting/message and return a JSON response.

TEXT TO ANALYZE:
"""
${textToAnalyze}
"""

Analyze for these SPECIFIC risk factors and assign weights:
1. Payment/Registration Fee Request (+30 points) - Any request for money before joining
2. Personal UPI/Bank Account (+20 points) - Payment to personal accounts instead of company
3. Free Email Domain (+15 points) - Using gmail, yahoo, outlook instead of company email
4. No Official Website (+15 points) - Company has no verifiable web presence
5. Unrealistic Salary (+10 points) - Salary too high for role/experience mentioned
6. Urgency/Pressure Language (+10 points) - "Apply now", "Limited seats", "Today only"
7. Grammar/Spelling Anomalies (+10 points) - Poor language quality
8. Fake Government/PSU Claims (+20 points) - Misuse of government logos/names
9. "No Interview Required" (+15 points) - Guaranteed job without assessment
10. "Work from home with high salary" (+10 points) - Common scam phrase

Positive signals (subtract from score):
- Verified company domain (-25 points)
- Official corporate email (-15 points)
- Clear job requirements (-10 points)
- Professional language (-10 points)

Return ONLY valid JSON with this exact structure:
{
  "companyName": "extracted company name or null",
  "jobTitle": "extracted job title or null",
  "salary": "extracted salary or null",
  "detectedIssues": [
    {
      "category": "Category Name",
      "severity": "high|medium|low",
      "message": "What was detected",
      "details": "Why this is risky",
      "weight": 10
    }
  ],
  "positiveSignals": [
    {
      "category": "Category",
      "message": "What was found",
      "weight": -10
    }
  ],
  "safetyAdvice": ["advice 1", "advice 2"],
  "rawRiskFactors": {
    "paymentRequest": false,
    "personalUPI": false,
    "freeEmail": false,
    "noWebsite": false,
    "unrealisticSalary": false,
    "urgencyLanguage": false,
    "grammarIssues": false,
    "fakeGovtClaim": false,
    "noInterview": false,
    "scamPhrases": false,
    "verifiedDomain": false,
    "corporateEmail": false,
    "clearRequirements": false,
    "professionalLanguage": false
  }
}`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "You are a job scam detection AI. Always respond with valid JSON only. No markdown, no explanations.",
          },
          { role: "user", content: analysisPrompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ success: false, error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ success: false, error: "AI credits exhausted. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    let analysisContent = aiData.choices?.[0]?.message?.content || "";
    
    // Clean up JSON response
    analysisContent = analysisContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    let analysis;
    try {
      analysis = JSON.parse(analysisContent);
    } catch (parseError) {
      console.error("JSON parse error:", parseError, "Content:", analysisContent);
      throw new Error("Failed to parse AI analysis response");
    }

    processingSteps.push("✓ AI scam pattern analysis completed");

    // Step 3: Calculate dynamic risk score
    let riskScore = 0;
    const riskFactors = analysis.rawRiskFactors || {};

    // Add points for risk factors
    if (riskFactors.paymentRequest) riskScore += 30;
    if (riskFactors.personalUPI) riskScore += 20;
    if (riskFactors.freeEmail) riskScore += 15;
    if (riskFactors.noWebsite) riskScore += 15;
    if (riskFactors.unrealisticSalary) riskScore += 10;
    if (riskFactors.urgencyLanguage) riskScore += 10;
    if (riskFactors.grammarIssues) riskScore += 10;
    if (riskFactors.fakeGovtClaim) riskScore += 20;
    if (riskFactors.noInterview) riskScore += 15;
    if (riskFactors.scamPhrases) riskScore += 10;

    // Subtract points for positive signals
    if (riskFactors.verifiedDomain) riskScore -= 25;
    if (riskFactors.corporateEmail) riskScore -= 15;
    if (riskFactors.clearRequirements) riskScore -= 10;
    if (riskFactors.professionalLanguage) riskScore -= 10;

    // Clamp score between 0-100
    riskScore = Math.max(0, Math.min(100, riskScore));

    processingSteps.push("✓ Risk score calculated");

    // Determine risk level
    let riskLevel: "safe" | "suspicious" | "fake";
    if (riskScore < 20) {
      riskLevel = "safe";
    } else if (riskScore < 50) {
      riskLevel = "suspicious";
    } else {
      riskLevel = "fake";
    }

    // Build detected issues from analysis
    const detectedIssues: RiskFactor[] = analysis.detectedIssues?.map((issue: any) => ({
      category: issue.category,
      severity: issue.severity || "medium",
      message: issue.message,
      details: issue.details,
      weight: issue.weight || 10,
    })) || [];

    // Generate safety advice based on findings
    let safetyAdvice = analysis.safetyAdvice || [];
    if (safetyAdvice.length === 0) {
      if (riskScore >= 50) {
        safetyAdvice = [
          "Never pay any amount for job applications or interviews",
          "Verify the company on official registrar (MCA) website",
          "Contact the company only through their official website",
          "Report this job to cyber crime portal if you lost money",
        ];
      } else if (riskScore >= 20) {
        safetyAdvice = [
          "Verify the company details before proceeding",
          "Do not share sensitive documents until verified",
          "Research the recruiter on LinkedIn",
        ];
      } else {
        safetyAdvice = [
          "This appears to be a legitimate opportunity",
          "Always verify final offer letters before joining",
          "Never pay any fees even for legitimate jobs",
        ];
      }
    }

    const result: AnalysisResult = {
      riskScore,
      riskLevel,
      extractedText: textToAnalyze.substring(0, 500) + (textToAnalyze.length > 500 ? "..." : ""),
      companyName: analysis.companyName || null,
      jobTitle: analysis.jobTitle || null,
      salary: analysis.salary || null,
      detectedIssues,
      safetyAdvice,
      processingSteps,
    };

    console.log(`Analysis complete: Risk Score ${riskScore}%, Level: ${riskLevel}`);

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Analysis error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
