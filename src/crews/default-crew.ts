import { Crew } from "./crew";
import {
  adminAgent,
  frontendAgent,
  thirdFrontendAgent,
  backendAgent,
  testerAgent,
  algorithmImproverAgent,
} from "../agents";

// Crew configuration for the Outskyz project
// The admin agent acts as the manager that distributes tasks to front-end and back-end workers

export const defaultCrew = new Crew({
  agents: [
    adminAgent,
    frontendAgent,
    thirdFrontendAgent,
    backendAgent,
    testerAgent,
    algorithmImproverAgent,
  ],
  process: "hierarchical", // Hierarchical process where admin delegates to workers
  manager_agent: adminAgent,
  manager_llm: adminAgent.llm,
  roleAssignments: {
    frontend: frontendAgent,
    "frontend-specialist": thirdFrontendAgent,
    backend: backendAgent,
    qa: testerAgent,
    optimizer: algorithmImproverAgent,
  },
});

// Type for task distribution
export interface TaskDistribution {
  taskId: string;
  description: string;
  assignedTo: "admin" | "frontend" | "backend";
  priority: "high" | "medium" | "low";
  instructions: string;
  estimatedEffort: "small" | "medium" | "large";
}

// Interface for micro-task definitions
export interface MicroTask {
  id: string;
  title: string;
  category: "frontend" | "backend" | "both" | "testing" | "optimization";
  description: string;
  assignedModel?: string;
  instructions: string;
  dependencies?: string[];
  status: "pending" | "in-progress" | "completed" | "blocked";
}
