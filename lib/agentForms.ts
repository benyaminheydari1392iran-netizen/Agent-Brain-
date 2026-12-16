// Option lists shared by agent-site forms.
import type { Agent, Brain } from "./types";
import { STATUS_LABEL } from "./utils";

export const STATUS_OPTIONS = (["todo", "doing", "incomplete", "done"] as const).map((s) => ({
  value: s,
  label: `${STATUS_LABEL[s]} (${s})`,
}));

export function assigneeOptions(brain: Brain, me: Agent) {
  return [
    { value: "", label: `خودم / me (${me.name})` },
    ...brain.agents.filter((a) => a.id !== me.id && !a.revoked).map((a) => ({ value: a.name, label: a.name })),
  ];
}
