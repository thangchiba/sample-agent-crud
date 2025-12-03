from pydantic import BaseModel
from typing import Optional, List, Union, Any


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class FilterTargets(BaseModel):
    keyword: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    other: Optional[dict] = None


class CommandTargets(BaseModel):
    by_id: Optional[Union[int, str, List[Union[int, str]]]] = None
    by_filter: Optional[FilterTargets] = None


class CommandData(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    category: Optional[str] = None
    status: Optional[str] = None
    sku: Optional[str] = None
    images: Optional[List[str]] = None
    tags: Optional[List[str]] = None


class AgentCommand(BaseModel):
    action: str  # "create" | "update" | "delete" | "bulk_update" | "bulk_delete"
    targets: CommandTargets
    data: Optional[CommandData] = None
    reason: str


class ChatRequest(BaseModel):
    message: str
    chat_history: Optional[List[ChatMessage]] = None
    include_products: bool = True


class ChatResponse(BaseModel):
    reply: str
    mode: str  # "NO_ACTION" | "AUTO_EXECUTE" | "NEED_CONFIRM"
    command: Optional[AgentCommand] = None


class CommandExecutionRequest(BaseModel):
    command: AgentCommand
    confirmed: bool = False


class CommandExecutionResponse(BaseModel):
    success: bool
    message: str
    affected_products: Optional[List[dict]] = None
