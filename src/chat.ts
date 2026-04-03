import type { ChatConfig } from "./config.js";
import { sendMessage, type Message } from "./api.js";

export class ChatSession {
  private messages: Message[] = [];
  private config: ChatConfig;

  constructor(config: ChatConfig) {
    this.config = config;
    this.messages.push({
      role: "system",
      content: config.systemPrompt,
    });
  }

  async send(userInput: string): Promise<string> {
    this.messages.push({ role: "user", content: userInput });

    const reply = await sendMessage(this.config, this.messages);

    this.messages.push({ role: "assistant", content: reply });

    return reply;
  }

  getHistory(): Message[] {
    return [...this.messages];
  }

  clearHistory(): void {
    const systemMsg = this.messages[0];
    this.messages = systemMsg ? [systemMsg] : [];
  }
}
