# Product CRUD Agent - Architecture Documentation

## Overview

This document explains the LangChain-based AI agent system that enables natural language CRUD operations for product management.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                    │
│  ┌─────────────┐    ┌──────────────┐    ┌─────────────────────────┐    │
│  │  App.tsx    │───▶│  ChatPanel   │───▶│  api.ts (chatApi)       │    │
│  │             │    │  Component   │    │  - sendMessage()        │    │
│  │             │    │              │    │  - executeCommand()     │    │
│  └─────────────┘    └──────────────┘    └───────────┬─────────────┘    │
└─────────────────────────────────────────────────────┼───────────────────┘
                                                      │ HTTP POST
                                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              BACKEND                                    │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                      FastAPI Router                              │   │
│  │  POST /api/chat/         - Process chat message                  │   │
│  │  POST /api/chat/execute  - Execute agent command                 │   │
│  └─────────────────────────────┬───────────────────────────────────┘   │
│                                │                                        │
│  ┌─────────────────────────────▼───────────────────────────────────┐   │
│  │                    Agent Service (LangChain)                     │   │
│  │  ┌─────────────┐    ┌──────────────┐    ┌─────────────────┐    │   │
│  │  │ System      │───▶│  ChatOpenAI  │───▶│ JSON Response   │    │   │
│  │  │ Prompt      │    │  (GPT-4o)    │    │ Parser          │    │   │
│  │  └─────────────┘    └──────────────┘    └─────────────────┘    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                │                                        │
│  ┌─────────────────────────────▼───────────────────────────────────┐   │
│  │                    CRUD Operations                               │   │
│  │  crud/product.py  ◀──▶  SQLAlchemy  ◀──▶  PostgreSQL            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### 1. User Sends Chat Message

```
User Input: "Create a product called iPhone with price 999"
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ Frontend: ChatPanel.tsx                                         │
│ - Captures user input                                           │
│ - Calls chatApi.sendMessage(message, chatHistory)               │
│ - Sends POST to /api/chat/ with:                                │
│   {                                                             │
│     "message": "Create a product called iPhone with price 999", │
│     "chat_history": [...previous messages...],                  │
│     "include_products": true                                    │
│   }                                                             │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Backend Processes with LangChain

```
┌─────────────────────────────────────────────────────────────────┐
│ Backend: api/chat.py - process_chat()                           │
│                                                                 │
│ 1. Get current products from DB (for context)                   │
│ 2. Call agent.process_message() with:                           │
│    - User message                                               │
│    - Chat history                                               │
│    - Products context (so LLM knows existing products)          │
└─────────────────────────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ Agent Service: services/agent.py                                │
│                                                                 │
│ 1. Build prompt with:                                           │
│    - System prompt (role, output format, rules)                 │
│    - Chat history (previous conversation)                       │
│    - User message + products context                            │
│                                                                 │
│ 2. Send to GPT-4o via LangChain                                 │
│                                                                 │
│ 3. Parse JSON response from LLM                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3. LLM Returns Structured Response

```json
{
  "reply": "I'll create a new product called 'iPhone' with price $999.",
  "mode": "AUTO_EXECUTE",
  "command": {
    "action": "create",
    "targets": {
      "by_id": null,
      "by_filter": null
    },
    "data": {
      "name": "iPhone",
      "description": null,
      "price": 999,
      "stock": 0
    },
    "reason": "User requested to create a new product with specified name and price"
  }
}
```

### 4. Frontend Handles Response

```
┌─────────────────────────────────────────────────────────────────┐
│ Frontend: ChatPanel.tsx                                         │
│                                                                 │
│ Based on response.mode:                                         │
│                                                                 │
│ - NO_ACTION:     Just display reply (no DB changes)             │
│ - AUTO_EXECUTE:  Automatically call executeCommand()            │
│ - NEED_CONFIRM:  Show confirmation dialog, wait for user        │
└─────────────────────────────────────────────────────────────────┘
```

### 5. Command Execution

