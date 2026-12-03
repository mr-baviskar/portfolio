export const profile = {
  name: "Yash Baviskar",
  wordmark: "yash.",
  roles: "Junior Cloud Support Engineer",
  taglineLine1: "Junior Cloud Support Engineer",
  taglineLine2: "Aspiring Cloud & DevOps Engineer",
  location: "India",
  email: "", // [FILL] add a public email if desired
  resumePath: "/Yash-Baviskar-Resume.pdf",
  avatar: "/avatar.svg",
  bio: [
    "I am a Junior Cloud Support Engineer at IT Digi Solution with a strong interest in cloud infrastructure and DevOps. I work on AWS cloud operations, Linux server administration, and day-to-day monitoring and troubleshooting.",
    "I am currently pursuing a Bachelor of Computer Applications (BCA) and enjoy building hands-on projects around containerization, infrastructure as code and CI/CD to deepen my practical understanding.",
    "I focus on being reliable, curious and detail-oriented — learning continuously while keeping systems stable and well documented.",
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/yashbaviskar15" },
    { label: "LinkedIn", href: "https://linkedin.com/in/yashbaviskar15" },
  ],
};

export type Social = (typeof profile.socials)[number];
