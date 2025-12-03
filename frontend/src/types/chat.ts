export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type FilterTargets = {
  keyword?: string | null;
  category?: string | null;
  status?: string | null;
  min_price?: number | null;
  max_price?: number | null;
  other?: Record<string, unknown> | null;
};

export type CommandTargets = {
  by_id?: number | string | (number | string)[] | null;
  by_filter?: FilterTargets | null;
};

export type CommandData = {
  name?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  category?: string | null;
  status?: string | null;
  sku?: string | null;
  images?: string[] | null;
  tags?: string[] | null;
};

export type AgentCommand = {
  action: 'create' | 'update' | 'delete' | 'bulk_update' | 'bulk_delete';
  targets: CommandTargets;
  data?: CommandData | null;
  reason: string;
};

export type ChatResponse = {
  reply: string;
  mode: 'NO_ACTION' | 'AUTO_EXECUTE' | 'NEED_CONFIRM';
  command?: AgentCommand | null;
};

export type CommandExecutionResponse = {
  success: boolean;
  message: string;
  affected_products?: Array<{
    id: number;
    name: string;
    price: number;
    stock: number;
  }> | null;
};
