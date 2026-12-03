import {
  Activity,
  Box,
  Boxes,
  Code2,
  Cog,
  Container,
  Cpu,
  GitBranch,
  GitMerge,
  HardDrive,
  Layers,
  Network,
  Server,
  Shield,
  Terminal,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/** Resolves a stored icon name to a Lucide component (fallback: Terminal). */
const REGISTRY: Record<string, LucideIcon> = {
  Activity,
  Box,
  Boxes,
  Code2,
  Cog,
  Container,
  Cpu,
  GitBranch,
  GitMerge,
  HardDrive,
  Layers,
  Network,
  Server,
  Shield,
  Terminal,
  Workflow,
};

export function skillIcon(name: string): LucideIcon {
  return REGISTRY[name] ?? Terminal;
}

export const SKILL_ICON_NAMES = Object.keys(REGISTRY);
