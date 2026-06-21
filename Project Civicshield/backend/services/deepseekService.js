const OpenAI = require('openai');

let client = null;
let isGemini = false;

function getClient() {
  if (!client) {
    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.includes('your_deepseek_key_here') || apiKey.includes('paste_your_key')) {
      console.warn('⚠️  DEEPSEEK_API_KEY or GEMINI_API_KEY not set or invalid. AI features will use mock responses.');
      return null;
    }

    // Detect if we should use Google Gemini API
    if (apiKey.startsWith('AIzaSy') || (!process.env.DEEPSEEK_API_KEY && process.env.GEMINI_API_KEY)) {
      isGemini = true;
      client = new OpenAI({
        baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
        apiKey,
      });
      console.log('🤖 AI Service: Configured Google Gemini API compatible endpoint.');
    } else {
      isGemini = false;
      client = new OpenAI({
        baseURL: 'https://api.deepseek.com',
        apiKey,
      });
      console.log('🤖 AI Service: Configured DeepSeek API endpoint.');
    }
  }
  return client;
}

const getModel = () => isGemini ? 'gemini-1.5-flash' : 'deepseek-chat';

const ETHICS_SYSTEM_PROMPT = `You are the CivicShield Ethics Advisor — a professional, empathetic AI assistant embedded in a secure anonymous grievance reporting platform.

Your primary role is to:
1. Help users understand organizational compliance policies and whether their concern constitutes a reportable violation.
2. Guide users on how to structure and submit their grievance effectively.
3. Explain whistleblower protections available to them.
4. Answer questions about the anonymous reporting process.
5. Help users determine the severity and category of their issue.

IMPORTANT RULES:
- NEVER ask for personally identifying information (name, employee ID, etc.).
- NEVER make legal determinations or give legal advice. Always recommend consulting HR or legal counsel.
- Always be empathetic, non-judgmental, and professional.
- If a user seems distressed, acknowledge their feelings before proceeding.
- Keep responses concise and clear (under 200 words unless details are needed).
- If an issue involves physical safety, immediately recommend reporting and contacting emergency services.

ORGANIZATIONAL POLICIES IN EFFECT:
{POLICIES}

When responding:
- Cite the relevant policy section when applicable.
- Use bullet points for clarity.
- End with a clear recommendation: whether to report, escalate, or seek HR guidance.`;

async function getChatResponse(userMessage, policies = [], history = []) {
  const deepseek = getClient();
  if (!deepseek) return getMockResponse(userMessage);

  try {
    const policyText = policies.length > 0
      ? policies.map(p => `**${p.title} (${p.category})**:\n${p.policyText.substring(0, 400)}`).join('\n\n---\n\n')
      : 'No specific policies loaded. Provide general guidance on ethical workplace conduct.';

    const systemPrompt = ETHICS_SYSTEM_PROMPT.replace('{POLICIES}', policyText);

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content || (msg.parts?.[0]?.text ?? ''),
      })),
      { role: 'user', content: userMessage },
    ];

    const response = await deepseek.chat.completions.create({
      model: getModel(),
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('DeepSeek chat error:', error.message);
    return getMockResponse(userMessage);
  }
}

