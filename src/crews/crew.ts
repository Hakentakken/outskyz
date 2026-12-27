import type { Agent } from "../agents/agent";
import { applyWorkspacePatch, buildWorkspaceContext } from "./workspace";

export type CrewRole =
  | "frontend"
  | "frontend-specialist"
  | "backend"
  | "qa"
  | "optimizer";

export interface CrewTaskResult {
  agent: string;
  title: string;
  response: string;
  changedFiles: string[];
}

export interface CrewRunResult {
  goal: string;
  plan: string;
  tasks: CrewTaskResult[];
}

interface CrewOptions {
  agents: Agent[];
  manager_agent: Agent;
  manager_llm: Agent["llm"];
  roleAssignments: Record<CrewRole, Agent>;
  process?: "hierarchical" | "sequential";
}

interface PlannedTask {
  agent: CrewRole;
  title: string;
  instructions: string;
}

/** Small hierarchical runner for the project's role agents. */
export class Crew {
  readonly agents: Agent[];
  readonly manager_agent: Agent;
  readonly manager_llm: Agent["llm"];
  readonly process: "hierarchical" | "sequential";
  private readonly roleAssignments: Record<CrewRole, Agent>;

  constructor(options: CrewOptions) {
    this.agents = options.agents;
    this.manager_agent = options.manager_agent;
    this.manager_llm = options.manager_llm;
    this.roleAssignments = options.roleAssignments;
    this.process = options.process ?? "hierarchical";
  }

