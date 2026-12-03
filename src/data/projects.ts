export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  imageSrc: string;
  tags: string[];
  detailTags?: string[];
  live?: string;
  github?: string;
}

export const projects: Project[] = [
  {
    id: "3-tier-app",
    title: "3-Tier Application",
    description: "AWS three-tier web app deployed with modular Terraform IaC and Auto Scaling.",
    longDescription:
      "Enterprise-grade AWS three-tier web application deployed with modular Terraform IaC — a React 18 console, a Node.js fleet, Multi-AZ RDS MySQL, CloudFront CDN and Auto Scaling.",
    imageSrc: "/projects/3-tier-app.svg",
    tags: ["Terraform", "AWS", "React", "Node.js", "RDS MySQL", "CloudFront", "Docker"],
    detailTags: ["ALB", "Auto Scaling", "CloudWatch"],
    live: "https://three-tier-app.vercel.app",
    github: "https://github.com/yashbaviskar15/3-tier-app",
  },
  {
    id: "cloud-monitoring",
    title: "Cloud Monitoring Stack",
    description: "Full observability stack with metrics, dashboards and alerting.",
    longDescription:
      "A containerized monitoring and alerting stack using Prometheus for metrics, Grafana for dashboards, Alertmanager for routing alerts, Node Exporter and cAdvisor for host and container metrics — orchestrated with Docker Compose.",
    imageSrc: "/projects/cloud-monitoring.svg",
    tags: ["Prometheus", "Grafana", "Alertmanager", "Node Exporter", "cAdvisor", "Docker Compose"],
    detailTags: ["Observability", "Alerting"],
    github: "https://github.com/yashbaviskar15/cloud-monitoring",
  },
  {
    id: "cicd-pipeline",
    title: "CI/CD Pipeline",
    description: "Automated build-and-deploy pipeline to AWS with containers.",
    longDescription:
      "An end-to-end CI/CD pipeline that builds and tests Docker images with GitHub Actions, pushes them to AWS ECR, and deploys to ECS and Kubernetes.",
    imageSrc: "/projects/cicd-pipeline.svg",
    tags: ["GitHub Actions", "Docker", "AWS ECR", "AWS ECS", "Kubernetes"],
    detailTags: ["Automation", "Containers"],
    github: "https://github.com/yashbaviskar15/cicd-pipeline",
  },
  {
    id: "aravanta-cloudos",
    title: "Aravanta CloudOS",
    description: "Cloud-native microservices platform with Kubernetes and observability.",
    longDescription:
      "Enterprise cloud-native infrastructure and microservices platform with Kubernetes orchestration, Terraform IaC, Docker containerization, an Nginx reverse proxy, CI/CD workflows and integrated observability.",
    imageSrc: "/projects/aravanta-cloudos.svg",
    tags: ["Kubernetes", "Terraform", "Docker", "Nginx", "GitHub Actions", "AWS"],
    detailTags: ["Microservices", "Monitoring"],
    live: "https://aravantacos.vercel.app",
    github: "https://github.com/yashbaviskar15/acos",
  },
];
