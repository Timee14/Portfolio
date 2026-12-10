export type ChatRole = 'user' | 'assistant';

export interface AiChatMessage {
  role: ChatRole;
  content: string;
}

export interface AiChatRequest {
  question: string;
  history?: AiChatMessage[];
  sessionId?: string;
}

export interface AiSourceReference {
  id: string;
  title: string;
  category: string;
  url: string;
  retriever?: string;
}

export interface AiStreamEvent {
  event: 'meta' | 'sources' | 'token' | 'done' | 'error';
  data: Record<string, unknown>;
}
