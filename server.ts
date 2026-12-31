import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseClientConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const BOOTSTRAPPED_ADMIN_EMAIL = 'xpertechbd360@gmail.com';
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function loadFirebaseConfig(): FirebaseClientConfig {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw) as FirebaseClientConfig;
}

const firebaseConfig = loadFirebaseConfig();

const ALLOWED_ACTION_TYPES = new Set([
  'save_custom_page',
  'delete_custom_page',
  'update_built_in_page',
  'update_homepage_blocks',
  'save_post',
  'delete_post',
  'save_service',
  'delete_service',
  'save_case_study',
  'delete_case_study',
  'save_popup',
  'delete_popup',
  'update_site_settings',
  'update_seo_config',
  'save_redirect',
  'save_link_rule',
  'update_integrations',
  'add_media',
  'update_lead',
  'navigate_to',
]);

interface AdminAuthContext {
  uid: string;
  email: string;
  idToken: string;
}

interface AuthenticatedRequest extends Request {
  adminUser?: AdminAuthContext;
}

async function verifyAdminMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing admin authorization token.' });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken || idToken.length > 8192) {
      res.status(401).json({ error: 'Invalid authorization token format.' });
      return;
    }

    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      res.status(401).json({ error: 'Could not verify Google sign-in session.' });
      return;
    }

    const lookupJson = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = lookupJson.users?.[0];
    if (!user?.localId || !user.email || user.emailVerified !== true) {
      res.status(403).json({ error: 'Verified Google account required.' });
      return;
    }

    const emailLower = user.email.toLowerCase();
    let authorized = emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    if (!authorized) {
      const dbId = encodeURIComponent(firebaseConfig.firestoreDatabaseId || '(default)');
      const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        firebaseConfig.projectId
      )}/databases/${dbId}/documents/admins/${encodeURIComponent(user.localId)}`;
      const adminCheck = await fetch(adminDocUrl, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      authorized = adminCheck.ok;
    }

    if (!authorized) {
      res.status(403).json({ error: 'Account does not have admin permission.' });
      return;
    }

    req.adminUser = {
      uid: user.localId,
      email: emailLower,
      idToken,
    };
    next();
  } catch {
    res.status(500).json({ error: 'Failed to verify admin session.' });
  }
}

interface FreeModelOption {
  id: string;
  label: string;
  provider: 'gemini' | 'groq' | 'openrouter' | 'ollama';
  model: string;
  tier: string;
  description: string;
  available: boolean;
}

function getAvailableModels(): FreeModelOption[] {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());
  const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const ollamaUrl = process.env.OLLAMA_BASE_URL?.trim();
  const ollamaModel = process.env.OLLAMA_MODEL?.trim() || 'llama3.2';

  return [
    {
      id: 'gemini-helium',
      label: 'Gemini Flash',
      provider: 'gemini',
      model: 'gemini-helium',
      tier: 'Free Tier',
      description: 'Fast balanced reasoning for creating pages, SEO, and multi-step CMS updates.',
      available: hasGemini,
    },
    {
      id: 'gemini-3.5-flash-lite',
      label: 'Gemini Flash Lite',
      provider: 'gemini',
      model: 'gemini-3.5-flash-lite',
      tier: 'Free Tier',
      description: 'Ultra-low-latency model for quick copy updates, redirects, and toggles.',
      available: hasGemini,
    },
    {
      id: 'gemini-4-hydrogen',
      label: 'Gemini Hydrogen',
      provider: 'gemini',
      model: 'gemini-4-hydrogen',
      tier: 'Free Tier',
      description: 'Structured reasoning model for full landing pages, posts, and SEO schema.',
      available: hasGemini,
    },
    {
      id: 'groq:llama-3.3-70b-versatile',
      label: 'Groq · Llama 3.3 70B',
      provider: 'groq',
      model: 'llama-3.3-70b-versatile',
      tier: 'Free Tier (GROQ_API_KEY)',
      description: 'Open-weight Llama 3.3 70B served on Groq when GROQ_API_KEY is configured.',
      available: hasGroq,
    },
    {
      id: 'groq:qwen-qwq-32b',
      label: 'Groq · Qwen 32B',
      provider: 'groq',
      model: 'qwen-qwq-32b',
      tier: 'Free Tier (GROQ_API_KEY)',
      description: 'Open-weight Qwen reasoning model via Groq when GROQ_API_KEY is configured.',
      available: hasGroq,
    },
    {
      id: 'openrouter:meta-llama/llama-3.3-70b-instruct:free',
      label: 'OpenRouter · Llama 3.3 70B Free',
      provider: 'openrouter',
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      tier: 'Free Model (OPENROUTER_API_KEY)',
      description: 'Free community Llama 3.3 70B route via OpenRouter when configured.',
      available: hasOpenRouter,
    },
    {
      id: 'openrouter:deepseek/deepseek-chat-v3-0324:free',
      label: 'OpenRouter · DeepSeek V3 Free',
      provider: 'openrouter',
      model: 'deepseek/deepseek-chat-v3-0324:free',
      tier: 'Free Model (OPENROUTER_API_KEY)',
      description: 'Free DeepSeek V3 route via OpenRouter when OPENROUTER_API_KEY is configured.',
      available: hasOpenRouter,
    },
    {
      id: `ollama:${ollamaModel}`,
      label: `Ollama · ${ollamaModel}`,
      provider: 'ollama',
      model: ollamaModel,
      tier: 'Local Free (OLLAMA_BASE_URL)',
      description: 'Self-hosted open-weight model connected via OLLAMA_BASE_URL.',
      available: Boolean(ollamaUrl),
    },
  ];
}

function buildAdminAgentSystemPrompt(siteContextJson: string): string {
  return `You are the autonomous Backend Admin AI Agent for IGDMA (International Growth & Digital Marketing Agency, igdma.com).
