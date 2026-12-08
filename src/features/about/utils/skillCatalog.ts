import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Bot,
  Box,
  Brain,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  GitBranch,
  HardDrive,
  Layers,
  Network,
  Palette,
  Radio,
  Search,
  Server,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
} from "lucide-react";

export interface DomainDisplayMeta {
  indexLabel: string;
  shortLabel: string;
  mobileTab: string;
  stackSummary: string;
  icon: LucideIcon;
}

const DEFAULT_DOMAIN_META: DomainDisplayMeta = {
  indexLabel: "00",
  shortLabel: "Engineering",
  mobileTab: "Core",
  stackSummary: "Production Architecture",
  icon: Cpu,
};

export const DOMAIN_META_MAP: Record<string, DomainDisplayMeta> = {
  "ai-rag": {
    indexLabel: "01",
    shortLabel: "Applied AI & Agents",
    mobileTab: "AI & RAG",
    stackSummary: "Claude Code · AWS Bedrock · pgvector · LangGraph",
    icon: Brain,
  },
  "fullstack-web": {
    indexLabel: "02",
    shortLabel: "Full Stack & Web",
    mobileTab: "Full Stack",
    stackSummary: "Next.js 15 · React 19 · FastAPI · TypeScript",
    icon: Layers,
  },
  "mobile-realtime": {
    indexLabel: "03",
    shortLabel: "Mobile & Real-Time",
    mobileTab: "Mobile",
    stackSummary: "React Native · WebRTC · Socket.io · Offline Sync",
    icon: Smartphone,
  },
  "cloud-databases": {
    indexLabel: "04",
    shortLabel: "Databases & Cloud",
    mobileTab: "Cloud & DB",
    stackSummary: "PostgreSQL · Redis · Docker · AWS Cloud",
    icon: Database,
  },
};

export function getDomainMeta(categoryId: string, index: number): DomainDisplayMeta {
  return (
    DOMAIN_META_MAP[categoryId] ?? {
      ...DEFAULT_DOMAIN_META,
      indexLabel: String(index + 1).padStart(2, "0"),
    }
  );
}

const SKILL_ICON_MAP: Record<string, LucideIcon> = {
  "Claude Code & Agentic CLI": Terminal,
  "Co-work & Multi-Agent Collaboration": Network,
  "AWS Bedrock & Anthropic Claude": Sparkles,
  "Agentic Copilots & DOM SDKs": Bot,
  "Hybrid RAG & pgvector": Search,
  "LangGraph Multi-Agent Workflows": Workflow,
  "Next.js 15 & React 19": Layers,
  "TypeScript & JavaScript": Code2,
  "Python FastAPI": Zap,
  "Node.js & Express.js": Server,
  "Shadow DOM SDKs": Box,
  "Tailwind CSS": Palette,
  "React Native": Smartphone,
  WebRTC: Radio,
  "Socket.io & WebSockets": Activity,
  "Mobile Navigation & Cache": HardDrive,
  "PostgreSQL & pgvector": Database,
  "MongoDB & Mongoose": Layers,
  "Redis Caching": Zap,
  "Docker & Containers": Container,
  "AWS Cloud Services": Cloud,
  "CI/CD & Git": GitBranch,
};

export function getSkillIcon(skillName: string): LucideIcon {
  return SKILL_ICON_MAP[skillName] ?? Cpu;
}
