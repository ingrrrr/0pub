export interface ChatConfig {
  apiKey: string;
  apiUrl: string;
  model: string;
  systemPrompt: string;
  maxTokens: number;
  temperature: number;
}

export const DEFAULT_CONFIG: Omit<ChatConfig, "apiKey"> = {
  apiUrl: "https://api.openai.com/v1/chat/completions",
  model: "gpt-3.5-turbo",
  systemPrompt: "You are a helpful assistant.",
  maxTokens: 1024,
  temperature: 0.7,
};
