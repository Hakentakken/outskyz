import { type MicroTask } from "./crews/default-crew";
import {
  adminAgent,
  frontendAgent,
  thirdFrontendAgent,
  backendAgent,
  testerAgent,
  algorithmImproverAgent,
} from "./agents";
import { FREE_MODEL_IDS } from "./agents/models";

enum ModelProvider {
  GEMINI = "gemini",
  OPENROUTER = "openrouter",
  GROQ = "groq",
}

const ModelConfig: Record<ModelProvider, string> = {
  [ModelProvider.GEMINI]: FREE_MODEL_IDS.gemini,
  [ModelProvider.OPENROUTER]: FREE_MODEL_IDS.openrouter,
  [ModelProvider.GROQ]: FREE_MODEL_IDS.groq,
};

class TaskDistributor {
  private tasks: MicroTask[] = [];
  private assignedTasks: Map<string, MicroTask> = new Map();

  async distributeTask(
    goal: string,
    preferredModel?: keyof typeof ModelConfig,
  ): Promise<MicroTask[]> {
    void preferredModel; // Task roles retain their configured provider assignments.
    const microTasks = await this.breakDownGoal(goal);

    for (const task of microTasks) {
      const assignedAgent = this.selectAgent(task);
      task.assignedModel = this.selectModel(assignedAgent);
      this.tasks.push(task);
      this.assignedTasks.set(task.id, task);
    }

    return microTasks;
  }

  private async breakDownGoal(goal: string): Promise<MicroTask[]> {
    const tasks: MicroTask[] = [];

    if (
      goal.includes("frontend") ||
      goal.includes("UI") ||
      goal.includes("interface")
    ) {
      tasks.push({
        id: `ft-${Date.now()}-1`,
        title: "Implement UI Component",
        category: "frontend",
        description: `Front-end implementation: ${goal}`,
        instructions: this.getFrontendInstructions(goal),
        dependencies: [],
        status: "pending",
      });
    }

    if (
      goal.includes("backend") ||
      goal.includes("API") ||
      goal.includes("database")
    ) {
      tasks.push({
        id: `bg-${Date.now()}-1`,
        title: "Implement API Endpoint",
        category: "backend",
        description: `Back-end implementation: ${goal}`,
        instructions: this.getBackendInstructions(goal),
        dependencies: [],
        status: "pending",
      });
    }

    if (
      goal.includes("auth") ||
      goal.includes("login") ||
      goal.includes("supabase")
    ) {
      tasks.push({
        id: `auth-${Date.now()}-1`,
        title: "Implement Authentication",
        category: "both",
        description: `Authentication and Supabase integration: ${goal}`,
        instructions: this.getAuthInstructions(goal),
        dependencies: [],
        status: "pending",
      });
    }

    if (
      goal.includes("test") ||
      goal.includes("quality") ||
      goal.includes("verify")
    ) {
      tasks.push({
        id: `test-${Date.now()}-1`,
        title: "Test Implementation",
        category: "testing",
        description: `Testing and quality assurance: ${goal}`,
        instructions: this.getTestInstructions(goal),
        dependencies: [],
        status: "pending",
      });
    }

    if (
      goal.includes("optimize") ||
      goal.includes("performance") ||
      goal.includes("algorithm")
    ) {
      tasks.push({
        id: `alg-${Date.now()}-1`,
        title: "Optimize Algorithm",
        category: "optimization",
        description: `Algorithm and performance optimization: ${goal}`,
        instructions: this.getOptimizationInstructions(goal),
        dependencies: [],
        status: "pending",
      });
    }

    if (tasks.length === 0) {
      tasks.push({
        id: `gen-${Date.now()}-1`,
        title: "General Implementation",
        category: "both",
        description: goal,
        instructions: this.getGeneralInstructions(goal),
        dependencies: [],
        status: "pending",
      });
    }

    return tasks;
  }

  private selectAgent(
    task: MicroTask,
  ):
    | typeof adminAgent
    | typeof frontendAgent
    | typeof backendAgent
    | typeof thirdFrontendAgent
    | typeof testerAgent
    | typeof algorithmImproverAgent {
    if (task.category === "frontend") {
      // Distribute between first frontend and third frontend based on load or complexity
      if (Math.random() > 0.5) {
        return frontendAgent;
      }
      return thirdFrontendAgent;
    } else if (task.category === "backend") {
      return backendAgent;
    } else if (task.category === "testing") {
      return testerAgent;
    } else if (task.category === "optimization") {
      return algorithmImproverAgent;
    }
    // For "both" category, default based on primary need
    return backendAgent;
  }

  private selectModel(
    agent:
      | typeof adminAgent
      | typeof frontendAgent
      | typeof backendAgent
      | typeof thirdFrontendAgent
      | typeof testerAgent
      | typeof algorithmImproverAgent,
  ): string {
    if (agent === adminAgent || agent === testerAgent) {
      return ModelConfig[ModelProvider.GEMINI];
    }
    if (agent === backendAgent || agent === algorithmImproverAgent) {
      return ModelConfig[ModelProvider.GROQ];
    }
    return ModelConfig[ModelProvider.OPENROUTER];
  }

  private getFrontendInstructions(goal: string): string {
    return `
      Task: ${goal}
      Implement this using React 19, TypeScript, and Next.js 16.
      Use Tailwind CSS for styling with the project's configuration.
      Use framer-motion for any animations.
      Use lucide-react for icons.
      Follow the project's code style and patterns.
      Ensure the implementation is responsive and accessible.
      If Supabase integration is needed, coordinate with the back-end agent.
      Provide clean, well-typed code with proper JSDoc comments.
    `.trim();
  }

  private getBackendInstructions(goal: string): string {
    return `
      Task: ${goal}
      Implement this using TypeScript and Next.js API routes or Supabase Edge Functions.
      Use the project's Supabase setup for database operations.
      Follow security best practices for authentication and data handling.
      Write clean, well-documented code.
      Ensure proper error handling and validation.
      Coordinate with the front-end agent for API contract consistency.
    `.trim();
  }

  private getTestInstructions(goal: string): string {
    return `
      Test and validate the implementation: ${goal}
      Write comprehensive test cases.
      Check for edge cases and error handling.
      Verify accessibility compliance.
      Test browser compatibility.
      Provide detailed test reports and bug tickets.
      Follow the project's testing conventions.
    `.trim();
  }

  private getOptimizationInstructions(goal: string): string {
    return `
      Optimize and improve the implementation: ${goal}
      Identify performance bottlenecks.
      Optimize algorithms and database queries.
      Implement caching strategies if applicable.
      Profile and measure improvements.
      Refactor code for better scalability.
      Provide before/after performance metrics.
      Follow the project's performance best practices.
    `.trim();
  }

  private getAuthInstructions(goal: string): string {
    return `
      Task: ${goal}
      Implement authentication using Supabase Auth.
      Set up proper login/logout flows.
      Implement role-based access if applicable.
      Coordinate with both front-end and back-end agents.
      Ensure proper security headers and session management.
      Follow the project's Supabase configuration.
    `.trim();
  }

  private getGeneralInstructions(goal: string): string {
    return `
      Implement: ${goal}
      Follow the project's code conventions.
      Use TypeScript with strict typing.
      Coordinate with both front-end and back-end agents as needed.
      Provide clean, well-documented code.
      Consider performance and best practices.
    `.trim();
  }
}

export const taskDistributor = new TaskDistributor();

export { ModelConfig, ModelProvider };
