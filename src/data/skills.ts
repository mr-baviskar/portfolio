import {
  Activity,
  Box,
  Boxes,
  Code2,
  Container,
  Cog,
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

export interface Skill {
  name: string;
  icon: LucideIcon;
}

export interface SkillCategory {
  label: string;
  items: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    label: "Cloud",
    items: [
      { name: "AWS EC2", icon: Server },
      { name: "AWS S3", icon: HardDrive },
      { name: "AWS IAM", icon: Shield },
      { name: "AWS VPC", icon: Network },
      { name: "AWS CloudWatch", icon: Activity },
    ],
  },
  {
    label: "Operating Systems",
    items: [
      { name: "Linux", icon: Terminal },
      { name: "Ubuntu", icon: Box },
      { name: "Lubuntu", icon: Cpu },
    ],
  },
  {
    label: "DevOps",
    items: [
      { name: "Docker", icon: Container },
      { name: "Terraform", icon: Layers },
      { name: "Git", icon: GitBranch },
      { name: "GitHub Actions", icon: Workflow },
      { name: "CI/CD", icon: GitMerge },
      { name: "Kubernetes (Basics)", icon: Boxes },
    ],
  },
  {
    label: "Programming",
    items: [
      { name: "Python", icon: Code2 },
      { name: "Bash", icon: Terminal },
      { name: "Basic Automation", icon: Cog },
    ],
  },
];