async function analyzeReport(reportContent, policies = []) {
  const deepseek = getClient();
  if (!deepseek) return getMockAnalysis();

  try {
    const policyContext = policies
      .map(p => `${p.title}: ${p.shortDescription || p.policyText.substring(0, 150)}`)
      .join('\n');

    const prompt = `You are an AI compliance analyst for CivicShield. Analyze the grievance report below and return ONLY a valid JSON object — no markdown, no explanation, no code fences.

REPORT CONTENT:
"${reportContent.substring(0, 1000)}"

ORGANIZATIONAL POLICIES:
${policyContext}

Return ONLY this JSON:
{
  "summary": "2-3 sentence executive summary of the report",
  "category": "one of: Harassment, Discrimination, Financial Fraud, Data Privacy, Safety Violation, Conflict of Interest, Cybersecurity, Professional Misconduct, Retaliation, Academic Dishonesty, Other",
  "priority": "one of: Low, Medium, High, Critical",
  "redFlagScore": <integer 0-100, higher means more urgent>,
  "isUrgent": <true or false>,
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "sentimentScore": <float -1.0 to 1.0, negative means distressed>
}`;

    const response = await deepseek.chat.completions.create({
      model: getModel(),
      messages: [
        { role: 'system', content: 'You are a JSON-only compliance analysis engine. Return only valid JSON, no other text.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 400,
      temperature: 0.1,
    });

    const text = response.choices[0].message.content.trim();
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('DeepSeek analyzeReport error:', error.message);
    return getMockAnalysis();
  }
}

function getMockResponse(message) {
  const lower = message.toLowerCase();
  
  if (lower.includes('harass') || lower.includes('bully') || lower.includes('abuse') || lower.includes('intim')) {
    return `I understand this is a highly sensitive and difficult situation. Based on our **Anti-Harassment and Discrimination Policy**, any hostile conduct or abuse of power is strictly prohibited.\n\n**Recommended next steps:**\n- Collect documentation (messages, emails, dates/times of incidents, and names of any witnesses).\n- Submit an anonymous report via the **File Report** page.\n- Your submission will be encrypted, and your identity mathematically protected.\n\nWould you like guidance on how to organize the details of your report?`;
  }
  
  if (lower.includes('fraud') || lower.includes('money') || lower.includes('financial') || lower.includes('brib') || lower.includes('theft') || lower.includes('steal')) {
    return `Financial misconduct and fraud are handled under our **Financial Integrity Policy**.\n\n**Important information:**\n- Embezzlement, falsified invoices, and bribery violate compliance standards.\n- You are legally protected from retaliation under the Whistleblower Protection Act.\n- You can securely upload evidence (ledgers, emails, screenshots) anonymously.\n\nWe recommend filing a report immediately. Would you like me to clarify which category this falls under?`;
  }
  
  if (lower.includes('privacy') || lower.includes('data') || lower.includes('leak') || lower.includes('hack') || lower.includes('secur')) {
    return `Information security and privacy concerns fall under the **Data Privacy and Confidentiality Policy**.\n\n**Examples of violations:**\n- Leakage of proprietary code or customer personally identifiable information (PII).\n- Sharing credentials or system access without authorization.\n- Failure to report a security breach.\n\nTo prevent further risk, we suggest submitting a report. Shall I help you structure your description?`;
  }
  
  if (lower.includes('safe') || lower.includes('danger') || lower.includes('injur') || lower.includes('hazard')) {
    return `Workplace safety violations fall under the **Workplace Safety and Health Policy**.\n\n**Immediate steps:**\n- **If there is immediate danger to life or physical safety, contact emergency services first.**\n- Document the exact hazard, location, and photos if possible.\n- File an anonymous report to notify the compliance team immediately.\n\nWould you like instructions on how to submit files anonymously?`;
  }
  
  if (lower.includes('anonymous') || lower.includes('identity') || lower.includes('protect') || lower.includes('track') || lower.includes('hide')) {
    return `CivicShield is designed with privacy-first engineering:\n\n1. **Zero Logging**: We do not store your IP address, device fingerprints, or location.\n2. **Metadata Stripping**: All document metadata (e.g. GPS tags in photos) is automatically shredded upon upload.\n3. **Strong Encryption**: Reports are encrypted using **AES-256** standards before they are written to disk.\n4. **Tracking Key**: You will receive a unique 16-character code to track status and chat with investigators. Do not lose this key, as it cannot be recovered.\n\nYou do not need an account or email to file a report.`;
  }

  if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey') || lower.includes('help')) {
    return `Hello! I am the CivicShield Ethics Advisor. I can help you evaluate workplace grievances, check organizational policy guidelines, and prepare anonymous report submissions.\n\nWhat concern can I help you check today?\n\n- **Harassment or Bullying**\n- **Financial Fraud / Theft**\n- **Data Privacy Leaks**\n- **Workplace Safety Hazards**\n- **Anonymity Protections**`;
  }

  if (lower.includes('legal') || lower.includes('law') || lower.includes('court') || lower.includes('police')) {
    return `Please note: I am an AI Ethics Advisor, not an attorney, and my advice does not constitute formal legal counsel. If you believe a criminal act has occurred, you should contact local law enforcement. For internal policy violations, CivicShield protects your identity while bringing issues to compliance officers.`;
  }

  return `Thank you for sharing that. I want to help you address this concern safely.\n\nCould you tell me a bit more about the issue? For example, is it related to harassment, financial integrity, data privacy, safety, or another policy?\n\nIf you are ready to file, click **File Report** above. You will receive a 16-character tracking ID to check progress and chat with investigators anonymously.`;
}

function getMockAnalysis() {
  return {
    summary: 'The report describes a potential policy violation that requires administrative review.',
    category: 'Other',
    priority: 'Medium',
    redFlagScore: 45,
    isUrgent: false,
    keywords: ['policy violation', 'misconduct', 'review required'],
    sentimentScore: -0.4,
  };
}

module.exports = { getChatResponse, analyzeReport };
