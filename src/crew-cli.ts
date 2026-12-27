import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { defaultCrew } from "./crews/default-crew";

async function main() {
  const terminal = createInterface({ input: stdin, output: stdout });
  const initialCommand = process.argv.slice(2).join(" ").trim();

  console.log("Outskyz coordinated coding crew is ready. Type a task; use /exit to stop.");
  console.log("Free-only routing: Gemini manager/reviewer, OpenRouter frontend, Groq backend.");
  console.log("Implementation agents return diffs; the coordinator validates and applies workspace patches.");

  try {
    let command = initialCommand;
    while (true) {
      if (!command) command = (await terminal.question("you> ")).trim();
      if (command.toLowerCase() === "/exit" || command.toLowerCase() === "/quit") break;
      if (!command) continue;

      try {
        console.log("\nManager is planning...");
        const result = await defaultCrew.kickoff(command);
        console.log("\nManager plan:\n" + result.plan);

        for (const task of result.tasks) {
          console.log(`\n[${task.agent}] ${task.title}\n${task.response}`);
        }
        console.log("\nCommand complete.\n");
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Crew request failed: ${message}`);
        console.error("No paid-model fallback is configured.\n");
      }

      command = "";
    }
  } finally {
    terminal.close();
  }
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
