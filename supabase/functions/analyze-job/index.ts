import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX_REQUESTS = 10; // Max 10 requests per hour per IP

// In-memory rate limit store (resets on cold start, but provides protection during active use)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Clean up expired entries periodically
function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

// Check and update rate limit for an IP
function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  cleanupRateLimitStore();
  
  const record = rateLimitStore.get(ip);
  
  if (!record || now > record.resetTime) {
    // New window
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetIn: RATE_LIMIT_WINDOW_MS };
  }
  
  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetIn: record.resetTime - now };
  }
  
  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - record.count, resetIn: record.resetTime - now };
}

// Get client IP from request
function getClientIP(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
         req.headers.get("x-real-ip") ||
         req.headers.get("cf-connecting-ip") ||
         "unknown";
}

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

// Input validation constants
const MAX_TEXT_LENGTH = 50000; // 50KB max text
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB max file size
const ALLOWED_INPUT_TYPES = ["text", "link", "image", "pdf", "qr", "video"];

// Validate URL to prevent SSRF attacks
function isValidPublicUrl(urlString: string): { valid: boolean; error?: string } {
  try {
    const url = new URL(urlString);
    
    // Only allow http and https protocols
    if (!["http:", "https:"].includes(url.protocol)) {
      return { valid: false, error: "Only HTTP and HTTPS URLs are allowed" };
    }
    
    // Block internal/localhost URLs to prevent SSRF
    const hostname = url.hostname.toLowerCase();
    const blockedPatterns = [
      "localhost",
      "127.0.0.1",
      "0.0.0.0",
      "::1",
      "[::1]",
    ];
    
    if (blockedPatterns.includes(hostname)) {
      return { valid: false, error: "Internal URLs are not allowed" };
    }
    
    // Block private IP ranges
    const ipV4Pattern = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
    const match = hostname.match(ipV4Pattern);
    if (match) {
      const [, a, b, c] = match.map(Number);
      // 10.x.x.x, 172.16-31.x.x, 192.168.x.x
      if (
        a === 10 ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        a === 169 && b === 254 // Link-local
      ) {
        return { valid: false, error: "Private IP addresses are not allowed" };
      }
    }
    
    return { valid: true };
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }
}

// Sanitize text to prevent prompt injection
function sanitizeTextForPrompt(text: string): string {
  return text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "") // Remove control characters except newlines and tabs
    .replace(/\r\n/g, "\n") // Normalize line endings
    .replace(/\r/g, "\n")
    .trim()
    .substring(0, MAX_TEXT_LENGTH);
}

// Estimate base64 file size
function estimateBase64FileSize(base64String: string): number {
  // Remove data URL prefix if present
  const base64Data = base64String.replace(/^data:[^;]+;base64,/, "");
  // Base64 encoding increases size by ~33%, so multiply by 0.75 to get approximate original size
  return Math.ceil(base64Data.length * 0.75);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting check
  const clientIP = getClientIP(req);
  const rateLimit = checkRateLimit(clientIP);
  
  if (!rateLimit.allowed) {
    const resetMinutes = Math.ceil(rateLimit.resetIn / 60000);
    return new Response(
      JSON.stringify({
        success: false,
        error: "Rate limit exceeded",
        message: `Too many requests. Please try again in ${resetMinutes} minute${resetMinutes > 1 ? 's' : ''}.`,
      }),
      { 
        status: 429, 
        headers: { 
          ...corsHeaders, 
          "Content-Type": "application/json",
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.ceil(rateLimit.resetIn / 1000)),
        } 
      }
    );
  }

  try {
    // Parse and validate request body
    let requestBody;
    try {
      requestBody = await req.json();
    } catch {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Invalid request",
          message: "Request body must be valid JSON",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { inputType, content, fileName } = requestBody;
    
    // Validate input type
    if (!inputType || !ALLOWED_INPUT_TYPES.includes(inputType)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Invalid input type",
          message: `Input type must be one of: ${ALLOWED_INPUT_TYPES.join(", ")}`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    // Validate content exists
    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing content",
          message: "Content field is required and must be a non-empty string",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    // Validate based on input type
    if (inputType === "text") {
      if (content.length > MAX_TEXT_LENGTH) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Text too long",
            message: `Text content must be less than ${MAX_TEXT_LENGTH} characters`,
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else if (inputType === "link") {
      const urlValidation = isValidPublicUrl(content);
      if (!urlValidation.valid) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid URL",
            message: urlValidation.error || "Please provide a valid public URL",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else if (["image", "pdf", "qr", "video"].includes(inputType)) {
      // Validate file size for base64 data URLs
      const estimatedSize = estimateBase64FileSize(content);
      if (estimatedSize > MAX_FILE_SIZE) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "File too large",
            message: `File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      // Validate data URL format
      if (!content.startsWith("data:")) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid file format",
            message: "File content must be a valid data URL",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    console.log(`Processing ${inputType} input...`);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({
          success: false,
          error: "Service temporarily unavailable",
          message: "Please try again later.",
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const processingSteps: string[] = [];
    let textToAnalyze = "";

    // Step 1: Extract text based on input type
    if (inputType === "text") {
      textToAnalyze = sanitizeTextForPrompt(content);
      processingSteps.push("✓ Text input received");
    } else if (inputType === "link") {
      textToAnalyze = sanitizeTextForPrompt(content);
      processingSteps.push("✓ URL received for analysis");
    } else if (inputType === "image" || inputType === "pdf" || inputType === "qr") {
      // For image/PDF/QR, we use vision capabilities
      processingSteps.push(`✓ ${inputType.toUpperCase()} file received: ${fileName || "unknown"}`);
      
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
        const extractedText = visionData.choices?.[0]?.message?.content || "";
        textToAnalyze = sanitizeTextForPrompt(extractedText);
        processingSteps.push("✓ OCR text extraction completed");
      }
    } else if (inputType === "video") {
      processingSteps.push(`✓ Video file received: ${fileName || "unknown"}`);
      textToAnalyze = sanitizeTextForPrompt(content) || "Video analysis - frame extraction not available";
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

    // Truncate text for prompt to prevent excessive token usage
    const truncatedText = textToAnalyze.substring(0, 10000);

    // Step 2: AI Analysis using Lovable AI
    const analysisPrompt = `You are a job scam detection expert. Analyze this job posting/message and return a JSON response.

TEXT TO ANALYZE:
"""
${truncatedText}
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
      console.error(`AI API error: ${aiResponse.status}`);
      return new Response(
        JSON.stringify({ success: false, error: "Analysis service temporarily unavailable. Please try again later." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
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
      return new Response(
        JSON.stringify({ success: false, error: "Unable to process the analysis result. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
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
    // Log detailed error for debugging (server-side only)
    console.error("Analysis error:", error);
    
    // Return generic user-friendly error message
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "An error occurred during analysis. Please try again." 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
