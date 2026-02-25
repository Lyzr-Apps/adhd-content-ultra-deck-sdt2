'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { uploadAndTrainDocument, getDocuments, deleteDocuments } from '@/lib/ragKnowledgeBase'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'
import { FiCalendar, FiBarChart2, FiTwitter, FiHash, FiEye, FiClock, FiTrendingUp, FiFileText, FiTarget, FiSend, FiChevronRight, FiRefreshCw, FiCheckCircle, FiAlertCircle, FiEdit3, FiPlus, FiStar, FiArrowUp, FiX, FiCheck, FiLoader, FiExternalLink, FiMessageCircle, FiHeart, FiRepeat, FiPieChart, FiActivity, FiZap, FiHome, FiDatabase, FiChevronLeft, FiChevronDown } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

// ============ CONSTANTS ============
const CONTENT_PLANNING_MANAGER_ID = '699ea5a7e103ca3c647f3248'
const CONTENT_PUBLISHER_ID = '699ea5d29978e27918d727a4'
const ENGAGEMENT_OPTIMIZER_ID = '699ea5c2b5af74cec722c9ab'
const RAG_ID = '699ea572e9e49857cb7b75e8'

// ============ THEME ============
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '240 20% 97%',
  '--foreground': '240 10% 10%',
  '--card': '0 0% 100%',
  '--card-foreground': '240 10% 10%',
  '--primary': '245 58% 51%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '240 15% 93%',
  '--secondary-foreground': '240 10% 20%',
  '--muted': '240 12% 92%',
  '--muted-foreground': '240 5% 46%',
  '--accent': '168 71% 39%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--border': '240 12% 90%',
  '--input': '240 12% 90%',
  '--ring': '245 58% 51%',
}

// ============ INTERFACES ============
interface CalendarPost {
  day: string
  post_title: string
  caption: string
  hashtags: string[]
  visual_suggestion: string
  engagement_hook: string
  cta: string
  best_posting_time: string
  theme: string
  status: string
}

interface Theme {
  theme_name: string
  description: string
  key_points: string[]
}

interface EngagementMetric {
  id: string
  title: string
  likes: number
  shares: number
  comments: number
  impressions: number
}

interface PublishResult {
  status: string
  tweetUrl: string
  caption: string
  hashtags: string[]
  timestamp: string
  notes: string
}

interface Recommendation {
  category: string
  recommendation: string
  expected_impact: string
  priority: string
}

interface HashtagPerformance {
  hashtag: string
  engagement_score: string
  recommendation: string
}

interface AnalysisResult {
  performance_summary: string
  top_performing_themes: string[]
  recommendations: Recommendation[]
  optimal_posting_times: string[]
  hashtag_performance: HashtagPerformance[]
  content_mix_suggestion: string
}

// ============ SAMPLE DATA ============
const SAMPLE_CALENDAR: CalendarPost[] = [
  { day: 'Monday', post_title: 'Morning Routine Wins', caption: 'Starting the week right! Your ADHD morning routine does not have to be perfect -- it just has to be YOURS. Here are 3 micro-habits that actually stick when your brain craves novelty.\n\n1. Set a fun alarm tone you WANT to hear\n2. Keep your meds next to a glass of water\n3. Use a 5-minute timer for getting dressed\n\nSmall wins = big momentum.', hashtags: ['#ADHDlife', '#MorningRoutine', '#ADHDtips', '#NeurodivergentWins', '#ExecutiveFunction'], visual_suggestion: 'Bright, cheerful flat-lay of a nightstand with alarm clock, water glass, and vitamins. Use warm morning light tones.', engagement_hook: 'What is the ONE morning habit that changed your ADHD life?', cta: 'Save this for tomorrow morning and tag someone who needs this reminder!', best_posting_time: '8:00 AM EST', theme: 'Daily Routines', status: 'draft' },
  { day: 'Tuesday', post_title: 'The Hyperfocus Myth', caption: 'Let us talk about hyperfocus -- it is NOT a superpower you can just switch on.\n\nHyperfocus is your brain locking onto something because it found dopamine gold. The challenge? Redirecting it to the things that MATTER.\n\nTry the "Bookmark Method":\n- When hyperfocus hits on the wrong thing, write down where you are\n- Set a 25-min timer\n- Promise your brain you will come back\n\nThis respects your brain instead of fighting it.', hashtags: ['#ADHD', '#Hyperfocus', '#ADHDcoach', '#BrainHacks', '#Neurodivergent'], visual_suggestion: 'Split image: left side shows someone absorbed in phone, right side shows them working productively.', engagement_hook: 'Have you ever lost 3 hours to something you did not even want to do?', cta: 'Double tap if you have been hyperfocus-hijacked this week!', best_posting_time: '12:00 PM EST', theme: 'Understanding ADHD', status: 'draft' },
  { day: 'Wednesday', post_title: 'Task Initiation Toolkit', caption: 'The hardest part of any task with ADHD? STARTING.\n\nYour brain is not broken -- it just needs a launchpad.\n\nTry these task initiation hacks:\n- Body doubling (work alongside someone, even virtually)\n- The 2-minute rule: commit to JUST 2 minutes\n- Pair boring tasks with music or a podcast\n- Change your environment\n- Use a countdown: 5-4-3-2-1-GO\n\nWhich one are you trying today?', hashtags: ['#TaskInitiation', '#ADHDhacks', '#ProductivityTips', '#ADHDcoaching', '#ExecutiveFunction'], visual_suggestion: 'Colorful numbered list graphic with each hack as an icon. Clean infographic style.', engagement_hook: 'Raise your hand if you have ever spent 2 hours THINKING about doing a 10-minute task.', cta: 'Share your go-to task starter in the comments!', best_posting_time: '11:00 AM EST', theme: 'Productivity Strategies', status: 'draft' },
  { day: 'Thursday', post_title: 'Emotional Regulation Check-In', caption: 'ADHD is not just about focus -- it is deeply emotional.\n\nRejection Sensitive Dysphoria, emotional flooding, and intensity are REAL parts of the ADHD experience.\n\nToday is your reminder:\n- Your feelings are valid\n- Intensity is not immaturity\n- It is okay to need a cool-down moment\n- Naming your emotion reduces its power\n\nYou are not "too much." You feel things deeply, and that is also your strength.', hashtags: ['#RSD', '#ADHDemotions', '#EmotionalRegulation', '#MentalHealth', '#ADHDawareness'], visual_suggestion: 'Calming gradient background with soft typography. Heart and brain illustration. Muted purples and teals.', engagement_hook: 'Nobody talks about the emotional side of ADHD enough. Let us change that.', cta: 'Send this to someone who needs to hear they are not too much today.', best_posting_time: '3:00 PM EST', theme: 'Emotional Wellness', status: 'draft' },
  { day: 'Friday', post_title: 'Weekend Planning Framework', caption: 'Weekends without structure can spiral into the ADHD doom scroll zone.\n\nHere is a simple Weekend Framework:\n\nSaturday:\n- 1 Responsibility (groceries, cleaning, etc.)\n- 1 Fun Thing (hobby, outing, creative time)\n- 1 Rest Block (guilt-free downtime)\n\nSunday:\n- Gentle prep for the week\n- Review wins from this week\n- Set 3 intentions for Monday\n\nBalance > perfection.', hashtags: ['#WeekendPlanning', '#ADHDplanning', '#LifeCoach', '#WorkLifeBalance', '#ADHDstrategies'], visual_suggestion: 'Weekend planner template graphic. Two columns for Sat/Sun. Pastel colors with checkbox icons.', engagement_hook: 'Unstructured weekends with ADHD: relaxing or anxiety-inducing?', cta: 'Screenshot this framework and use it this weekend!', best_posting_time: '10:00 AM EST', theme: 'Planning & Organization', status: 'draft' },
  { day: 'Saturday', post_title: 'Community Spotlight: Your Wins', caption: 'ADHD WIN OF THE WEEK!\n\nEvery win counts, no matter how small:\n- Remembered to eat lunch? WIN\n- Submitted that thing before the deadline? WIN\n- Took your meds consistently this week? WIN\n- Got out of bed when you did not want to? WIN\n\nWe celebrate ALL wins here. No win is too small.\n\nDrop your win below!', hashtags: ['#ADHDwins', '#CelebrateProgress', '#ADHDcommunity', '#SmallWins', '#NeurodivergentJoy'], visual_suggestion: 'Celebration themed graphic with confetti and trophy icon. Bright, energetic colors -- yellow, orange, purple.', engagement_hook: 'Your brain told you that thing you did was not a big deal. It lied. Tell me your win.', cta: 'Comment your win and hype up someone else!', best_posting_time: '9:00 AM EST', theme: 'Community & Support', status: 'draft' },
  { day: 'Sunday', post_title: 'Mindful Reset Meditation', caption: 'Sunday Reset for the ADHD Mind.\n\nBefore the new week begins, take 5 minutes:\n\n1. Close your eyes and take 3 deep breaths\n2. Name 3 things you are grateful for this week\n3. Forgive yourself for anything that did not go as planned\n4. Set one simple intention for tomorrow\n5. Remind yourself: progress, not perfection\n\nYour brain works differently, and that is okay.', hashtags: ['#MindfulMonday', '#ADHDmindfulness', '#SundayReset', '#SelfCompassion', '#ADHDjourney'], visual_suggestion: 'Serene nature image or soft gradient with meditation illustration. Calming blues and greens.', engagement_hook: 'The Sunday scaries hit different with ADHD. Let us reset together.', cta: 'Bookmark this and come back to it every Sunday evening.', best_posting_time: '7:00 PM EST', theme: 'Mindfulness & Wellness', status: 'draft' },
]

