import type { FreeCrewModel } from "./models";

export interface AgentOptions {
  role: string;
  goal: string;
  backstory: string;
  llm: FreeCrewModel;
  allow_delegation?: boolean;
  verbose?: boolean;
}

/** Local agent wrapper; every agent must receive an explicitly configured model. */
export class Agent {
  readonly role: string;
  readonly goal: string;
  readonly backstory: string;
  readonly llm: FreeCrewModel;
  readonly allow_delegation: boolean;
  readonly verbose: boolean;

  constructor(options: AgentOptions) {
    this.role = options.role;
    this.goal = options.goal;
    this.backstory = options.backstory;
    this.llm = options.llm;
    this.allow_delegation = options.allow_delegation ?? false;
    this.verbose = options.verbose ?? false;
  }

  async executeTask(task: string): Promise<string> {
    return this.llm.invoke(
      [
        `Role: ${this.role}`,
        `Goal: ${this.goal}`,
        `Background: ${this.backstory}`,
        "Work only from the task and context provided. Do not claim to have edited files or run tools.",
        `Task:\n${task}`,
      ].join("\n\n"),
    );
  }
}
