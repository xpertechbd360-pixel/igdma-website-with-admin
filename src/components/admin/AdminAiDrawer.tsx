import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  History,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useCms } from '../../lib/cmsStore';
import {
  AdminTargetTab,
  AgentActionItem,
  AgentNavigationTarget,
  buildCompactSiteContext,
  executeAgentAction,
  FreeModelOption,
  undoAgentAction,
  UndoSnapshot,
} from '../../lib/adminAgentExecutor';

type ExecutionMode = 'autonomous' | 'review';
type DrawerView = 'chat' | 'history';

interface TrackedAction extends AgentActionItem {
  status: 'planned' | 'applied' | 'failed' | 'skipped' | 'undone';
  resultMessage?: string;
  targetTab?: AdminTargetTab;
  entityId?: string;
  publicPath?: string;
  undoSnapshot: UndoSnapshot;
}

interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  modelLabel?: string;
  timestamp: string;
  actions?: TrackedAction[];
  error?: string;
}

interface AdminAiDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigateTarget: (target: AgentNavigationTarget) => void;
  onNotify: (message: string) => void;
}

const QUICK_PROMPTS = [
  {
    title: 'Create WordPress-style landing page',
    prompt:
      'Create and publish a new custom landing page at /p/b2b-saas-seo for B2B SaaS SEO & AI Search Services with 4 detailed sections, FAQ schema, full RankMath SEO metadata, and add it to the top navigation menu.',
  },
  {
    title: 'Write & publish SEO blog guide',
    prompt:
      'Write and publish a new editorial blog article on "How Generative Engine Optimization (GEO) Drives Pipeline in 2027" with sections, key stat, checklist, and complete BlogPosting SEO meta.',
  },
  {
    title: 'Launch exit-intent audit popup',
    prompt:
      'Create and enable an exit-intent popup campaign offering a free 90-day SEO & AI Search Audit with an email capture form.',
  },
  {
    title: 'Navigation, hero & 301 redirect update',
    prompt:
      'Make Pricing visible in the top navigation bar, enable the top announcement banner with a Free SEO Audit CTA, and add an active 301 redirect from /old-seo to /services/technical-seo.',
  },
];