  async kickoff(input: string | { goal?: string }): Promise<CrewRunResult> {
    const goal = typeof input === "string" ? input.trim() : input.goal?.trim();
    if (!goal) throw new Error("Give the crew a non-empty command.");

    const plan = await this.manager_agent.executeTask(this.buildPlanningPrompt(goal));
    const tasks = this.readPlan(plan, goal);
    const results: CrewTaskResult[] = [];
    const changedFiles = new Set<string>();
    const implementationTasks = tasks.filter((task) => task.agent !== "qa");
    const reviewTasks = tasks.filter((task) => task.agent === "qa");

    // Work sequentially so each agent sees current files and free-tier calls stay paced.
    for (const task of implementationTasks.slice(0, 2)) {
      const agent = this.roleAssignments[task.agent];
      try {
        const context = await buildWorkspaceContext(goal, [...changedFiles]);
        const modelResponse = await agent.executeTask(
          this.buildImplementationPrompt(goal, task, context),
        );
        const patchStart = modelResponse.indexOf("diff --git ");
        const summary = patchStart >= 0 ? modelResponse.slice(0, patchStart).trim() : "";
        const files = applyWorkspacePatch(modelResponse);
        files.forEach((file) => changedFiles.add(file));
        results.push({
          agent: agent.role,
          title: task.title,
          response: files.length
            ? `${summary || "The patch was validated and applied."}\nApplied files: ${files.join(", ")}`
            : "No file changes were proposed.",
          changedFiles: files,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        results.push({
          agent: agent.role,
          title: task.title,
          response: `No changes applied: ${message}`,
          changedFiles: [],
        });
      }
    }

    const reviewTasksToRun = reviewTasks.length
      ? reviewTasks.slice(0, 1)
      : changedFiles.size
        ? [{
            agent: "qa" as const,
            title: "Review the applied changes",
            instructions: "Review the changed files for concrete issues. Do not run or claim tests.",
          }]
        : [];
    if (reviewTasksToRun.length) {
      const task = reviewTasksToRun[0];
      const context = await buildWorkspaceContext(goal, [...changedFiles]);
      const review = await this.roleAssignments.qa.executeTask(
        this.buildReviewPrompt(goal, task, [...changedFiles], context),
      );
      results.push({
        agent: this.roleAssignments.qa.role,
        title: task.title,
        response: review,
        changedFiles: [],
      });
    }

    return { goal, plan, tasks: results };
  }

  private buildPlanningPrompt(goal: string): string {
    return `Coordinate up to three focused assignments for this project command.\n\n` +
      `Command: ${goal}\n\n` +
      `Available agent keys: frontend, frontend-specialist, backend, qa, optimizer.\n` +
      `Return only a JSON array. Each item must have string fields "agent", "title", and "instructions". ` +
      `Use only the available keys. Assign UI work to frontend, advanced UI/performance work to frontend-specialist, ` +
      `server/data/auth work to backend, and optimization to optimizer. Use qa for one final review. ` +
      `Keep implementation tasks independent and avoid overlapping files. Limit to two implementation tasks and one QA task. ` +
      `The coordinator provides repository context and can apply validated unified diffs; no shell commands or tests are available. ` +
      `Do not say code was changed or checks were run.`;
  }

  private buildImplementationPrompt(
    goal: string,
    task: PlannedTask,
    context: string,
  ): string {
    return `Project command: ${goal}\n\n` +
      `Your assignment: ${task.title}\n${task.instructions}\n\n` +
      `Propose the actual code changes using only the repository snapshot below. ` +
      `The local coordinator validates and applies your unified diff. You cannot run shell commands or tests. ` +
      `Only modify files shown in the snapshot; do not delete files or edit .env files, credentials, or generated build output. ` +
      `Return either exactly NO_CHANGE, or a concise one-line summary followed by a plain unified git diff beginning with "diff --git a/... b/...". ` +
      `Do not use markdown fences, tool-call markup, or claim you already changed files.\n\n` +
      `Repository snapshot (environment files and secrets are excluded):\n${context}`;
  }

  private buildReviewPrompt(
    goal: string,
    task: PlannedTask,
    changedFiles: string[],
    context: string,
  ): string {
    return `Review the coordinated code changes for this command: ${goal}\n\n` +
      `Review assignment: ${task.title}\n${task.instructions}\n\n` +
      `Files changed by implementation agents: ${changedFiles.join(", ") || "none"}\n\n` +
      `Report only concrete issues or say "No obvious issues found." You cannot edit files, run tools, or claim tests were performed. ` +
      `Keep the review concise.\n\n` +
      `Repository snapshot (environment files and secrets are excluded):\n${context}`;
  }

  private readPlan(response: string, goal: string): PlannedTask[] {
    const start = response.indexOf("[");
    const end = response.lastIndexOf("]");

    if (start >= 0 && end > start) {
      try {
        const decoded: unknown = JSON.parse(response.slice(start, end + 1));
        if (Array.isArray(decoded)) {
          const tasks = decoded.flatMap((entry): PlannedTask[] => {
            if (!entry || typeof entry !== "object") return [];
            const candidate = entry as Record<string, unknown>;
            const agent = String(candidate.agent ?? "").toLowerCase() as CrewRole;
            if (!Object.hasOwn(this.roleAssignments, agent)) return [];

            return [{
              agent,
              title: String(candidate.title ?? "Assigned work"),
              instructions: String(candidate.instructions ?? goal),
            }];
          });
          if (tasks.length) return tasks.slice(0, 3);
        }
      } catch {
        // Use a local role-based assignment if the manager's response is not JSON.
      }
    }

    return this.fallbackPlan(goal);
  }

  private fallbackPlan(goal: string): PlannedTask[] {
    const text = goal.toLowerCase();
    const selected: CrewRole[] = [];
    const add = (role: CrewRole) => {
      if (!selected.includes(role)) selected.push(role);
    };

    if (/front.?end|ui|interface|design|component|page|cursor|mouse|pointer|cloud|hover|visual|interaction/.test(text)) add("frontend");
    if (/advanced|animation|performance|responsive|trail/.test(text)) add("frontend-specialist");
    if (/back.?end|api|database|auth|supabase|server/.test(text)) add("backend");
    if (/test|verify|quality|bug|check/.test(text)) add("qa");
    if (/optim|algorithm|speed|scale/.test(text)) add("optimizer");
    if (!selected.length) add("backend");

    return selected.slice(0, 3).map((agent) => ({
      agent,
      title: `Work on: ${goal.slice(0, 80)}`,
      instructions: goal,
    }));
  }
}
