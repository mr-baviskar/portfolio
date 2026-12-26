import type { ContentMap } from "./types";

/**
 * Default portfolio content.
 *
 * Used for (a) seeding an empty database on first run and (b) as the static
 * fallback the frontend renders when the API is unreachable — so the site is
 * never blank. Only verified personal information is included.
 */
export const defaultContent: ContentMap = {
  meta: {
    siteTitle: "Yash Baviskar — Cloud & DevOps Engineer",
    siteDescription:
      "Junior Cloud Support Engineer focused on AWS, Linux and DevOps — building and operating reliable cloud infrastructure.",
    keywords: [
      "Yash Baviskar",
      "Cloud Engineer",
      "DevOps",
      "AWS",
      "Linux",
      "Terraform",
      "Docker",
      "Kubernetes",
    ],
    ogImage: "",
    favicon: "",
  },
  profile: {
    name: "Yash Baviskar",
    wordmark: "yash",
    roles: "Junior Cloud Support Engineer",
    taglineLine1: "Junior Cloud Support Engineer",
    taglineLine2: "Aspiring Cloud & DevOps Engineer",
    location: "India",
    email: "",
    // No bundled avatar: the portrait shows only when the owner uploads one
    // from the dashboard, so no placeholder image ever appears on the site.
    avatar: "",
    resumePath: "/Yash-Baviskar-Resume.pdf",
    resumeImage: "",
    bio: [
      "I am a Junior Cloud Support Engineer at IT Digi Solution with a strong interest in cloud infrastructure and DevOps. I work on AWS cloud operations, Linux server administration, and day-to-day monitoring and troubleshooting.",
      "I am currently pursuing a Bachelor of Computer Applications (BCA) and enjoy building hands-on projects around containerization, infrastructure as code and CI/CD to deepen my practical understanding.",
      "I focus on being reliable, curious and detail-oriented — learning continuously while keeping systems stable and well documented.",
    ],
    socials: [
      { label: "GitHub", href: "https://github.com/mr-baviskar" },
      { label: "WhatsApp", href: "https://wa.me/919623166585" },
      { label: "LinkedIn", href: "https://linkedin.com/in/baviskar-yash" },
    ],
    // Left empty on purpose: the footer falls back to `socials` until the owner
    // adds its own set from the dashboard.
    footerSocials: [],
  },
  settings: {
    defaultTheme: "system",
    accent: "217 91% 58%",
    sectionOrder: [
      { id: "hero", label: "Hero", visible: true },
      { id: "about", label: "About", visible: true },
      { id: "experience", label: "Experience", visible: true },
      { id: "tech", label: "Tech stack", visible: true },
      { id: "projects", label: "Projects", visible: true },
      { id: "certifications", label: "Certifications", visible: true },
      { id: "contact", label: "Contact", visible: true },
    ],
    // The default navbar. The owner can hide any of these from /admin; the
    // page itself stays reachable by its URL either way.
    navLinks: [
      { label: "Home", href: "/", visible: true },
      { label: "About", href: "/about", visible: true },
      { label: "Experience", href: "/experience", visible: true },
      { label: "Skills", href: "/skills", visible: true },
      { label: "Projects", href: "/projects", visible: true },
      { label: "Résumé", href: "/resume", visible: true },
      { label: "Contact", href: "/contact", visible: true },
    ],
    justifyText: false,
  },
  experience: [
    {
      id: "it-digi-solution",
      company: "IT Digi Solution",
      location: "",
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
  ],
  projects: [
    {
      id: "3-tier-app",
      title: "3-Tier Application",
      description: "AWS three-tier web app deployed with modular Terraform IaC and Auto Scaling.",
      longDescription:
        "Enterprise-grade AWS three-tier web application deployed with modular Terraform IaC — a React 18 console, a Node.js fleet, Multi-AZ RDS MySQL, CloudFront CDN and Auto Scaling.",
      imageSrc: "/shots/3-tier-app.svg",
      tags: ["Terraform", "AWS", "React", "Node.js", "RDS MySQL", "CloudFront", "Docker"],
      detailTags: ["ALB", "Auto Scaling", "CloudWatch"],
      category: "Cloud Infrastructure",
      featured: true,
      live: "https://three-tier-app.vercel.app",
      github: "https://github.com/yashbaviskar15/3-tier-app",
    },
    {
      id: "cloud-monitoring",
      title: "Cloud Monitoring Stack",
      description: "Full observability stack with metrics, dashboards and alerting.",
      longDescription:
        "A containerized monitoring and alerting stack using Prometheus for metrics, Grafana for dashboards, Alertmanager for routing alerts, Node Exporter and cAdvisor for host and container metrics — orchestrated with Docker Compose.",
      imageSrc: "/shots/cloud-monitoring.svg",
      tags: ["Prometheus", "Grafana", "Alertmanager", "Node Exporter", "cAdvisor", "Docker Compose"],
      detailTags: ["Observability", "Alerting"],
      category: "Observability",
      github: "https://github.com/yashbaviskar15/cloud-monitoring",
    },
    {
      id: "cicd-pipeline",
      title: "CI/CD Pipeline",
      description: "Automated build-and-deploy pipeline to AWS with containers.",
      longDescription:
        "An end-to-end CI/CD pipeline that builds and tests Docker images with GitHub Actions, pushes them to AWS ECR, and deploys to ECS and Kubernetes.",
      imageSrc: "/shots/cicd-pipeline.svg",
      tags: ["GitHub Actions", "Docker", "AWS ECR", "AWS ECS", "Kubernetes"],
      detailTags: ["Automation", "Containers"],
      category: "CI/CD & Automation",
      github: "https://github.com/yashbaviskar15/cicd-pipeline",
    },
    {
      id: "aravanta-cloudos",
      title: "Aravanta CloudOS",
      description: "Cloud-native microservices platform with Kubernetes and observability.",
      longDescription:
        "Enterprise cloud-native infrastructure and microservices platform with Kubernetes orchestration, Terraform IaC, Docker containerization, an Nginx reverse proxy, CI/CD workflows and integrated observability.",
      imageSrc: "/shots/aravanta-cloudos.svg",
      tags: ["Kubernetes", "Terraform", "Docker", "Nginx", "GitHub Actions", "AWS"],
      detailTags: ["Microservices", "Monitoring"],
      category: "Cloud-Native",
      featured: true,
      live: "https://aravantacos.vercel.app",
      github: "https://github.com/yashbaviskar15/acos",
    },
  ],
  skills: [
    {
      label: "Cloud",
      items: [
        { name: "AWS EC2", icon: "Server" },
        { name: "AWS S3", icon: "HardDrive" },
        { name: "AWS IAM", icon: "Shield" },
        { name: "AWS VPC", icon: "Network" },
        { name: "AWS CloudWatch", icon: "Activity" },
      ],
    },
    {
      label: "Operating Systems",
      items: [
        { name: "Linux", icon: "Terminal" },
        { name: "Ubuntu", icon: "Box" },
        { name: "Lubuntu", icon: "Cpu" },
      ],
    },
    {
      label: "DevOps",
      items: [
        { name: "Docker", icon: "Container" },
        { name: "Terraform", icon: "Layers" },
        { name: "Git", icon: "GitBranch" },
        { name: "GitHub Actions", icon: "Workflow" },
        { name: "CI/CD", icon: "GitMerge" },
        { name: "Kubernetes (Basics)", icon: "Boxes" },
      ],
    },
    {
      label: "Programming",
      items: [
        { name: "Python", icon: "Code2" },
        { name: "Bash", icon: "Terminal" },
        { name: "Basic Automation", icon: "Cog" },
      ],
    },
  ],
  services: [
    {
      title: "Cloud Operations",
      description:
        "Hands-on AWS operations across compute, storage, networking and identity — provisioning, right-sizing and day-to-day administration.",
      points: ["EC2, S3, IAM & VPC", "CloudWatch monitoring & alarms", "Cost-aware resource sizing"],
    },
    {
      title: "DevOps & Automation",
      description:
        "Containerised delivery and infrastructure as code, from Docker builds to Terraform-managed environments and automated pipelines.",
      points: ["Docker & containerised services", "Terraform infrastructure as code", "CI/CD with GitHub Actions"],
    },
    {
      title: "Linux Administration",
      description:
        "Comfortable on the command line — server setup, package and service management, permissions, networking and shell scripting.",
      points: ["Ubuntu & Lubuntu servers", "Bash scripting & automation", "Users, permissions & services"],
    },
    {
      title: "Monitoring & Observability",
      description:
        "Building visibility into systems with metrics, dashboards and alerting so issues are caught before they become incidents.",
      points: ["Prometheus & Grafana", "Dashboards & alerting", "Log & metric troubleshooting"],
    },
  ],
  certifications: [],
  education: [
    {
      institution: "Bachelor of Computer Applications",
      detail: "BCA",
      years: "2023 - 2026",
    },
  ],
  journey: [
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
      description:
        "Began a Bachelor of Computer Applications (BCA) and built a foundation in Linux and programming.",
    },
  ],
  posts: [],
  contact: {
    heading: "Open a channel",
    blurb:
      "Have a role, project or question about cloud and DevOps? Send a message and I will get back to you.",
    email: "",
  },
  footer: {
    note: "Have a project in mind or want to discuss cloud infrastructure? I'd love to hear from you.",
  },
  github: {
    user: "mr-baviskar",
    total: 0,
    months: [],
  },
};