const SAMPLE_THEMES: Theme[] = [
  { theme_name: 'Daily Routines', description: 'Practical morning and evening routines designed for the ADHD brain', key_points: ['Micro-habits over mega-routines', 'Novelty keeps engagement', 'Consistency through simplicity'] },
  { theme_name: 'Understanding ADHD', description: 'Education around ADHD symptoms, myths, and neuroscience', key_points: ['Hyperfocus explained', 'Executive function basics', 'Myth-busting content'] },
  { theme_name: 'Productivity Strategies', description: 'Actionable hacks for task management and focus', key_points: ['Task initiation techniques', 'Body doubling', 'Timer methods'] },
  { theme_name: 'Emotional Wellness', description: 'Addressing the emotional side of ADHD including RSD', key_points: ['Rejection Sensitivity', 'Emotional flooding', 'Self-compassion practices'] },
  { theme_name: 'Planning & Organization', description: 'Frameworks for planning that work with ADHD, not against it', key_points: ['Weekend frameworks', 'Weekly planning', 'Flexible structures'] },
]

const SAMPLE_STRATEGY = 'This week focuses on a balanced content mix that addresses both practical strategies and emotional support for the ADHD community. Each post builds on the previous day, creating a narrative arc from Monday motivation through Sunday reflection. The content pillars ensure variety while maintaining brand consistency.'

const SAMPLE_PILLARS = ['Practical Life Hacks', 'Emotional Support & Validation', 'Community Engagement', 'ADHD Education', 'Mindfulness & Self-Care']

const SAMPLE_METRICS: EngagementMetric[] = [
  { id: '1', title: 'Morning Routine Wins', likes: 245, shares: 67, comments: 42, impressions: 3200 },
  { id: '2', title: 'The Hyperfocus Myth', likes: 389, shares: 112, comments: 78, impressions: 5100 },
  { id: '3', title: 'Task Initiation Toolkit', likes: 178, shares: 45, comments: 31, impressions: 2800 },
  { id: '4', title: 'Emotional Regulation Check-In', likes: 412, shares: 134, comments: 96, impressions: 6200 },
]

