# 0pub AI Chat CLI

Bot de chat com IA direto no seu terminal. Uma CLI interativa em TypeScript que se conecta a APIs compatíveis com OpenAI.

## Funcionalidades

- Chat interativo no terminal com cores e formatação
- Histórico de conversa mantido durante a sessão
- Suporte a qualquer API compatível com OpenAI (OpenAI, Azure, Ollama, etc.)
- Configurável via argumentos de linha de comando ou variáveis de ambiente
- Comandos internos: `/help`, `/clear`, `/history`, `/model`, `/exit`

## Instalação

```bash
# Clone o repositório
git clone https://github.com/ingrrrr/0pub.git
cd 0pub

# Instale as dependências
npm install

# Compile o projeto
npm run build
```

## Uso

### Com variável de ambiente

```bash
export OPENAI_API_KEY="sua-chave-aqui"
npm start
```

### Com argumento de linha de comando

```bash
npm start -- --api-key "sua-chave-aqui"
```

### Opções

| Opção | Descrição | Padrão |
|-------|-----------|--------|
| `--api-key <key>` | Chave da API | `$OPENAI_API_KEY` |
| `--api-url <url>` | URL da API | `https://api.openai.com/v1/chat/completions` |
| `--model <model>` | Modelo a usar | `gpt-3.5-turbo` |
| `--system-prompt <text>` | Prompt do sistema | `You are a helpful assistant.` |
| `--max-tokens <n>` | Máximo de tokens | `1024` |
| `--temperature <n>` | Temperatura (0-2) | `0.7` |

### Comandos no chat

| Comando | Descrição |
|---------|-----------|
| `/help` | Mostra os comandos disponíveis |
| `/clear` | Limpa o histórico da conversa |
| `/history` | Mostra o histórico da conversa |
| `/model` | Mostra o modelo em uso |
| `/exit` | Sai do chat |

## Desenvolvimento

```bash
# Rodar em modo desenvolvimento
npm run dev

# Verificar tipos
npm run lint

# Compilar
npm run build
```

## Licença

ISC