function formatActionType(type: string): string {
  return type
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AdminAiDrawer({
  open,
  onClose,
  onNavigateTarget,
  onNotify,
}: AdminAiDrawerProps) {
  const cms = useCms();

  const [view, setView] = useState<DrawerView>('chat');
  const [mode, setMode] = useState<ExecutionMode>('autonomous');
  const [models, setModels] = useState<FreeModelOption[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('gemini-helium');
  const [modelsLoading, setModelsLoading] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const [promptInput, setPromptInput] = useState('');
  const [running, setRunning] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loadModels = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    setModelsLoading(true);
    setModelsError(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin-agent/models', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const data = (await res.json()) as {
        models?: FreeModelOption[];
        defaultModelId?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || `Failed to load AI models (${res.status}).`);
      }
      const list = Array.isArray(data.models) ? data.models : [];
      setModels(list);
      const firstAvailable = list.find((m) => m.available);
      if (data.defaultModelId && list.some((m) => m.id === data.defaultModelId && m.available)) {
        setSelectedModelId(data.defaultModelId);
      } else if (firstAvailable) {
        setSelectedModelId(firstAvailable.id);
      }
    } catch (err) {
      setModelsError(err instanceof Error ? err.message : 'Unable to reach AI agent backend.');
    } finally {
      setModelsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      if (models.length === 0) {
        void loadModels();
      }
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, models.length, loadModels]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, running]);

  const activeModel = useMemo(
    () => models.find((m) => m.id === selectedModelId),
    [models, selectedModelId]
  );

  const updateActionInMessages = (
    messageId: string,
    actionId: string,
    updater: (act: TrackedAction) => TrackedAction
  ) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.actions
          ? {
              ...msg,
              actions: msg.actions.map((act) => (act.id === actionId ? updater(act) : act)),
            }
          : msg
      )
    );
  };

  const handleApplyAction = async (messageId: string, action: TrackedAction) => {
    setBusyActionId(action.id);
    const result = await executeAgentAction(action, cms, onNavigateTarget);
    updateActionInMessages(messageId, action.id, (prev) => ({
      ...prev,
      status: result.status,
      resultMessage: result.message,
      targetTab: result.targetTab,
      entityId: result.entityId,
      publicPath: result.publicPath,
      undoSnapshot: result.undoSnapshot,
    }));
    setBusyActionId(null);
    onNotify(result.message);
  };

  const handleSkipAction = (messageId: string, actionId: string) => {
    updateActionInMessages(messageId, actionId, (prev) => ({
      ...prev,
      status: 'skipped',
      resultMessage: 'Skipped by admin.',
    }));
  };

  const handleUndoAction = async (messageId: string, action: TrackedAction) => {
    if (action.undoSnapshot.kind === 'none') return;
    setBusyActionId(action.id);
    try {
      const msg = await undoAgentAction(action.undoSnapshot, cms);
      updateActionInMessages(messageId, action.id, (prev) => ({
        ...prev,
        status: 'undone',
        resultMessage: msg,
        undoSnapshot: { kind: 'none' },
      }));
      onNotify(msg);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Undo failed.');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleApplyAll = async (messageId: string, actions: TrackedAction[]) => {
    const planned = actions.filter((a) => a.status === 'planned');
    for (const action of planned) {
      await handleApplyAction(messageId, action);
    }
  };

  const handleSubmitPrompt = async (overridePrompt?: string) => {
    const prompt = (overridePrompt ?? promptInput).trim();
    if (!prompt || running) return;
    const user = auth.currentUser;
    if (!user) {
      onNotify('Sign in as admin before using the AI Agent.');
      return;
    }

    setView('chat');
    if (!overridePrompt) setPromptInput('');

    const userMsg: ConversationMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages.slice(-8).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setRunning(true);

    try {
      const idToken = await user.getIdToken();
      const siteContext = buildCompactSiteContext(cms);

      const res = await fetch('/api/admin-agent/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          prompt,
          modelId: selectedModelId,
          history: historyPayload,
          siteContext,
        }),
      });

      const data = (await res.json()) as {
        modelId?: string;
        modelLabel?: string;
        reply?: string;
        actions?: Array<{
          type: string;
          targetId: string;
          label: string;
          summary: string;
          payload: Record<string, unknown>;
        }>;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || `AI request failed (${res.status}).`);
      }

      const rawActions = Array.isArray(data.actions) ? data.actions : [];
      const assistantMsgId = `a-${Date.now()}`;
      const trackedActions: TrackedAction[] = rawActions.map((act, idx) => ({
        id: `${assistantMsgId}-act-${idx}`,
        type: act.type,
        targetId: act.targetId,
        label: act.label,
        summary: act.summary,
        payload: act.payload || {},
        status: 'planned',
        undoSnapshot: { kind: 'none' },
      }));

      if (mode === 'autonomous' && trackedActions.length > 0) {
        for (let i = 0; i < trackedActions.length; i++) {
          const item = trackedActions[i];
          const resExec = await executeAgentAction(item, cms, onNavigateTarget);
          trackedActions[i] = {
            ...item,
            status: resExec.status,
            resultMessage: resExec.message,
            targetTab: resExec.targetTab,
            entityId: resExec.entityId,
            publicPath: resExec.publicPath,
            undoSnapshot: resExec.undoSnapshot,
          };
        }
      }

      const assistantMsg: ConversationMessage = {
        id: assistantMsgId,
        role: 'assistant',
        text: data.reply || 'Plan ready.',
        modelLabel: data.modelLabel || activeModel?.label || selectedModelId,
        timestamp: new Date().toISOString(),
        actions: trackedActions,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      const appliedCount = trackedActions.filter((a) => a.status === 'applied').length;
      if (appliedCount > 0) {
        onNotify(
          `AI Agent applied ${appliedCount} ${appliedCount === 1 ? 'change' : 'changes'} to Firestore.`
        );
      }

      void cms.saveAiAgentRun({
        modelId: data.modelId || selectedModelId,
        prompt,
        reply: assistantMsg.text,
        actionsSummary: trackedActions.map((a) => ({
          type: a.type,
          targetId: a.targetId,
          label: a.label,
          status: a.status,
        })),
      });
    } catch (err) {
      const errorText = err instanceof Error ? err.message : 'Failed to run AI Agent.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Could not complete that request.',
          error: errorText,
          modelLabel: activeModel?.label || selectedModelId,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setRunning(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#202124]/35 flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Backend Admin AI Agent"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] h-full bg-white border-l border-[#DADCE0] shadow-2xl flex flex-col"
      >
        {/* Top Drawer Header */}
        <div className="px-5 py-3.5 border-b border-[#DADCE0] flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-[#202124] truncate">
                AI Admin Copilot
              </h2>
              <p className="text-[12px] text-[#5F6368] truncate">
                Create, edit &amp; configure anything in your CMS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setView(view === 'chat' ? 'history' : 'chat')}
              className={`h-8 px-2.5 rounded-lg border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                view === 'history'
                  ? 'border-[#1A73E8] bg-[#E8F0FE] text-[#174EA6]'
                  : 'border-[#DADCE0] bg-white text-[#3C4043] hover:bg-[#F8F9FA]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>History</span>
              <span className="tabular-nums text-[11px] opacity-80">
                {cms.aiAgentRuns.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Agent drawer"
              className="p-1.5 rounded-full text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Model Selector & Execution Mode Strip */}
        <div className="px-5 py-2.5 border-b border-[#E8EAED] bg-[#F8F9FA] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Cpu className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
            <label htmlFor="ai-model-select" className="sr-only">
              Select free AI model
            </label>
            <select
              id="ai-model-select"
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              disabled={modelsLoading || running}
              className="h-8 max-w-full flex-1 bg-white border border-[#DADCE0] rounded-lg px-2.5 text-[12.5px] font-medium text-[#202124] focus:outline-none focus:border-[#1A73E8]"
            >
              {models.length === 0 ? (
                <option value="gemini-helium">Gemini Flash · Free Tier</option>
              ) : (
                models.map((m) => (
                  <option key={m.id} value={m.id} disabled={!m.available}>
                    {m.label} · {m.available ? m.tier : 'Not configured in Secrets'}
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              onClick={() => void loadModels()}
              title="Refresh available models"
              aria-label="Refresh available models"
              className="p-1.5 rounded-lg border border-[#DADCE0] bg-white text-[#5F6368] hover:text-[#202124] cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${modelsLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div
            className="inline-flex rounded-lg border border-[#DADCE0] bg-white p-0.5 shrink-0"
            role="group"
            aria-label="Execution mode"
          >
            <button
              type="button"
              onClick={() => setMode('autonomous')}
              className={`h-7 px-2.5 rounded-md text-[12px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'autonomous'
                  ? 'bg-[#1A73E8] text-white'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              Autonomous
            </button>
            <button
              type="button"
              onClick={() => setMode('review')}
              className={`h-7 px-2.5 rounded-md text-[12px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'review'
                  ? 'bg-[#1A73E8] text-white'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              Review first
            </button>
          </div>
        </div>

        {modelsError && (
          <div className="mx-5 mt-3 rounded-lg border border-[#D93025]/30 bg-[#FCE8E6] px-3 py-2 text-[12px] text-[#A50E0E] flex items-center justify-between gap-2">
            <span>{modelsError}</span>
            <button
              type="button"
              onClick={() => void loadModels()}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {view === 'history' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-semibold text-[#202124]">
                  Saved Agent Run Audit ({cms.aiAgentRuns.length})
                </h3>
                {cms.aiAgentRuns.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void cms.clearAiAgentRuns()}
                    className="text-[12px] font-medium text-[#D93025] hover:underline cursor-pointer"
                  >
                    Clear history
                  </button>
                )}
              </div>

              {cms.aiAgentRuns.length === 0 ? (
                <div className="py-14 text-center space-y-2 border border-dashed border-[#DADCE0] rounded-xl bg-[#F8F9FA]">
                  <Clock className="w-6 h-6 text-[#80868B] mx-auto" />
                  <p className="text-[13px] font-medium text-[#202124]">No AI runs logged yet</p>
                  <p className="text-[12px] text-[#5F6368]">
                    Commands you run appear here with model &amp; change audit trails.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cms.aiAgentRuns.map((run) => (
                    <div
                      key={run.id}
                      className="rounded-xl border border-[#DADCE0] bg-white p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11.5px] text-[#5F6368] flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-[#1A73E8]">{run.modelId}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(run.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-[13px] font-medium text-[#202124] mt-1">
                            {run.prompt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void cms.deleteAiAgentRun(run.id)}
                          aria-label="Delete run entry"
                          className="p-1 text-[#80868B] hover:text-[#D93025] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {run.reply && (
                        <p className="text-[12px] text-[#5F6368] leading-relaxed">{run.reply}</p>
                      )}

                      {run.actionsSummary.length > 0 && (
                        <div className="pt-2 border-t border-[#F1F3F4] space-y-1">
                          {run.actionsSummary.map((act, idx) => (
                            <div
                              key={`${run.id}-${idx}`}
                              className="text-[11.5px] flex items-center justify-between gap-2 text-[#3C4043]"
                            >
                              <span className="truncate">
                                {formatActionType(act.type)}: {act.label}
                              </span>
                              <span
                                className={`shrink-0 font-medium ${
                                  act.status === 'applied'
                                    ? 'text-[#1E8E3E]'
                                    : act.status === 'failed'
                                      ? 'text-[#D93025]'
                                      : 'text-[#5F6368]'
                                }`}
                              >
                                {act.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setPromptInput(run.prompt);
                            setView('chat');
                            window.setTimeout(() => inputRef.current?.focus(), 40);
                          }}
                          className="text-[12px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          Load into prompt box →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : messages.length === 0 ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#202124]">
                  <Bot className="w-4 h-4 text-[#1A73E8]" />
                  Full CMS Control Ready
                </div>
                <p className="text-[12.5px] text-[#5F6368] leading-relaxed">
                  Ask in plain English to create or edit custom pages, built-in page controls,
                  blog posts, services, case studies, popups, RankMath SEO settings, redirects,
                  navigation menus, or site branding. Every write is undoable.
                </p>
                <p className="text-[11.5px] text-[#5F6368]">
                  Free open-weight providers (Groq, OpenRouter, Ollama) can be enabled alongside
                  built-in Google Gemini free-tier models via environment Secrets.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#5F6368]">
                  Quick actions
                </div>
                <div className="space-y-2">
                  {QUICK_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => void handleSubmitPrompt(item.prompt)}
                      className="w-full text-left rounded-xl border border-[#DADCE0] bg-white hover:border-[#1A73E8] hover:bg-[#F8F9FA] p-3 transition-colors cursor-pointer space-y-1"
                    >
                      <div className="text-[13px] font-medium text-[#202124] flex items-center justify-between gap-2">
                        <span>{item.title}</span>
                        <Play className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                      </div>
                      <p className="text-[12px] text-[#5F6368] line-clamp-2">{item.prompt}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[88%] rounded-2xl rounded-br-sm bg-[#1A73E8] text-white px-4 py-2.5 text-[13px] leading-relaxed">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                const plannedCount = msg.actions?.filter((a) => a.status === 'planned').length ?? 0;

                return (
                  <div key={msg.id} className="space-y-2.5">
                    <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5F6368]">
                        <span className="font-medium text-[#202124] inline-flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#1A73E8]" />
                          {msg.modelLabel || 'AI Agent'}
                        </span>
                        <span className="tabular-nums">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      {msg.error ? (
                        <div className="rounded-lg border border-[#D93025]/30 bg-[#FCE8E6] px-3 py-2 text-[12.5px] text-[#A50E0E] flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{msg.error}</span>
                        </div>
                      ) : (
                        <p className="text-[13px] text-[#202124] leading-relaxed">{msg.text}</p>
                      )}
                    </div>

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="space-y-2">
                        {plannedCount > 1 && (
                          <div className="flex items-center justify-between px-1">
                            <span className="text-[12px] text-[#5F6368] tabular-nums">
                              {plannedCount} planned changes ready
                            </span>
                            <button
                              type="button"
                              disabled={busyActionId !== null}
                              onClick={() => void handleApplyAll(msg.id, msg.actions!)}
                              className="h-7 px-3 rounded-lg bg-[#1A73E8] text-white text-[12px] font-medium hover:bg-[#1765CC] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                            >
                              Apply all ({plannedCount})
                            </button>
                          </div>
                        )}

                        {msg.actions.map((act) => {
                          const isBusy = busyActionId === act.id;
                          return (
                            <div
                              key={act.id}
                              className="rounded-xl border border-[#DADCE0] bg-white p-3.5 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-[11.5px] font-medium text-[#5F6368]">
                                    {formatActionType(act.type)}
                                    {act.targetId ? (
                                      <>
                                        <span aria-hidden="true"> · </span>
                                        <span className="font-mono text-[#3C4043]">
                                          {act.targetId}
                                        </span>
                                      </>
                                    ) : null}
                                  </div>
                                  <div className="text-[13.5px] font-semibold text-[#202124] truncate">
                                    {act.label}
                                  </div>
                                </div>

                                <span
                                  className={`text-[11.5px] font-semibold shrink-0 whitespace-nowrap ${
                                    act.status === 'applied'
                                      ? 'text-[#1E8E3E]'
                                      : act.status === 'failed'
                                        ? 'text-[#D93025]'
                                        : act.status === 'undone' || act.status === 'skipped'
                                          ? 'text-[#5F6368]'
                                          : 'text-[#B06000]'
                                  }`}
                                >
                                  {act.status === 'applied'
                                    ? 'Applied'
                                    : act.status === 'failed'
                                      ? 'Failed'
                                      : act.status === 'undone'
                                        ? 'Undone'
                                        : act.status === 'skipped'
                                          ? 'Skipped'
                                          : 'Planned'}
                                </span>
                              </div>

                              {(act.resultMessage || act.summary) && (
                                <p className="text-[12px] text-[#5F6368] leading-relaxed">
                                  {act.resultMessage || act.summary}
                                </p>
                              )}

                              <div className="pt-1 flex flex-wrap items-center gap-2">
                                {act.status === 'planned' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleApplyAction(msg.id, act)}
                                      className="h-7 px-2.5 rounded-lg bg-[#1A73E8] text-white text-[12px] font-medium hover:bg-[#1765CC] disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      {isBusy ? 'Applying…' : 'Apply'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleSkipAction(msg.id, act.id)}
                                      className="h-7 px-2.5 rounded-lg border border-[#DADCE0] bg-white text-[#5F6368] text-[12px] font-medium hover:bg-[#F8F9FA] cursor-pointer whitespace-nowrap"
                                    >
                                      Skip
                                    </button>
                                  </>
                                )}

                                {act.status === 'applied' && act.undoSnapshot.kind !== 'none' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleUndoAction(msg.id, act)}
                                    className="h-7 px-2.5 rounded-lg border border-[#DADCE0] bg-white text-[#3C4043] text-[12px] font-medium hover:bg-[#F8F9FA] disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    {isBusy ? 'Reverting…' : 'Undo'}
                                  </button>
                                )}

                                {act.status === 'applied' && act.targetTab && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onNavigateTarget({
                                        adminTab: act.targetTab,
                                        entityId: act.entityId,
                                      });
                                    }}
                                    className="h-7 px-2.5 rounded-lg border border-[#DADCE0] bg-white text-[#1A73E8] text-[12px] font-medium hover:bg-[#E8F0FE]/50 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  >
                                    <Wrench className="w-3 h-3" />
                                    Open editor
                                  </button>
                                )}

                                {act.status === 'applied' && act.publicPath && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onNavigateTarget({ publicPath: act.publicPath })
                                    }
                                    className="h-7 px-2.5 rounded-lg border border-[#DADCE0] bg-white text-[#1A73E8] text-[12px] font-medium hover:bg-[#E8F0FE]/50 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  >
                                    Preview live
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {running && (
                <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-3.5 flex items-center gap-2.5 text-[12.5px] text-[#5F6368]">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#1A73E8]" />
                  <span>
                    {mode === 'autonomous'
                      ? 'Planning & applying CMS updates…'
                      : 'Drafting CMS action plan…'}
                  </span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>
          )}
        </div>

        {/* Bottom Prompt Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmitPrompt();
          }}
          className="px-5 py-3.5 border-t border-[#DADCE0] bg-[#F8F9FA] space-y-2 shrink-0"
        >
          <div className="rounded-xl border border-[#DADCE0] bg-white focus-within:border-[#1A73E8] transition-colors p-2.5">
            <textarea
              ref={inputRef}
              rows={2}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmitPrompt();
                }
              }}
              placeholder="Tell the AI agent what to create, update, publish, or configure…"
              className="w-full resize-none bg-transparent text-[13px] text-[#202124] placeholder:text-[#80868B] focus:outline-none leading-relaxed"
            />
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#F1F3F4]">
              <span className="text-[11px] text-[#5F6368] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#1E8E3E]" />
                {mode === 'autonomous'
                  ? 'Auto-applies with instant Undo'
                  : 'Stages changes for your review'}
              </span>
              <div className="flex items-center gap-2">
                {messages.length > 0 && view === 'chat' && (
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => setMessages([])}
                    className="h-7 px-2.5 rounded-lg text-[12px] font-medium text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] cursor-pointer whitespace-nowrap"
                  >
                    New chat
                  </button>
                )}
                <button
                  type="submit"
                  disabled={running || !promptInput.trim()}
                  className="h-8 px-3.5 rounded-full bg-[#1A73E8] text-white text-[12.5px] font-medium hover:bg-[#1765CC] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{running ? 'Running…' : 'Run'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </aside>
    </div>
  );
}
