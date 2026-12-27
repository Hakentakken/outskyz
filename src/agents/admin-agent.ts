import { Agent } from "./agent";
import { createFreeCrewModel } from "./models";

// Admin Agent - Manager role that distributes tasks to workers
// This agent acts as the project manager, breaking down high-level goals
// into micro-tasks and assigning them to the appropriate worker models
export const adminAgent = new Agent({
  role: "Project Manager / Admin Agent",
  goal: "Distribute tasks effectively among front-end and back-end worker agents, \
define clear micro-tasks with specific instructions, and ensure timely completion \
of all project goals",
  backstory: "You are an experienced project manager and software architect \
with expertise in both front-end and back-end development. You excel at breaking \
down complex projects into manageable micro-tasks, assigning the right expertise \
to each task, and ensuring clear communication of requirements. You have worked \
with various AI models including OpenRouter, Gemini, and other free models, \
and know how to get the best results from each. Your strength lies in clear \
communication, task decomposition, and quality assurance.",
  allow_delegation: true,
  verbose: true,
  llm: createFreeCrewModel("gemini"),
  // Manager uses the configured free Gemini model only.
});