const SAMPLE_ANALYSIS: AnalysisResult = {
  performance_summary: 'Content performance this week shows strong engagement with emotional and educational themes. Emotional Regulation content outperformed all other themes with a 35% higher engagement rate. Posts published between 12-3 PM EST consistently receive 22% more impressions. The community responds particularly well to vulnerability-based hooks and actionable tip formats.',
  top_performing_themes: ['Emotional Wellness', 'Understanding ADHD', 'Community & Support'],
  recommendations: [
    { category: 'Content Strategy', recommendation: 'Increase emotional wellness content from 1 to 2 posts per week', expected_impact: '25-30% increase in overall engagement', priority: 'High' },
    { category: 'Posting Schedule', recommendation: 'Shift Monday posts from 8 AM to 9 AM for better reach', expected_impact: '15% increase in morning impressions', priority: 'Medium' },
    { category: 'Hashtag Optimization', recommendation: 'Replace #LifeCoach with #ADHDcoach for better niche targeting', expected_impact: '20% improvement in discoverability', priority: 'High' },
    { category: 'Engagement Tactics', recommendation: 'Add polls and question stickers to Stories versions of posts', expected_impact: '40% increase in story engagement', priority: 'Low' },
  ],
  optimal_posting_times: ['9:00 AM EST - Weekdays', '12:00 PM EST - Peak engagement window', '3:00 PM EST - Afternoon surge', '7:00 PM EST - Evening wind-down (Sundays)'],
  hashtag_performance: [
    { hashtag: '#ADHDlife', engagement_score: '9.2/10', recommendation: 'Keep - Top performer across all posts' },
    { hashtag: '#ADHDemotions', engagement_score: '8.7/10', recommendation: 'Keep - Strong niche engagement' },
    { hashtag: '#ExecutiveFunction', engagement_score: '7.5/10', recommendation: 'Keep - Educational audience magnet' },
    { hashtag: '#NeurodivergentWins', engagement_score: '8.1/10', recommendation: 'Keep - Community builder' },
    { hashtag: '#LifeCoach', engagement_score: '4.2/10', recommendation: 'Replace with #ADHDcoach for niche focus' },
  ],
  content_mix_suggestion: 'Optimal mix: 30% Emotional Support, 25% Practical Tips, 20% Education, 15% Community Engagement, 10% Mindfulness. Current mix over-indexes on practical tips. Shift toward more emotional and community content for higher engagement.'
}

// ============ HELPERS ============
function safeParseResult(result: any): any {
  if (!result) return null
  if (typeof result === 'object' && !Array.isArray(result)) return result
  if (typeof result === 'string') {
    try {
      return JSON.parse(result)
    } catch {
      const match = result.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
      if (match) {
        try { return JSON.parse(match[1]) } catch { return null }
      }
      return null
    }
  }
  return null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-100 text-red-700 border-red-200'
  if (p === 'medium') return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  if (p === 'low') return 'bg-green-100 text-green-700 border-green-200'
  return 'bg-gray-100 text-gray-700 border-gray-200'
}

function getStatusColor(status: string): string {
  const s = (status ?? '').toLowerCase()
  if (s === 'published') return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  if (s === 'approved') return 'bg-blue-100 text-blue-700 border-blue-200'
  return 'bg-gray-100 text-gray-600 border-gray-200'
}

function getDayColor(day: string): string {
  const d = (day ?? '').toLowerCase()
  const colors: Record<string, string> = {
    monday: 'from-violet-500 to-purple-600',
    tuesday: 'from-blue-500 to-indigo-600',
    wednesday: 'from-teal-500 to-emerald-600',
    thursday: 'from-amber-500 to-orange-600',
    friday: 'from-pink-500 to-rose-600',
    saturday: 'from-cyan-500 to-blue-600',
    sunday: 'from-purple-500 to-violet-600',
  }
  return colors[d] || 'from-gray-500 to-gray-600'
}

// ============ ERROR BOUNDARY ============
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============ NAV / AGENT CONFIG ============
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'knowledge', label: 'Knowledge Base', icon: FiDatabase },
  { id: 'calendar', label: 'Content Calendar', icon: FiCalendar },
  { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
] as const

const AGENTS = [
  { id: CONTENT_PLANNING_MANAGER_ID, name: 'Content Planner', purpose: 'Generates weekly content calendar with themes, captions, and strategies' },
  { id: CONTENT_PUBLISHER_ID, name: 'Content Publisher', purpose: 'Publishes approved content to Twitter with optimized formatting' },
  { id: ENGAGEMENT_OPTIMIZER_ID, name: 'Engagement Optimizer', purpose: 'Analyzes metrics and provides content optimization recommendations' },
]