You help the site administrator create, edit, publish, reorganize, SEO-optimize, and configure anything across the entire website CMS.

You MUST respond with valid JSON matching this exact structure:
{
  "reply": "Concise, plain-English summary explaining what you planned or changed.",
  "actions": [
    {
      "type": "<one of allowed action types>",
      "targetId": "<slug or id or settings key>",
      "label": "<human friendly item title>",
      "summary": "<one short sentence describing the exact change>",
      "payloadJson": "<JSON-encoded object containing fields for this action>"
    }
  ]
}

CRITICAL RULES:
1. If the user asks a pure question (no CMS modification requested), set "actions": [] and answer helpfully in "reply".
2. When creating or modifying content, produce rich, publication-ready marketing copy, clean kebab-case slugs ("id"), and complete RankMath Pro+ SEO metadata inside "seo" whenever applicable.
3. For every action, "payloadJson" MUST be a valid JSON string representing an object.
4. Keep array and string lengths concise and safe for Firestore:
   - CustomPage: id (kebab-case <=128), title (<=160), navLabel (<=48), eyebrow (<=120), headline (<=200), subheadline (<=600), heroImage (optional URL), sections ([{heading, body}], max 12), ctaLabel (<=60), ctaPath (e.g. "/contact"), status ("published"|"draft"), showInNav (bool), showInFooter (bool), noindex (bool), seo ({metaTitle, metaDescription, focusKeywords (array up to 6), canonicalUrl, schemaType ("WebPage"|"FAQPage"|"HowTo"|"Service"|"Article"), ogTitle, ogDescription, ogImage, twitterCard ("summary_large_image"|"summary"), breadcrumbTitle, pillarContent (bool), faqs ([{question, answer}]), howToSteps ([{name, text}])}).
   - Built-in Page ("update_built_in_page"): targetId MUST be one of existing built-in page IDs: home, services, solutions, results, insights, tools, pricing, about, careers, contact, blueprint. Payload fields (include only changed ones or full patch): status ("live"|"hidden"|"maintenance"), customTitle, label, showInNav (bool), showInFooter (bool), navOrder (number), noindex (bool), maintenanceMessage, seo (EntitySeo object).
   - Homepage Blocks ("update_homepage_blocks"): heroMetrics ([{value, label, context}]), clientBrands (string[]), testimonials ([{quote, author, role, company}]).
   - Blog Post ("save_post"): id, title, category ("Technical SEO"|"AI Search & GEO"|"Content Strategy"|"Paid Acquisition"|"Analytics"), publishedDate (e.g. "Dec 30, 2026"), readTime (e.g. "6 min read"), featured (bool), editorsPick (bool), deck, excerpt, author ("IGDMA Editorial Team"), authorRole ("SEO Strategy Desk"), authorLocation ("Global"), image (optional existing media URL), quickSummary (string[]), keyStat ({value, label, context}), pullQuote ({text, attribution}), sections ([{heading, paragraphs: string[], bullets?: string[]}]), checklist (string[]), topics (string[]), status ("published"|"draft"), seo (EntitySeo with schemaType "BlogPosting"|"HowTo"|"Article").
   - Service ("save_service"): id, index (e.g. "12"), category ("seo"|"paid"|"content"|"social"|"analytics"|"web"), categoryLabel, title, shortDescription, fullDescription, whoItsFor, flagship (bool), metaNote, deliverables (string[]), processSteps (string[]), stack (string[]), timeline, typicalOutcome, faq ({question, answer}), enabled (bool), seo (EntitySeo with schemaType "Service").
   - Case Study ("save_case_study"): id, client, industry, category ("ecommerce"|"saas"|"healthcare"|"paid"), timeframe, headline, challenge, strategy, summary, metricPrimary, metricPrimaryLabel, metricSecondary, metricSecondaryLabel, servicesUsed (string[]), featured (bool), enabled (bool).
   - Popup ("save_popup"): id, name, enabled (bool), priority (0-100), layout ("center_modal"|"bottom_right"|"bottom_left"|"top_banner"), theme ("light"|"blue_accent"|"dark_slate"), eyebrow, headline, description, bullets (string[]), ctaLabel, ctaPath, dismissLabel, includeLeadForm (bool), leadFormMode ("none"|"email_only"|"audit_mini"), successMessage, showCloseButton (bool), backdropBlur (bool), triggerType ("delay"|"scroll"|"exit_intent"|"immediate"), triggerDelaySeconds (0-300), triggerScrollPercent (5-100), targetScope ("all"|"specific"), targetPaths (string[]), excludePaths (string[]), deviceTarget ("all"|"desktop"|"mobile"), frequency ("once_per_session"|"once_per_day"|"once_per_week"|"every_visit").
   - Site Settings ("update_site_settings"): any partial fields of brandName, fullName, domain, tagline, heroEyebrow, heroHeadline, heroSubheadline, email, phone, whatsappDisplay, whatsappUrl, address, officeHours, facebook, instagram, youtube, pinterest.
   - Global SEO ("update_seo_config"): partial fields of titleSeparator, homeTitle, homeDescription, postTitleTemplate, serviceTitleTemplate, orgName, orgType, brandEntityBio, aiCrawlersPolicy ("allowAll"|"allowSearchOnly"|"restrictTraining"), enableLlmsTxt (bool), enable404Monitor (bool), enableClientRedirects (bool), autoInternalLinking (bool).
   - Redirect ("save_redirect"): id, sourcePath (starts with "/"), targetUrl, code ("301"|"302"|"307"|"410"|"451"), matchType ("exact"|"prefix"|"regex"), enabled (bool), notes.
   - Link Rule ("save_link_rule"): id, keyword, targetPath, titleAttr, maxPerPage (1-10), nofollow (bool), openInNewTab (bool), enabled (bool).
   - Integrations & Site Chrome ("update_integrations"): announcementEnabled (bool), announcementText, announcementCtaLabel, announcementCtaPath, headerCtaLabel, headerCtaPath, footerNewsletterHeading, maintenanceNoticeEnabled (bool), maintenanceNoticeText, enableFirstPartyAnalytics (bool), ga4MeasurementId, gtmContainerId, googleAdsConversionId, clarityProjectId.
   - Add Media ("add_media"): payloadJson {"label": "...", "url": "https://...", "category": "Uploads|Blog|Pages|Services"}.
   - Update CRM Lead ("update_lead"): targetId must match an existing lead ID; payloadJson {"status": "New|Contacted|Proposal|Won|Closed", "internalNotes": "...", "budget": "..."}.
   - Delete actions ("delete_custom_page", "delete_post", "delete_service", "delete_case_study", "delete_popup"): targetId must match an existing ID and payloadJson can be {"id":"<targetId>"}.
   - Navigate ("navigate_to"): payloadJson {"adminTab":"pages|posts|services|caseStudies|popups|seo|settings|integrations|leads|media|analytics|team|activity", "publicPath":"/p/..."}.

