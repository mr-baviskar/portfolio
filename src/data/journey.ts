export interface JourneyItem {
  year: string;
  suffix?: string;
  description: string;
}

// Only real, verifiable milestones (see docs/CONTENT.md). Add more only if factual.
export const journey: JourneyItem[] = [
  {
    year: "Now",
    suffix: "· Present",
    description:
      "Working as a Junior Cloud Support Engineer at IT Digi Solution — AWS cloud operations, Linux administration, monitoring and troubleshooting.",
  },
  {
    year: "2024",
    suffix: "",
    description:
      "Started hands-on with cloud & DevOps — Docker, Terraform and CI/CD pipelines alongside AWS fundamentals.",
  },
  {
    year: "2023",
    suffix: "· BCA",
    description: "Began a Bachelor of Computer Applications (BCA) and built a foundation in Linux and programming.",
  },
];
