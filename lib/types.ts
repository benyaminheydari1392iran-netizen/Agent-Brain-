// Shared data model for «مغز ایجنت‌ها».
// Every user's brain is split into collections, each stored as its own JSON blob.

export type Access = "read" | "write";
export type Actor = string; // "user" or an agent id

export interface AvatarConfig {
  hair: "short" | "long" | "curly" | "bun" | "bald";
  hairColor: string;
  glasses: "none" | "round" | "square";
  shirt: string;
  skin: string;
}

export interface Profile {
  firstName: string;
  lastName: string;
  age: string;
  job: string;
  avatar: AvatarConfig;
}

export interface Agent {
  id: string;
  name: string;
  key: string;
  access: Access;
  color: string;
  role: string;
  revoked: boolean;
  createdAt: number;
  joinedAt?: number;
  lastSeen?: number;
  lastWrite?: number;
  prevVisit?: number; // lastSeen at the start of the current visit; drives «new since your last visit»
}

export interface Memory {
  id: string;
  by: Actor;
  text: string;
  aboutUser: boolean;
  key?: string; // fact key, used to detect conflicts between agents ("city", "coffee")
  shared?: boolean;
  rejected?: boolean; // user picked another memory as the correct one
  createdAt: number;
  updatedAt?: number;
}

export type TaskStatus = "done" | "doing" | "incomplete" | "todo";

export interface TaskHistory {
  at: number;
  by: Actor;
  note: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  reason?: string;
  progress?: number; // 0..100, used for «ناقص»
  agentId?: string; // responsible agent
  chatId?: string; // chat it came from
  by: Actor;
  history: TaskHistory[];
  createdAt: number;
  updatedAt: number;
}

export interface IdeaLeaf {
  id: string;
  text: string;
  by: Actor;
  at: number;
}

export interface Idea {
  id: string;
  text: string;
  by: Actor;
  status: "suggested" | "seed" | "rejected" | "tasked";
  leaves: IdeaLeaf[];
  taskId?: string;
  createdAt: number;
}

export interface Chat {
  id: string;
  by: Actor;
  title: string;
  summary: string;
  details?: string;
  mood?: string;
  tags: string[];
  relatedId?: string;
  createdAt: number;
}

export interface Mail {
  id: string;
  from: Actor;
  to: Actor; // agent id or "user"
  text: string;
  createdAt: number;
}

export interface CalEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (Gregorian)
  time?: string; // HH:MM
  by: Actor;
  createdAt: number;
}

export interface FileItem {
  id: string;
  url: string;
  title: string;
  by: Actor;
  contentType?: string;
  size?: number;
  pathname?: string; // set when the file lives in our blob store
  createdAt: number;
}

export interface Duty {
  id: string;
  agentId: string; // "all" = every agent
  title: string;
  schedule?: string;
  description?: string;
  createdAt: number;
}

export interface Taste {
  id: string;
  category: string;
  text: string;
  by: Actor;
  accepted: boolean; // user-written tastes are accepted automatically
  createdAt: number;
}

export interface Rule {
  id: string;
  text: string;
  by: Actor;
  approved: boolean;
  createdAt: number;
}

export interface LogEntry {
  id: string;
  agentId: string;
  agentName: string;
  action: "join" | "read" | "write" | "denied";
  detail: string;
  sig?: string; // used to de-duplicate repeated GET writes (link previews / retries)
  at: number;
}

export interface Brain {
  profile: Profile;
  agents: Agent[];
  memories: Memory[];
  tasks: Task[];
  ideas: Idea[];
  chats: Chat[];
  mails: Mail[];
  events: CalEvent[];
  archive: FileItem[];
  exchange: FileItem[];
  duties: Duty[];
  tastes: Taste[];
  rules: Rule[];
  log: LogEntry[];
}

export type CollectionName = keyof Brain;

export const COLLECTIONS: CollectionName[] = [
  "profile", "agents", "memories", "tasks", "ideas", "chats", "mails",
  "events", "archive", "exchange", "duties", "tastes", "rules", "log",
];

export const DEFAULT_AVATAR: AvatarConfig = {
  hair: "short",
  hairColor: "#3b2a20",
  glasses: "none",
  shirt: "#7c5cff",
  skin: "#f6c9a0",
};

export function emptyBrain(): Brain {
  return {
    profile: { firstName: "", lastName: "", age: "", job: "", avatar: { ...DEFAULT_AVATAR } },
    agents: [], memories: [], tasks: [], ideas: [], chats: [], mails: [], events: [],
    archive: [], exchange: [], duties: [], tastes: [], rules: [], log: [],
  };
}
