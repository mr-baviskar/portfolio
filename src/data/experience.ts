export interface Position {
  title: string;
  period: string;
  type: string;
  description: string;
  tags?: string[];
}

export interface ExperienceCompany {
  id: string;
  company: string;
  location: string;
  website?: string;
  current?: boolean;
  positions: Position[];
}

export const experience: ExperienceCompany[] = [
  {
    id: "it-digi-solution",
    company: "IT Digi Solution",
    location: "", // [FILL] location
    current: true,
    positions: [
      {
        title: "Junior Cloud Support Engineer",
        period: "Present",
        type: "Full-time",
        description:
          "AWS cloud operations and support, Linux server administration, and monitoring & troubleshooting of cloud infrastructure.",
        tags: ["AWS", "Linux", "Docker", "Terraform", "CloudWatch", "Bash"],
      },
    ],
  },
];