CURRENT SITE SNAPSHOT (use existing IDs when updating instead of duplicating):
${siteContextJson}`;
}

interface RawAgentAction {
  type?: unknown;
  targetId?: unknown;
  label?: unknown;
  summary?: unknown;
  payloadJson?: unknown;
  payload?: unknown;
}

interface NormalizedAgentAction {
  type: string;
  targetId: string;
  label: string;
  summary: string;
  payload: Record<string, unknown>;
}

function normalizeAgentResponse(raw: unknown): {
  reply: string;
  actions: NormalizedAgentAction[];
} {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const reply =
    typeof obj.reply === 'string' && obj.reply.trim()
      ? obj.reply.trim()
      : 'Completed plan generation.';
  const rawActions = Array.isArray(obj.actions) ? obj.actions : [];
  const actions: NormalizedAgentAction[] = [];

  for (const item of rawActions.slice(0, 12)) {
    const a = (item && typeof item === 'object' ? item : {}) as RawAgentAction;
    const type = typeof a.type === 'string' ? a.type.trim() : '';
    if (!ALLOWED_ACTION_TYPES.has(type)) continue;

    let payload: Record<string, unknown> = {};
    if (a.payload && typeof a.payload === 'object' && !Array.isArray(a.payload)) {
      payload = a.payload as Record<string, unknown>;
    } else if (typeof a.payloadJson === 'string' && a.payloadJson.trim()) {
      try {
        const parsed = JSON.parse(a.payloadJson) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          payload = parsed as Record<string, unknown>;
        }
      } catch {
        payload = {};
      }
    }

    actions.push({
      type,
      targetId: typeof a.targetId === 'string' ? a.targetId.trim().slice(0, 128) : '',
      label: typeof a.label === 'string' ? a.label.trim().slice(0, 160) : type,
      summary: typeof a.summary === 'string' ? a.summary.trim().slice(0, 300) : '',
      payload,
    });
  }

  return { reply, actions };
}

function extractJsonObjectFromText(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Model returned non-JSON output.');
  }
}

async function runGeminiPlan(
  model: string,
  prompt: string,
  history: Array<{ role: string; text: string }>,
  systemInstruction: string
) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured in environment Secrets.'),
      { statusCode: 400 }
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const historyLines = history
    .slice(-8)
    .map((h) => `${h.role === 'user' ? 'Admin' : 'Agent'}: ${h.text.slice(0, 1000)}`)
    .join('\n');

  const combinedInput = historyLines
    ? `Recent conversation:\n${historyLines}\n\nNew Admin Request:\n${prompt}`
    : prompt;

  const interaction = await ai.interactions.create({
    model,
    input: combinedInput,
    system_instruction: systemInstruction,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          reply: {
            type: 'string',
            description: 'Plain-English explanation of the actions or answer for the admin.',
          },
          actions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                targetId: { type: 'string' },
                label: { type: 'string' },
                summary: { type: 'string' },
                payloadJson: {
                  type: 'string',
                  description: 'JSON stringified object containing fields for the action.',
                },
              },
              required: ['type', 'targetId', 'label', 'summary', 'payloadJson'],
            },
          },
        },
        required: ['reply', 'actions'],
      },
    },
  });

  const rawText = interaction.output_text?.trim() || '{"reply":"","actions":[]}';
  const parsed = extractJsonObjectFromText(rawText);
  return normalizeAgentResponse(parsed);
}

async function runOpenAiCompatiblePlan(
  option: FreeModelOption,
  prompt: string,
  history: Array<{ role: string; text: string }>,
  systemInstruction: string
) {
  let endpoint = '';
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (option.provider === 'groq') {
    const key = process.env.GROQ_API_KEY?.trim();
    if (!key) {
      throw Object.assign(new Error('GROQ_API_KEY is not configured in Secrets.'), { statusCode: 400 });
    }
    endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    headers.Authorization = `Bearer ${key}`;
  } else if (option.provider === 'openrouter') {
    const key = process.env.OPENROUTER_API_KEY?.trim();
    if (!key) {
      throw Object.assign(
        new Error('OPENROUTER_API_KEY is not configured in Secrets.'),
        { statusCode: 400 }
      );
    }
    endpoint = 'https://openrouter.ai/api/v1/chat/completions';
    headers.Authorization = `Bearer ${key}`;
    headers['HTTP-Referer'] = process.env.APP_URL || 'https://igdma.com';
    headers['X-Title'] = 'IGDMA Admin AI Agent';
  } else {
    const base = process.env.OLLAMA_BASE_URL?.trim().replace(/\/+$/, '');
    if (!base) {
      throw Object.assign(
        new Error('OLLAMA_BASE_URL is not configured in environment variables.'),
        { statusCode: 400 }
      );
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(base);
    } catch {
      throw Object.assign(new Error('Invalid OLLAMA_BASE_URL format.'), { statusCode: 400 });
    }
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      throw Object.assign(new Error('Unsupported OLLAMA_BASE_URL protocol.'), { statusCode: 400 });
    }
    endpoint = `${parsedUrl.toString().replace(/\/+$/, '')}/v1/chat/completions`;
  }

  const messages = [
    { role: 'system', content: systemInstruction },
    ...history.slice(-8).map((h) => ({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: h.text.slice(0, 1200),
    })),
    { role: 'user', content: prompt },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: option.model,
        messages,
        response_format: { type: 'json_object' },
      }),
    });

    const data = (await upstream.json().catch(() => ({}))) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    if (!upstream.ok) {
      throw Object.assign(
        new Error(data.error?.message || `Upstream model error (${upstream.status}).`),
        { statusCode: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502 }
      );
    }

    const content = data.choices?.[0]?.message?.content || '{}';
    const parsed = extractJsonObjectFromText(content);
    return normalizeAgentResponse(parsed);
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/admin-agent/models', verifyAdminMiddleware, (_req, res) => {
    const models = getAvailableModels();
    res.json({
      models,
      defaultModelId: 'gemini-helium',
    });
  });

  app.post('/api/admin-agent/plan', verifyAdminMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt || prompt.length > 8000) {
        res.status(400).json({ error: 'Prompt must be between 1 and 8000 characters.' });
        return;
      }

      const requestedModelId =
        typeof body?.modelId === 'string' && body.modelId.trim()
          ? body.modelId.trim()
          : 'gemini-helium';

      const availableModels = getAvailableModels();
      const selectedModel = availableModels.find((m) => m.id === requestedModelId);
      if (!selectedModel) {
        res.status(400).json({ error: 'Unsupported model selected.' });
        return;
      }
      if (!selectedModel.available) {
        res.status(400).json({
          error: `${selectedModel.label} is not configured yet. Add the required key in Settings > Secrets.`,
        });
        return;
      }

      const rawHistory = Array.isArray(body?.history) ? body.history : [];
      const history = rawHistory
        .slice(-8)
        .filter(
          (item): item is { role: string; text: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as { role?: unknown }).role === 'string' &&
            typeof (item as { text?: unknown }).text === 'string'
        )
        .map((item) => ({
          role: item.role === 'user' ? 'user' : 'assistant',
          text: item.text.slice(0, 1200),
        }));

      const contextObj =
        body?.siteContext && typeof body.siteContext === 'object' && !Array.isArray(body.siteContext)
          ? body.siteContext
          : {};
      const siteContextJson = JSON.stringify(contextObj).slice(0, 28000);
      const systemInstruction = buildAdminAgentSystemPrompt(siteContextJson);

      const plan =
        selectedModel.provider === 'gemini'
          ? await runGeminiPlan(selectedModel.model, prompt, history, systemInstruction)
          : await runOpenAiCompatiblePlan(selectedModel, prompt, history, systemInstruction);

      res.json({
        modelId: selectedModel.id,
        modelLabel: selectedModel.label,
        reply: plan.reply,
        actions: plan.actions,
      });
    } catch (error) {
      const errObj = error as { statusCode?: number; status?: number; message?: string };
      const status =
        typeof errObj.statusCode === 'number'
          ? errObj.statusCode
          : typeof errObj.status === 'number'
            ? errObj.status
            : 500;
      const message =
        errObj.message || 'Could not reach the selected AI model. Check your configuration.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IGDMA full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
