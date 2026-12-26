import {
  Activity,
  Cloud,
  Cog,
  Container,
  Database,
  Gauge,
  HardDrive,
  Layers,
  LifeBuoy,
  Network,
  Rocket,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/**
 * Keyword → icon mapping used to auto-pick a "what I do" card's icon from its
 * own text. Ordered: the first keyword found wins, so put the more specific
 * concepts first.
 */
const KEYWORDS: { keys: string[]; icon: LucideIcon }[] = [
  { keys: ["cloud", "aws", "azure", "gcp", "infrastructure"], icon: Cloud },
  { keys: ["devops", "ci/cd", "cicd", "pipeline", "delivery"], icon: Workflow },
  { keys: ["automation", "automate", "script", "bash", "shell"], icon: Cog },
  { keys: ["linux", "server", "sysadmin", "system admin", "ubuntu", "vm", "host"], icon: Server },
  { keys: ["monitoring", "observab", "alert", "log", "metric", "dashboard", "grafana", "prometheus"], icon: Activity },
  { keys: ["security", "iam", "auth", "policy", "compliance", "hardening"], icon: ShieldCheck },
  { keys: ["container", "docker", "kubernetes", "k8s"], icon: Container },
  { keys: ["network", "vpc", "dns", "routing", "cdn", "cloudfront"], icon: Network },
  { keys: ["database", "sql", "storage", "backup", "rds"], icon: Database },
  { keys: ["support", "incident", "troubleshoot", "ticket", "help"], icon: LifeBuoy },
  { keys: ["terraform", "iac", "infrastructure as code", "code"], icon: Layers },
  { keys: ["cost", "billing", "budget", "optimis", "optimiz", "right-siz", "scaling"], icon: Gauge },
  { keys: ["deploy", "release", "launch", "ship"], icon: Rocket },
  { keys: ["disk", "drive", "hardware"], icon: HardDrive },
  { keys: ["maintenance", "repair", "upgrade"], icon: Wrench },
];

/**
 * Chooses an icon for a service card automatically. The title is matched first
 * (so a card's visible heading decides), then the description as a fallback.
 */
export function serviceIcon(title: string, description = ""): LucideIcon {
  const pick = (text: string) => {
    const haystack = text.toLowerCase();
    for (const { keys, icon } of KEYWORDS) {
      if (keys.some((k) => haystack.includes(k))) return icon;
    }
    return null;
  };
  return pick(title) ?? pick(description) ?? Terminal;
}