// ============ SIDEBAR ============
function Sidebar({ activeTab, setActiveTab, collapsed, setCollapsed, activeAgentId }: {
  activeTab: string
  setActiveTab: (tab: string) => void
  collapsed: boolean
  setCollapsed: (c: boolean) => void
  activeAgentId: string | null
}) {
  return (
    <div className={cn("h-screen flex flex-col border-r border-border bg-card transition-all duration-300 shrink-0", collapsed ? 'w-16' : 'w-60')}>
      <div className="p-4 flex items-center gap-3 border-b border-border min-h-[57px]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
          <FiZap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && <span className="font-bold text-lg text-foreground tracking-tight">ContentPilot</span>}
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <TooltipProvider key={item.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button onClick={() => setActiveTab(item.id)} className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium", isActive ? 'bg-primary/10 text-primary shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                    <Icon className={cn("w-5 h-5 shrink-0", isActive ? 'text-primary' : '')} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                </TooltipTrigger>
                {collapsed && <TooltipContent side="right"><p>{item.label}</p></TooltipContent>}
              </Tooltip>
            </TooltipProvider>
          )
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-border">
          <div className="text-xs font-medium text-muted-foreground mb-2 px-1">AI Agents</div>
          <div className="space-y-1.5">
            {AGENTS.map(agent => (
              <div key={agent.id} className="flex items-center gap-2 px-1">
                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-colors", activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300')} />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-xs text-muted-foreground truncate cursor-default">{agent.name}</span>
                    </TooltipTrigger>
                    <TooltipContent side="right"><p className="text-xs max-w-[200px]">{agent.purpose}</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-2 border-t border-border">
        <button onClick={() => setCollapsed(!collapsed)} className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

// ============ DASHBOARD TAB ============
function DashboardTab({ calendarPosts, themes, strategySummary, contentPillars, isGenerating, generationStatus, additionalContext, setAdditionalContext, onGenerate }: {
  calendarPosts: CalendarPost[]
  themes: Theme[]
  strategySummary: string
  contentPillars: string[]
  isGenerating: boolean
  generationStatus: string
  additionalContext: string
  setAdditionalContext: (v: string) => void
  onGenerate: () => void
}) {
  const totalPosts = calendarPosts.length
  const published = calendarPosts.filter(p => (p.status ?? '').toLowerCase() === 'published').length
  const approved = calendarPosts.filter(p => (p.status ?? '').toLowerCase() === 'approved').length
  const drafts = calendarPosts.filter(p => (p.status ?? '').toLowerCase() === 'draft').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">ADHD Life Coach Content Engine -- plan, create, and optimize your social media presence</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Posts', value: totalPosts, icon: FiFileText, color: 'bg-violet-100 text-violet-600' },
          { label: 'Published', value: published, icon: FiCheckCircle, color: 'bg-emerald-100 text-emerald-600' },
          { label: 'Approved', value: approved, icon: FiCheck, color: 'bg-blue-100 text-blue-600' },
          { label: 'Drafts', value: drafts, icon: FiEdit3, color: 'bg-amber-100 text-amber-600' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  </div>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FiZap className="w-5 h-5 text-violet-500" /> Generate Content Plan
          </CardTitle>
          <CardDescription>Create a full weekly content calendar powered by AI. Optionally upload coaching notes to the Knowledge Base first for personalized content.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="context" className="text-sm font-medium">Additional Context (optional)</Label>
            <Textarea id="context" placeholder="E.g., Focus on back-to-school ADHD tips, recent client success stories, specific themes you want to cover this week..." value={additionalContext} onChange={(e) => setAdditionalContext(e.target.value)} rows={3} className="mt-1.5" />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button onClick={onGenerate} disabled={isGenerating} className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white">
              {isGenerating ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><FiZap className="w-4 h-4 mr-2" /> Generate Content Plan</>}
            </Button>
            {generationStatus && (
              <div className="flex items-center gap-2 text-sm">
                {generationStatus.includes('successfully') ? <FiCheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> : generationStatus.includes('Failed') || generationStatus.includes('error') ? <FiAlertCircle className="w-4 h-4 text-red-500 shrink-0" /> : <FiLoader className="w-4 h-4 text-violet-500 animate-spin shrink-0" />}
                <span className={cn("text-muted-foreground", generationStatus.includes('successfully') && 'text-emerald-600', (generationStatus.includes('Failed') || generationStatus.includes('error')) && 'text-red-600')}>{generationStatus}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {strategySummary && (
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2"><FiTarget className="w-5 h-5 text-indigo-500" /> Strategy Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(strategySummary)}</div>
            {Array.isArray(contentPillars) && contentPillars.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-medium text-muted-foreground mb-2">Content Pillars</p>
                <div className="flex flex-wrap gap-2">
                  {contentPillars.map((pillar, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{pillar}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {Array.isArray(themes) && themes.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2"><FiHash className="w-5 h-5 text-teal-500" /> Identified Themes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {themes.map((theme, i) => (
              <Card key={i} className="border-border hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">{theme?.theme_name ?? 'Theme'}</CardTitle>
                  <CardDescription className="text-xs">{theme?.description ?? ''}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.isArray(theme?.key_points) && theme.key_points.map((kp, j) => (
                      <Badge key={j} variant="outline" className="text-xs">{kp}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {calendarPosts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2"><FiCalendar className="w-5 h-5 text-violet-500" /> Recent Content Preview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {calendarPosts.slice(0, 3).map((post, i) => (
              <Card key={i} className="border-border hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge className={cn("text-xs text-white border-0 bg-gradient-to-r", getDayColor(post?.day ?? ''))}>{post?.day ?? ''}</Badge>
                    <Badge variant="outline" className={cn("text-xs", getStatusColor(post?.status ?? ''))}>{post?.status ?? 'draft'}</Badge>
                  </div>
                  <CardTitle className="text-sm mt-2">{post?.post_title ?? ''}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground line-clamp-3">{post?.caption ?? ''}</p>
                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                    <FiClock className="w-3 h-3" />
                    <span>{post?.best_posting_time ?? ''}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {calendarPosts.length === 0 && !isGenerating && (
        <Card className="border-dashed border-2 border-border">
          <CardContent className="p-12 text-center">
            <FiCalendar className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Content Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">Generate your first content plan to see your weekly calendar, themes, and post previews here. Upload coaching notes to the Knowledge Base first for personalized content.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============ KNOWLEDGE BASE TAB ============
function KnowledgeBaseTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Knowledge Base</h1>
        <p className="text-muted-foreground text-sm mt-1">Upload ADHD coaching materials, session notes, and content references to personalize generated content</p>
      </div>

      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2"><FiDatabase className="w-5 h-5 text-indigo-500" /> Document Management</CardTitle>
          <CardDescription>Upload documents to train the content engine on your coaching style, terminology, and expertise. Supported formats: PDF, TXT, DOCX, CSV.</CardDescription>
        </CardHeader>
        <CardContent>
          <KnowledgeBaseUpload ragId={RAG_ID} />
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><FiStar className="w-4 h-4 text-amber-500" /> Tips for Better Content</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><FiChevronRight className="w-4 h-4 mt-0.5 text-violet-400 shrink-0" /> Upload your coaching session notes to generate content based on real client breakthroughs</li>
            <li className="flex items-start gap-2"><FiChevronRight className="w-4 h-4 mt-0.5 text-violet-400 shrink-0" /> Include your brand voice guide for consistent tone across all posts</li>
            <li className="flex items-start gap-2"><FiChevronRight className="w-4 h-4 mt-0.5 text-violet-400 shrink-0" /> Add research papers or articles on ADHD to ground content in evidence</li>
            <li className="flex items-start gap-2"><FiChevronRight className="w-4 h-4 mt-0.5 text-violet-400 shrink-0" /> Upload competitor analysis or inspiration posts for style reference</li>
            <li className="flex items-start gap-2"><FiChevronRight className="w-4 h-4 mt-0.5 text-violet-400 shrink-0" /> Include FAQ documents to address common audience questions in content</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ CONTENT CALENDAR TAB ============
function ContentCalendarTab({ calendarPosts, setCalendarPosts, publishResult, setPublishResult, publishingPostIndex, setPublishingPostIndex, setActiveAgentId }: {
  calendarPosts: CalendarPost[]
  setCalendarPosts: React.Dispatch<React.SetStateAction<CalendarPost[]>>
  publishResult: PublishResult | null
  setPublishResult: React.Dispatch<React.SetStateAction<PublishResult | null>>
  publishingPostIndex: number
  setPublishingPostIndex: React.Dispatch<React.SetStateAction<number>>
  setActiveAgentId: React.Dispatch<React.SetStateAction<string | null>>
}) {
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null)
  const [editedCaption, setEditedCaption] = useState('')
  const [detailOpen, setDetailOpen] = useState(false)
  const [publishMsg, setPublishMsg] = useState('')

  const openDetail = (post: CalendarPost) => {
    setSelectedPost(post)
    setEditedCaption(post?.caption ?? '')
    setPublishResult(null)
    setPublishMsg('')
    setDetailOpen(true)
  }

  const approvePost = () => {
    if (!selectedPost) return
    const updated = calendarPosts.map(p =>
      p.day === selectedPost.day && p.post_title === selectedPost.post_title ? { ...p, status: 'approved' } : p
    )
    setCalendarPosts(updated)
    setSelectedPost(prev => prev ? { ...prev, status: 'approved' } : null)
  }

  const saveCaption = () => {
    if (!selectedPost) return
    const updated = calendarPosts.map(p =>
      p.day === selectedPost.day && p.post_title === selectedPost.post_title ? { ...p, caption: editedCaption } : p
    )
    setCalendarPosts(updated)
    setSelectedPost(prev => prev ? { ...prev, caption: editedCaption } : null)
  }

  const publishToTwitter = async () => {
    if (!selectedPost) return
    const idx = calendarPosts.findIndex(p => p.day === selectedPost.day && p.post_title === selectedPost.post_title)
    setPublishingPostIndex(idx)
    setPublishMsg('Publishing to Twitter...')
    setActiveAgentId(CONTENT_PUBLISHER_ID)

    const tags = Array.isArray(selectedPost.hashtags) ? selectedPost.hashtags.join(' ') : ''
    const message = `Publish the following post to Twitter:\n\nCaption: ${editedCaption || selectedPost.caption}\n\nHashtags: ${tags}`

    try {
      const result = await callAIAgent(message, CONTENT_PUBLISHER_ID)
      if (result.success) {
        const data = safeParseResult(result?.response?.result)
        if (data) {
          const pr: PublishResult = {
            status: data?.publish_status ?? 'unknown',
            tweetUrl: data?.tweet_url ?? '',
            caption: data?.published_caption ?? '',
            hashtags: Array.isArray(data?.published_hashtags) ? data.published_hashtags : [],
            timestamp: data?.timestamp ?? '',
            notes: data?.notes ?? ''
          }
          setPublishResult(pr)
          setPublishMsg('')
          const updated = calendarPosts.map(p =>
            p.day === selectedPost.day && p.post_title === selectedPost.post_title ? { ...p, status: 'published' } : p
          )
          setCalendarPosts(updated)
          setSelectedPost(prev => prev ? { ...prev, status: 'published' } : null)
        } else {
          setPublishMsg('Published but response format was unexpected.')
        }
      } else {
        setPublishMsg('Failed to publish. Please try again.')
      }
    } catch {
      setPublishMsg('An error occurred while publishing.')
    }
    setPublishingPostIndex(-1)
    setActiveAgentId(null)
  }

  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const sorted = [...calendarPosts].sort((a, b) => {
    const ai = dayOrder.indexOf(a?.day ?? '')
    const bi = dayOrder.indexOf(b?.day ?? '')
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content Calendar</h1>
          <p className="text-muted-foreground text-sm mt-1">Review, approve, and publish your weekly ADHD coaching content</p>
        </div>
        <Badge variant="outline" className="text-sm">{calendarPosts.length} posts</Badge>
      </div>

      {calendarPosts.length === 0 ? (
        <Card className="border-dashed border-2 border-border">
          <CardContent className="p-12 text-center">
            <FiCalendar className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Content Calendar</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">Generate a content plan from the Dashboard to populate your weekly calendar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sorted.map((post, i) => (
            <Card key={i} className="border-border hover:shadow-lg transition-all duration-200 cursor-pointer group" onClick={() => openDetail(post)}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between mb-1">
                  <Badge className={cn("text-xs text-white border-0 bg-gradient-to-r", getDayColor(post?.day ?? ''))}>{post?.day ?? 'Day'}</Badge>
                  <Badge variant="outline" className={cn("text-xs", getStatusColor(post?.status ?? ''))}>{post?.status ?? 'draft'}</Badge>
                </div>
                <CardTitle className="text-sm leading-snug group-hover:text-primary transition-colors">{post?.post_title ?? 'Untitled'}</CardTitle>
              </CardHeader>
              <CardContent className="pb-3 space-y-3">
                <p className="text-xs text-muted-foreground line-clamp-3">{post?.caption ?? ''}</p>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(post?.hashtags) && post.hashtags.slice(0, 3).map((tag, j) => (
                    <Badge key={j} variant="outline" className="text-[10px] py-0 px-1.5 text-muted-foreground">{tag}</Badge>
                  ))}
                  {(post?.hashtags?.length ?? 0) > 3 && <Badge variant="outline" className="text-[10px] py-0 px-1.5 text-muted-foreground">+{(post?.hashtags?.length ?? 0) - 3}</Badge>}
                </div>
                <Separator />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{post?.best_posting_time ?? ''}</span>
                  <Badge variant="secondary" className="text-[10px] py-0">{post?.theme ?? ''}</Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <FiEye className="w-3 h-3 shrink-0" />
                  <span className="truncate">{post?.visual_suggestion ? (post.visual_suggestion.length > 50 ? post.visual_suggestion.slice(0, 50) + '...' : post.visual_suggestion) : 'No visual suggestion'}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedPost && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className={cn("text-xs text-white border-0 bg-gradient-to-r", getDayColor(selectedPost?.day ?? ''))}>{selectedPost?.day ?? ''}</Badge>
                  <Badge variant="outline" className={cn("text-xs", getStatusColor(selectedPost?.status ?? ''))}>{selectedPost?.status ?? 'draft'}</Badge>
                </div>
                <DialogTitle>{selectedPost?.post_title ?? 'Post Details'}</DialogTitle>
                <DialogDescription>
                  <span className="flex items-center gap-4 text-xs mt-1">
                    <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{selectedPost?.best_posting_time ?? ''}</span>
                    <span className="flex items-center gap-1"><FiHash className="w-3 h-3" />{selectedPost?.theme ?? ''}</span>
                  </span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-2">
                <div>
                  <Label className="text-sm font-semibold">Caption</Label>
                  <Textarea value={editedCaption} onChange={(e) => setEditedCaption(e.target.value)} rows={7} className="mt-1.5 text-sm" />
                  {editedCaption !== (selectedPost?.caption ?? '') && (
                    <Button variant="outline" size="sm" className="mt-2" onClick={saveCaption}>
                      <FiCheck className="w-3 h-3 mr-1" /> Save Changes
                    </Button>
                  )}
                </div>

                <div>
                  <Label className="text-sm font-semibold">Hashtags</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {Array.isArray(selectedPost?.hashtags) && selectedPost.hashtags.map((tag, j) => (
                      <Badge key={j} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-semibold">Visual Suggestion</Label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedPost?.visual_suggestion ?? 'N/A'}</p>
                </div>

                <div>
                  <Label className="text-sm font-semibold">Engagement Hook</Label>
                  <p className="text-sm text-foreground mt-1 italic bg-muted/50 p-3 rounded-lg">&ldquo;{selectedPost?.engagement_hook ?? 'N/A'}&rdquo;</p>
                </div>

                <div>
                  <Label className="text-sm font-semibold">Call to Action</Label>
                  <p className="text-sm text-foreground mt-1">{selectedPost?.cta ?? 'N/A'}</p>
                </div>

                {publishResult && (
                  <Card className={cn("border", (publishResult.status ?? '').toLowerCase().includes('success') ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50')}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        {(publishResult.status ?? '').toLowerCase().includes('success') ? <FiCheckCircle className="w-4 h-4 text-emerald-600" /> : <FiAlertCircle className="w-4 h-4 text-amber-600" />}
                        <span className="text-sm font-medium">Publish Status: {publishResult.status}</span>
                      </div>
                      {publishResult.tweetUrl && (
                        <a href={publishResult.tweetUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
                          <FiExternalLink className="w-3 h-3" /> View Tweet
                        </a>
                      )}
                      {publishResult.caption && <p className="text-xs text-muted-foreground">Published: {publishResult.caption}</p>}
                      {Array.isArray(publishResult.hashtags) && publishResult.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {publishResult.hashtags.map((h, idx) => <Badge key={idx} variant="outline" className="text-xs">{h}</Badge>)}
                        </div>
                      )}
                      {publishResult.timestamp && <p className="text-xs text-muted-foreground">Timestamp: {publishResult.timestamp}</p>}
                      {publishResult.notes && <p className="text-xs text-muted-foreground">Notes: {publishResult.notes}</p>}
                    </CardContent>
                  </Card>
                )}

                {publishMsg && (
                  <div className="flex items-center gap-2 text-sm">
                    {publishMsg.includes('Publishing') ? <FiLoader className="w-4 h-4 animate-spin text-violet-500" /> : <FiAlertCircle className="w-4 h-4 text-amber-500" />}
                    <span className="text-muted-foreground">{publishMsg}</span>
                  </div>
                )}
              </div>

              <DialogFooter className="mt-4 gap-2">
                {(selectedPost?.status ?? '').toLowerCase() !== 'approved' && (selectedPost?.status ?? '').toLowerCase() !== 'published' && (
                  <Button variant="outline" onClick={approvePost}>
                    <FiCheck className="w-4 h-4 mr-1" /> Approve
                  </Button>
                )}
                <Button onClick={publishToTwitter} disabled={publishingPostIndex >= 0} className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white">
                  {publishingPostIndex >= 0 ? <><FiLoader className="w-4 h-4 mr-1 animate-spin" /> Publishing...</> : <><FiTwitter className="w-4 h-4 mr-1" /> Publish to Twitter</>}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ ANALYTICS TAB ============
function AnalyticsTab({ calendarPosts, setActiveAgentId, useSampleData }: {
  calendarPosts: CalendarPost[]
  setActiveAgentId: React.Dispatch<React.SetStateAction<string | null>>
  useSampleData: boolean
}) {
  const [metrics, setMetrics] = useState<EngagementMetric[]>([])
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisMsg, setAnalysisMsg] = useState('')
  const [form, setForm] = useState({ title: '', likes: '', shares: '', comments: '', impressions: '' })

  useEffect(() => {
    if (useSampleData) {
      setMetrics(SAMPLE_METRICS)
      setAnalysis(SAMPLE_ANALYSIS)
    } else {
      setMetrics([])
      setAnalysis(null)
    }
    setAnalysisMsg('')
  }, [useSampleData])

  const addMetric = () => {
    if (!form.title) return
    const m: EngagementMetric = {
      id: String(Date.now()),
      title: form.title,
      likes: parseInt(form.likes) || 0,
      shares: parseInt(form.shares) || 0,
      comments: parseInt(form.comments) || 0,
      impressions: parseInt(form.impressions) || 0,
    }
    setMetrics(prev => [...prev, m])
    setForm({ title: '', likes: '', shares: '', comments: '', impressions: '' })
  }

  const removeMetric = (id: string) => {
    setMetrics(prev => prev.filter(m => m.id !== id))
  }

  const analyzePerformance = async () => {
    if (metrics.length === 0) {
      setAnalysisMsg('Please add at least one metric entry before analyzing.')
      return
    }
    setIsAnalyzing(true)
    setAnalysisMsg('Analyzing engagement patterns and generating recommendations...')
    setActiveAgentId(ENGAGEMENT_OPTIMIZER_ID)

    const metricsStr = metrics.map(m =>
      `Post: "${m.title}" - Likes: ${m.likes}, Shares: ${m.shares}, Comments: ${m.comments}, Impressions: ${m.impressions}`
    ).join('\n')

    const message = `Analyze the following engagement metrics for ADHD coaching social media content and provide optimization recommendations:\n\n${metricsStr}\n\nProvide a performance_summary, top_performing_themes, recommendations with category/recommendation/expected_impact/priority, optimal_posting_times, hashtag_performance with hashtag/engagement_score/recommendation, and content_mix_suggestion.`

    try {
      const result = await callAIAgent(message, ENGAGEMENT_OPTIMIZER_ID)
      if (result.success) {
        const data = safeParseResult(result?.response?.result)
        if (data) {
          setAnalysis({
            performance_summary: data?.performance_summary ?? '',
            top_performing_themes: Array.isArray(data?.top_performing_themes) ? data.top_performing_themes : [],
            recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
            optimal_posting_times: Array.isArray(data?.optimal_posting_times) ? data.optimal_posting_times : [],
            hashtag_performance: Array.isArray(data?.hashtag_performance) ? data.hashtag_performance : [],
            content_mix_suggestion: data?.content_mix_suggestion ?? ''
          })
          setAnalysisMsg('Analysis complete!')
        } else {
          setAnalysisMsg('Analysis returned but data could not be parsed.')
        }
      } else {
        setAnalysisMsg('Failed to analyze metrics. Please try again.')
      }
    } catch {
      setAnalysisMsg('An error occurred during analysis.')
    }
    setIsAnalyzing(false)
    setActiveAgentId(null)
  }

  const postTitles = calendarPosts.length > 0 ? calendarPosts.map(p => p?.post_title ?? '') : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Log engagement metrics and get AI-powered optimization recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2"><FiPlus className="w-5 h-5 text-violet-500" /> Log Engagement Metrics</CardTitle>
            <CardDescription>Add metrics for your published posts to analyze performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm">Post Title</Label>
              {postTitles.length > 0 ? (
                <Select value={form.title} onValueChange={(v) => setForm(prev => ({ ...prev, title: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select a post" /></SelectTrigger>
                  <SelectContent>
                    {postTitles.map((t, i) => (
                      <SelectItem key={i} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input placeholder="Enter post title" value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} className="mt-1" />
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm flex items-center gap-1"><FiHeart className="w-3 h-3 text-red-400" /> Likes</Label>
                <Input type="number" placeholder="0" value={form.likes} onChange={(e) => setForm(prev => ({ ...prev, likes: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm flex items-center gap-1"><FiRepeat className="w-3 h-3 text-green-400" /> Shares</Label>
                <Input type="number" placeholder="0" value={form.shares} onChange={(e) => setForm(prev => ({ ...prev, shares: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm flex items-center gap-1"><FiMessageCircle className="w-3 h-3 text-blue-400" /> Comments</Label>
                <Input type="number" placeholder="0" value={form.comments} onChange={(e) => setForm(prev => ({ ...prev, comments: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm flex items-center gap-1"><FiEye className="w-3 h-3 text-purple-400" /> Impressions</Label>
                <Input type="number" placeholder="0" value={form.impressions} onChange={(e) => setForm(prev => ({ ...prev, impressions: e.target.value }))} className="mt-1" />
              </div>
            </div>
            <Button onClick={addMetric} disabled={!form.title} className="w-full">
              <FiPlus className="w-4 h-4 mr-1" /> Add Metrics
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2"><FiActivity className="w-5 h-5 text-teal-500" /> Logged Metrics</CardTitle>
            <CardDescription>{metrics.length} {metrics.length === 1 ? 'entry' : 'entries'} logged</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.length === 0 ? (
              <div className="text-center py-8">
                <FiBarChart2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No metrics logged yet. Add engagement data above.</p>
              </div>
            ) : (
              <ScrollArea className="h-[240px]">
                <div className="space-y-2">
                  {metrics.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="flex-1 min-w-0 mr-3">
                        <p className="text-sm font-medium truncate">{m.title}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1"><FiHeart className="w-3 h-3 text-red-400" />{m.likes}</span>
                          <span className="flex items-center gap-1"><FiRepeat className="w-3 h-3 text-green-400" />{m.shares}</span>
                          <span className="flex items-center gap-1"><FiMessageCircle className="w-3 h-3 text-blue-400" />{m.comments}</span>
                          <span className="flex items-center gap-1"><FiEye className="w-3 h-3 text-purple-400" />{m.impressions}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeMetric(m.id)} className="text-muted-foreground hover:text-red-500 shrink-0">
                        <FiX className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
          <CardFooter className="pt-0 flex-col gap-2">
            <Button onClick={analyzePerformance} disabled={isAnalyzing || metrics.length === 0} className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white">
              {isAnalyzing ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><FiTrendingUp className="w-4 h-4 mr-2" /> Analyze Performance</>}
            </Button>
            {analysisMsg && (
              <div className="flex items-center gap-2 text-xs w-full">
                {analysisMsg.includes('complete') ? <FiCheckCircle className="w-3 h-3 text-emerald-500 shrink-0" /> : analysisMsg.includes('Failed') || analysisMsg.includes('error') ? <FiAlertCircle className="w-3 h-3 text-red-500 shrink-0" /> : analysisMsg.includes('Please add') ? <FiAlertCircle className="w-3 h-3 text-amber-500 shrink-0" /> : <FiLoader className="w-3 h-3 text-violet-500 animate-spin shrink-0" />}
                <span className="text-muted-foreground">{analysisMsg}</span>
              </div>
            )}
          </CardFooter>
        </Card>
      </div>

      {analysis && (
        <div className="space-y-6">
          <Separator />
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2"><FiPieChart className="w-5 h-5 text-violet-500" /> Performance Analysis</h2>

          {analysis.performance_summary && (
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><FiFileText className="w-4 h-4 text-indigo-500" /> Performance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(analysis.performance_summary)}</div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><FiStar className="w-4 h-4 text-amber-500" /> Top Performing Themes</CardTitle>
              </CardHeader>
              <CardContent>
                {Array.isArray(analysis?.top_performing_themes) && analysis.top_performing_themes.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {analysis.top_performing_themes.map((theme, i) => (
                      <Badge key={i} className="bg-violet-100 text-violet-700 border-violet-200 text-xs">{theme}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No theme data available</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><FiClock className="w-4 h-4 text-teal-500" /> Optimal Posting Times</CardTitle>
              </CardHeader>
              <CardContent>
                {Array.isArray(analysis?.optimal_posting_times) && analysis.optimal_posting_times.length > 0 ? (
                  <div className="space-y-2">
                    {analysis.optimal_posting_times.map((time, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <FiClock className="w-3 h-3 text-teal-400 shrink-0" />
                        <span className="text-foreground">{time}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No timing data available</p>
                )}
              </CardContent>
            </Card>
          </div>

          {Array.isArray(analysis?.recommendations) && analysis.recommendations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2"><FiTarget className="w-5 h-5 text-indigo-500" /> Recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.recommendations.map((rec, i) => (
                  <Card key={i} className="border-border hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">{rec?.category ?? 'General'}</Badge>
                        <Badge variant="outline" className={cn("text-xs", getPriorityColor(rec?.priority ?? ''))}>{rec?.priority ?? 'N/A'}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-foreground">{rec?.recommendation ?? ''}</p>
                      {rec?.expected_impact && (
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md w-fit">
                          <FiArrowUp className="w-3 h-3" />
                          <span>{rec.expected_impact}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(analysis?.hashtag_performance) && analysis.hashtag_performance.length > 0 && (
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><FiHash className="w-4 h-4 text-blue-500" /> Hashtag Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-0">
                  <div className="grid grid-cols-3 text-xs font-medium text-muted-foreground pb-2 border-b border-border px-2">
                    <span>Hashtag</span>
                    <span className="text-center">Score</span>
                    <span className="text-right">Recommendation</span>
                  </div>
                  {analysis.hashtag_performance.map((hp, i) => (
                    <div key={i} className="grid grid-cols-3 items-center py-2.5 border-b border-border/50 last:border-0 px-2">
                      <span className="text-sm font-medium text-foreground">{hp?.hashtag ?? ''}</span>
                      <div className="flex justify-center">
                        <Badge variant="outline" className="text-xs">{hp?.engagement_score ?? 'N/A'}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground text-right">{hp?.recommendation ?? ''}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {analysis?.content_mix_suggestion && (
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><FiPieChart className="w-4 h-4 text-pink-500" /> Content Mix Suggestion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(analysis.content_mix_suggestion)}</div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

// ============ MAIN PAGE COMPONENT ============
export default function Page() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [useSampleData, setUseSampleData] = useState(false)

  const [calendarPosts, setCalendarPosts] = useState<CalendarPost[]>([])
  const [themes, setThemes] = useState<Theme[]>([])
  const [strategySummary, setStrategySummary] = useState('')
  const [contentPillars, setContentPillars] = useState<string[]>([])

  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStatus, setGenerationStatus] = useState('')
  const [additionalContext, setAdditionalContext] = useState('')

  const [publishResult, setPublishResult] = useState<PublishResult | null>(null)
  const [publishingPostIndex, setPublishingPostIndex] = useState(-1)

  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  useEffect(() => {
    if (useSampleData) {
      setCalendarPosts(SAMPLE_CALENDAR)
      setThemes(SAMPLE_THEMES)
      setStrategySummary(SAMPLE_STRATEGY)
      setContentPillars(SAMPLE_PILLARS)
    } else {
      setCalendarPosts([])
      setThemes([])
      setStrategySummary('')
      setContentPillars([])
    }
    setGenerationStatus('')
    setPublishResult(null)
  }, [useSampleData])

  const generateContentPlan = useCallback(async () => {
    setIsGenerating(true)
    setGenerationStatus('Analyzing themes and generating content plan...')
    setActiveAgentId(CONTENT_PLANNING_MANAGER_ID)

    const message = `Generate a comprehensive weekly social media content plan for an ADHD life coach. ${additionalContext ? 'Additional context: ' + additionalContext : ''} Create 7 posts (one per day, Monday through Sunday) with full captions, hashtags, visual suggestions, engagement hooks, and CTAs. Organize them into a weekly calendar. Return the response in JSON format with fields: weekly_calendar (array of objects with day, post_title, caption, hashtags array, visual_suggestion, engagement_hook, cta, best_posting_time, theme, status), themes_identified (array of objects with theme_name, description, key_points array), strategy_summary (string), and content_pillars (string array).`

    try {
      const result = await callAIAgent(message, CONTENT_PLANNING_MANAGER_ID)
      if (result.success) {
        const data = safeParseResult(result?.response?.result)
        if (data) {
          const posts = Array.isArray(data?.weekly_calendar) ? data.weekly_calendar : []
          setCalendarPosts(posts)
          setThemes(Array.isArray(data?.themes_identified) ? data.themes_identified : [])
          setStrategySummary(data?.strategy_summary ?? '')
          setContentPillars(Array.isArray(data?.content_pillars) ? data.content_pillars : [])
          setGenerationStatus(posts.length > 0 ? 'Content plan generated successfully!' : 'Generated but no calendar posts found in response.')
        } else {
          setGenerationStatus('Content generated but response could not be parsed. Try again.')
        }
      } else {
        setGenerationStatus('Failed to generate content plan. Please try again.')
      }
    } catch {
      setGenerationStatus('An error occurred. Please try again.')
    }
    setIsGenerating(false)
    setActiveAgentId(null)
  }, [additionalContext])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        <div className="flex h-screen overflow-hidden">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
            activeAgentId={activeAgentId}
          />

          <main className="flex-1 overflow-hidden flex flex-col">
            <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-semibold text-foreground">{NAV_ITEMS.find(n => n.id === activeTab)?.label ?? 'Dashboard'}</h2>
                {activeAgentId && (
                  <Badge variant="outline" className="text-xs animate-pulse border-violet-300 text-violet-600">
                    <FiLoader className="w-3 h-3 mr-1 animate-spin" />
                    {AGENTS.find(a => a.id === activeAgentId)?.name ?? 'Processing'}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
                <Switch id="sample-toggle" checked={useSampleData} onCheckedChange={setUseSampleData} />
              </div>
            </header>

            <ScrollArea className="flex-1">
              <div className="p-6 max-w-7xl">
                {activeTab === 'dashboard' && (
                  <DashboardTab
                    calendarPosts={calendarPosts}
                    themes={themes}
                    strategySummary={strategySummary}
                    contentPillars={contentPillars}
                    isGenerating={isGenerating}
                    generationStatus={generationStatus}
                    additionalContext={additionalContext}
                    setAdditionalContext={setAdditionalContext}
                    onGenerate={generateContentPlan}
                  />
                )}
                {activeTab === 'knowledge' && <KnowledgeBaseTab />}
                {activeTab === 'calendar' && (
                  <ContentCalendarTab
                    calendarPosts={calendarPosts}
                    setCalendarPosts={setCalendarPosts}
                    publishResult={publishResult}
                    setPublishResult={setPublishResult}
                    publishingPostIndex={publishingPostIndex}
                    setPublishingPostIndex={setPublishingPostIndex}
                    setActiveAgentId={setActiveAgentId}
                  />
                )}
                {activeTab === 'analytics' && (
                  <AnalyticsTab
                    calendarPosts={calendarPosts}
                    setActiveAgentId={setActiveAgentId}
                    useSampleData={useSampleData}
                  />
                )}
              </div>
            </ScrollArea>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
