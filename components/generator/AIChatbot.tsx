'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MarkdownContent } from '@/components/generator/MarkdownContent'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Send,
  Loader2,
  Bot,
  User,
  ShieldCheck,
  Building,
  Calculator,
  Compass,
  Copy,
  Check,
  Settings2,
  Globe,
  Key,
  ExternalLink,
  Eye,
  EyeOff,
  Sparkles,
  ArrowDown,
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  searchResults?: Array<{ title: string; snippet: string; url: string }>
  modelUsed?: string
}

interface AIChatbotProps {
  floorPlanData?: {
    builtUpArea?: number
    carpetArea?: number
    numRooms?: number
    plotLength?: number
    plotBreadth?: number
    plotType?: string
    numFloors?: number
    facing?: string
  }
}

const SUPPORTED_MODELS = [
  { id: 'deepseek/deepseek-chat', label: 'DeepSeek V3 (Recommended)', provider: 'DeepSeek' },
  { id: 'google/gemini-2.0-flash-001', label: 'Gemini 2.0 Flash (Fast)', provider: 'Google' },
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Fast Reasoning)', provider: 'OpenAI' },
  { id: 'openai/gpt-4o', label: 'GPT-4o (Omnimodal Flagship)', provider: 'OpenAI' },
  { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B Instruct', provider: 'Meta' },
]

