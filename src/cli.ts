#!/usr/bin/env node

import * as readline from "node:readline";
import { ChatSession } from "./chat.js";
import { DEFAULT_CONFIG, type ChatConfig } from "./config.js";

const COLORS = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
};

function printBanner(): void {
  console.log(
    `${COLORS.cyan}${COLORS.bold}
  ╔══════════════════════════════════╗
  ║        0pub AI Chat CLI         ║
  ║     Seu assistente no terminal   ║
  ╚══════════════════════════════════╝${COLORS.reset}
`
  );
}

function printHelp(): void {
  console.log(`${COLORS.yellow}Comandos disponíveis:${COLORS.reset}`);
  console.log(`  ${COLORS.green}/help${COLORS.reset}     - Mostra esta mensagem`);
  console.log(`  ${COLORS.green}/clear${COLORS.reset}    - Limpa o histórico da conversa`);
  console.log(`  ${COLORS.green}/history${COLORS.reset}  - Mostra o histórico da conversa`);
  console.log(`  ${COLORS.green}/model${COLORS.reset}    - Mostra o modelo atual`);
  console.log(`  ${COLORS.green}/exit${COLORS.reset}     - Sai do chat`);
  console.log();
}

function parseArgs(): Partial<ChatConfig> {
  const args = process.argv.slice(2);
  const config: Partial<ChatConfig> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case "--api-key":
        if (next !== undefined) { config.apiKey = next; i++; }
        break;
      case "--api-url":
        if (next !== undefined) { config.apiUrl = next; i++; }
        break;
      case "--model":
        if (next !== undefined) { config.model = next; i++; }
        break;
      case "--system-prompt":
        if (next !== undefined) { config.systemPrompt = next; i++; }
        break;
      case "--max-tokens":
        config.maxTokens = parseInt(next ?? "0", 10);
        i++;
        break;
      case "--temperature":
        config.temperature = parseFloat(next ?? "0");
        i++;
        break;
      case "--help":
        console.log(`
Uso: 0pub-chat [opções]

Opções:
  --api-key <key>          Chave da API (ou use OPENAI_API_KEY env var)
  --api-url <url>          URL da API (padrão: OpenAI)
  --model <model>          Modelo a usar (padrão: gpt-3.5-turbo)
  --system-prompt <text>   Prompt do sistema
  --max-tokens <n>         Máximo de tokens na resposta
  --temperature <n>        Temperatura (0-2)
  --help                   Mostra esta ajuda
`);
        process.exit(0);
    }
  }

  return config;
}

function buildConfig(overrides: Partial<ChatConfig>): ChatConfig {
  const apiKey =
    overrides.apiKey ?? process.env["OPENAI_API_KEY"] ?? "";

  if (!apiKey) {
    console.error(
      `${COLORS.red}Erro: API key não encontrada.${COLORS.reset}`
    );
    console.error(
      `Use --api-key <key> ou defina a variável de ambiente OPENAI_API_KEY.`
    );
    process.exit(1);
  }

  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    apiKey,
  };
}

async function handleCommand(
  command: string,
  session: ChatSession,
  config: ChatConfig
): Promise<boolean> {
  switch (command.trim().toLowerCase()) {
    case "/help":
      printHelp();
      return true;

    case "/clear":
      session.clearHistory();
      console.log(
        `${COLORS.yellow}Histórico limpo.${COLORS.reset}\n`
      );
      return true;

    case "/history": {
      const history = session.getHistory();
      console.log(
        `${COLORS.yellow}Histórico (${history.length} mensagens):${COLORS.reset}`
      );
      for (const msg of history) {
        const color =
          msg.role === "user"
            ? COLORS.green
            : msg.role === "assistant"
              ? COLORS.cyan
              : COLORS.dim;
        console.log(`  ${color}[${msg.role}]${COLORS.reset} ${msg.content}`);
      }
      console.log();
      return true;
    }

    case "/model":
      console.log(
        `${COLORS.yellow}Modelo: ${COLORS.cyan}${config.model}${COLORS.reset}\n`
      );
      return true;

    case "/exit":
      console.log(
        `${COLORS.magenta}Até logo! 👋${COLORS.reset}\n`
      );
      process.exit(0);

    default:
      return false;
  }
}

async function main(): Promise<void> {
  const overrides = parseArgs();
  const config = buildConfig(overrides);
  const session = new ChatSession(config);

  printBanner();
  console.log(
    `${COLORS.dim}Modelo: ${config.model} | Digite /help para comandos${COLORS.reset}\n`
  );

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = (): void => {
    rl.question(
      `${COLORS.green}${COLORS.bold}Você > ${COLORS.reset}`,
      async (input: string) => {
        const trimmed = input.trim();

        if (!trimmed) {
          prompt();
          return;
        }

        if (trimmed.startsWith("/")) {
          const handled = await handleCommand(trimmed, session, config);
          if (handled) {
            prompt();
            return;
          }
        }

        process.stdout.write(
          `${COLORS.dim}Pensando...${COLORS.reset}`
        );

        try {
          const reply = await session.send(trimmed);
          // Clear the "Pensando..." line
          process.stdout.write("\r\x1b[K");
          console.log(
            `${COLORS.cyan}${COLORS.bold}AI > ${COLORS.reset}${reply}\n`
          );
        } catch (error) {
          process.stdout.write("\r\x1b[K");
          const message =
            error instanceof Error ? error.message : String(error);
          console.error(
            `${COLORS.red}Erro: ${message}${COLORS.reset}\n`
          );
        }

        prompt();
      }
    );
  };

  rl.on("close", () => {
    console.log(
      `\n${COLORS.magenta}Até logo! 👋${COLORS.reset}\n`
    );
    process.exit(0);
  });

  prompt();
}

main();