```
┌─────────────────────────────────────────────────────────────────┐
│ Frontend calls: chatApi.executeCommand(command)                 │
│ POST /api/chat/execute                                          │
└─────────────────────────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│ Backend: api/chat.py - execute_command()                        │
│                                                                 │
│ Based on command.action:                                        │
│ - "create":      Call product_crud.create_product()             │
│ - "update":      Call product_crud.update_product()             │
│ - "delete":      Call product_crud.delete_product()             │
│ - "bulk_update": Filter products, update each                   │
│ - "bulk_delete": Filter products, delete each                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Components

### Backend Files

| File | Purpose |
|------|---------|
| `app/services/agent.py` | LangChain agent with GPT-4o, system prompt, message processing |
| `app/api/chat.py` | Chat endpoints: `/chat/` and `/chat/execute` |
| `app/schemas/chat.py` | Pydantic models for chat request/response |
| `app/config.py` | Settings including `OPENAI_API_KEY` |

### Frontend Files

| File | Purpose |
|------|---------|
| `src/components/ChatPanel.tsx` | Chat UI, message handling, command execution |
| `src/services/api.ts` | `chatApi` with `sendMessage()` and `executeCommand()` |
| `src/types/chat.ts` | TypeScript types for chat data structures |

---

## Agent Response Format

The LLM must always return valid JSON with this structure:

```typescript
{
  // Human-friendly message (matches user's language)
  "reply": string,

  // Determines how frontend handles the command
  "mode": "NO_ACTION" | "AUTO_EXECUTE" | "NEED_CONFIRM",

  // null if mode is NO_ACTION, otherwise command object
  "command": null | {
    // What operation to perform
    "action": "create" | "update" | "delete" | "bulk_update" | "bulk_delete",

    // Which products to target
    "targets": {
      "by_id": number | number[] | null,      // For specific product(s)
      "by_filter": {                           // For bulk operations
        "keyword": string | null,
        "min_price": number | null,
        "max_price": number | null,
        // ... other filters
      } | null
    },

    // Data for create/update operations
    "data": {
      "name": string | null,
      "description": string | null,
      "price": number | null,
      "stock": number | null
    } | null,

    // Explanation of why this command was generated
    "reason": string
  }
}
```

---

## Mode Decision Rules

| Mode | When to Use | Example |
|------|-------------|---------|
| `NO_ACTION` | User asks questions, greetings, or needs clarification | "What products do you have?" |
| `AUTO_EXECUTE` | Single product operations that are safe | "Create product X", "Update product ID 5" |
| `NEED_CONFIRM` | Bulk operations, deletions, risky changes | "Delete all products", "Update all prices" |

---

## System Prompt Location

The system prompt that defines agent behavior is in:
```
backend/app/services/agent.py
```

Key sections of the prompt:
1. **Role definition** - What the agent does
2. **Output format** - JSON structure requirements
3. **Mode rules** - When to use each mode
4. **Action mapping** - How to map user intent to actions
5. **Field filling** - How to populate command fields

---

## Adding New Features

### Adding a New Product Field

1. **Database Model** (`app/models/product.py`):
   ```python
   category = Column(String(100), nullable=True)
   ```

2. **Pydantic Schemas** (`app/schemas/product.py`):
   ```python
   category: Optional[str] = None
   ```

3. **Chat Schemas** (`app/schemas/chat.py`):
   - Already has `category` in `CommandData`

4. **Execute Command** (`app/api/chat.py`):
   ```python
   if data.category is not None:
       update_fields['category'] = data.category
   ```

5. **System Prompt** (`app/services/agent.py`):
   - Update the product schema section to include new field

### Adding a New Action

1. **Add to system prompt** - Define when to use the action
2. **Add to execute_command()** - Handle the new action type
3. **Update TypeScript types** - Add to `AgentCommand.action` union

---

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@host:5432/db
OPENAI_API_KEY=sk-your-key-here
HOST=0.0.0.0
PORT=8000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api
```

---

## Dependencies

### Backend (Python)
```
langchain==0.3.9
langchain-openai==0.2.10
langchain-core==0.3.21
```

### Frontend (npm)
- No additional dependencies (uses existing axios)

---

## Debugging Tips

1. **Check LLM response**: Add logging in `agent.py`:
   ```python
   print(f"LLM Response: {response.content}")
   ```

2. **Check command execution**: Add logging in `chat.py`:
   ```python
   print(f"Executing: {command.action} with data: {data}")
   ```

3. **Frontend errors**: Check browser console for axios errors

4. **API testing**: Use Swagger UI at `http://localhost:8000/docs`

---

## Future Improvements

- [ ] Add conversation memory persistence (store chat history in DB)
- [ ] Add streaming responses for better UX
- [ ] Add product search/query capabilities
- [ ] Add undo functionality for commands
- [ ] Add audit logging for all operations
- [ ] Add rate limiting for API calls
- [ ] Add authentication for chat endpoint