export function AIChatbot({ floorPlanData }: AIChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello! I am **Architect.ai Copilot**, powered by **OpenRouter AI** with live **DuckDuckGo Web Search**.

| Parameter | Current Model Specification |
| :--- | :--- |
| **Site Dimensions** | ${floorPlanData?.plotLength || 30}m × ${floorPlanData?.plotBreadth || 40}m (${((floorPlanData?.plotLength || 30) * (floorPlanData?.plotBreadth || 40)).toLocaleString()} m²) |
| **Building Program** | ${floorPlanData?.numFloors || 2} Storeys • ${floorPlanData?.plotType || 'Villa'} |
| **Gross Built-Up** | ${floorPlanData?.builtUpArea || 840} m² (Carpet: ${floorPlanData?.carpetArea || 714} m²) |
| **Main Entrance** | ${floorPlanData?.facing || 'Northeast'} (Ishanya Corner) |

Ask me to audit code compliance, optimize circulation, search 2026 material rates, or calculate structural load schedules!`,
      timestamp: new Date(),
    },
  ])

  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  
  // Settings State
  const [openRouterKey, setOpenRouterKey] = useState('')
  const [selectedModel, setSelectedModel] = useState('deepseek/deepseek-chat')
  const [enableWebSearch, setEnableWebSearch] = useState(true)
  const [showKeyText, setShowKeyText] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const savedKey = localStorage.getItem('clarivo-openrouter-key') || localStorage.getItem('architect-ai-openrouter-key')
    if (savedKey) setOpenRouterKey(savedKey)

    const savedModel = localStorage.getItem('clarivo-selected-model') || localStorage.getItem('architect-ai-selected-model')
    if (savedModel) setSelectedModel(savedModel)
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const handleSaveSettings = () => {
    localStorage.setItem('architect-ai-openrouter-key', openRouterKey)
    localStorage.setItem('architect-ai-selected-model', selectedModel)
    localStorage.setItem('clarivo-openrouter-key', openRouterKey)
    localStorage.setItem('clarivo-selected-model', selectedModel)
    setIsSettingsOpen(false)
  }

  const handleSend = async (queryText?: string) => {
    const text = queryText || input
    if (!text.trim()) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    if (!queryText) setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          context: floorPlanData,
          model: selectedModel,
          openRouterApiKey: openRouterKey,
          enableWebSearch,
        }),
      })

      const data = await res.json()

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content || 'No response received.',
        timestamp: new Date(),
        searchResults: data.searchResults || [],
        modelUsed: data.modelUsed,
      }

      setMessages((prev) => [...prev, aiMsg])
    } catch (err: any) {
      console.error('Error in copilot request:', err)
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ **Connection Error:** Failed to communicate with Copilot API. ${err.message}`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const promptChips = [
    { label: 'Audit IS:875 Compliance', icon: ShieldCheck, query: 'Audit this design for NBC and IS:875 building code compliance.' },
    { label: 'Optimize Carpet Area', icon: Building, query: 'How can I optimize the carpet area and circulation efficiency for this layout?' },
    { label: 'Check Vastu Alignment', icon: Compass, query: 'Analyze the Vastu Shastra orientation and directional energy nodes.' },
    { label: 'Search 2026 Material Rates', icon: Calculator, query: 'Search DuckDuckGo for the latest 2026 market prices of M25 concrete and Fe500D steel in India.' },
  ]

  const activeModelObj = SUPPORTED_MODELS.find((m) => m.id === selectedModel) || SUPPORTED_MODELS[0]

  return (
    <div className="flex flex-col h-full bg-[#080d1a] border-l border-border/80 relative">
      {/* Copilot Header */}
      <div className="bg-[#0b1322] p-3 border-b border-border/80 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-white flex items-center gap-1.5 leading-none">
              Architect.ai Copilot
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            </h3>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-0.5">
              <span className="font-mono text-primary truncate max-w-[120px]">
                {activeModelObj.label.split(' ')[0]}
              </span>
              {enableWebSearch && (
                <span className="text-accent flex items-center gap-0.5">
                  <Globe className="w-2.5 h-2.5" /> Web Search
                </span>
              )}
            </div>
          </div>
        </div>

        {/* API Settings Modal */}
        <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2 gap-1 text-[11px] border-border/80 text-muted-foreground hover:text-white"
            >
              <Settings2 className="w-3.5 h-3.5 text-primary" />
              <span>Config</span>
            </Button>
          </DialogTrigger>

          <DialogContent className="bg-[#0b1322] border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
                <Key className="w-4 h-4 text-primary" /> AI Engine & OpenRouter Setup
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Configure your OpenRouter API key and DuckDuckGo live search integration.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex justify-between">
                  <span>OpenRouter API Key</span>
                  <a
                    href="https://openrouter.ai/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-primary hover:underline flex items-center gap-1"
                  >
                    Get Key <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </label>
                <div className="relative">
                  <Input
                    type={showKeyText ? 'text' : 'password'}
                    placeholder="sk-or-v1-..."
                    value={openRouterKey}
                    onChange={(e) => setOpenRouterKey(e.target.value)}
                    className="bg-card/70 border-border/80 text-xs pr-9 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyText(!showKeyText)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">AI Intelligence Model</label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="bg-card/70 border-border/80 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border text-xs">
                    {SUPPORTED_MODELS.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-card/40 border border-border/60">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-accent" /> DuckDuckGo Web Search
                  </span>
                  <p className="text-[10px] text-muted-foreground">
                    Augments AI prompts with real-time building bye-laws and live market rates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnableWebSearch(!enableWebSearch)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${
                    enableWebSearch ? 'bg-accent' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      enableWebSearch ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
              <Button size="sm" variant="ghost" onClick={() => setIsSettingsOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleSaveSettings} className="text-xs bg-primary text-primary-foreground">
                Save Settings
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Messages Scroll Feed with native smooth scrolling and visible custom scrollbar */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-3 space-y-3 scroll-smooth min-h-0"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#1e2e4a #080d1a',
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
                <Bot className="w-3 h-3" />
              </div>
            )}

            <div
              className={`group relative max-w-[90%] rounded-xl p-3 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground font-medium rounded-br-none'
                  : 'bg-card/70 border border-border/70 text-foreground rounded-bl-none shadow-md'
              }`}
            >
              {/* Search Sources Accordion Badge */}
              {msg.searchResults && msg.searchResults.length > 0 && (
                <div className="mb-2 p-2 rounded bg-background/70 border border-border/60 text-[10px] space-y-1">
                  <span className="font-semibold text-accent flex items-center gap-1 font-mono">
                    <Globe className="w-3 h-3" /> DuckDuckGo Web Sources:
                  </span>
                  <div className="space-y-0.5 pl-2 border-l border-accent/40">
                    {msg.searchResults.map((s, idx) => (
                      <div key={idx} className="truncate">
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:underline truncate block"
                        >
                          [{idx + 1}] {s.title}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rich Markdown & Table Content */}
              <MarkdownContent content={msg.content} />

              <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-border/20 text-[10px] opacity-70">
                <span>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>

                {msg.role === 'assistant' && (
                  <button
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="hover:opacity-100 flex items-center gap-1 text-primary"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>
            </div>

            {msg.role === 'user' && (
              <div className="w-6 h-6 rounded-md bg-muted border border-border flex items-center justify-center text-muted-foreground flex-shrink-0 mt-0.5">
                <User className="w-3 h-3" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-6 h-6 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center text-primary flex-shrink-0">
              <Bot className="w-3 h-3" />
            </div>
            <div className="p-2.5 rounded-xl bg-card/70 border border-border/80 text-xs text-muted-foreground flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              <span>
                {enableWebSearch
                  ? 'Searching web & synthesizing OpenRouter solution...'
                  : 'Generating architectural solution...'}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="p-2.5 bg-[#070b16] border-t border-border/60 flex-shrink-0 space-y-2">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
          {promptChips.map((chip, idx) => {
            const Icon = chip.icon
            return (
              <button
                key={idx}
                onClick={() => handleSend(chip.query)}
                className="whitespace-nowrap flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-card/60 hover:bg-primary/15 text-foreground/80 hover:text-primary border border-border/60 hover:border-primary/40 transition-colors flex-shrink-0"
              >
                <Icon className="w-2.5 h-2.5 text-primary" />
                <span>{chip.label}</span>
              </button>
            )
          })}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex gap-1.5"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about setbacks, IS:875, material rates..."
            disabled={isLoading}
            className="bg-card/70 border-border/80 text-xs h-9 focus-visible:ring-primary"
          />
          <Button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 px-3"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </Button>
        </form>
      </div>
    </div>
  )
}
