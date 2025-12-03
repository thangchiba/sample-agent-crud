import axios from 'axios';
import type { Product, ProductCreate, ProductUpdate } from '../types/product';
import type { ChatMessage, ChatResponse, AgentCommand, CommandExecutionResponse } from '../types/chat';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productApi = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get('/products/');
    return response.data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  create: async (product: ProductCreate): Promise<Product> => {
    const response = await api.post('/products/', product);
    return response.data;
  },

  update: async (id: number, product: ProductUpdate): Promise<Product> => {
    const response = await api.put(`/products/${id}`, product);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/products/${id}`);
  },
};

export const chatApi = {
  sendMessage: async (
    message: string,
    chatHistory?: ChatMessage[],
    includeProducts: boolean = true
  ): Promise<ChatResponse> => {
    const response = await api.post('/chat/', {
      message,
      chat_history: chatHistory,
      include_products: includeProducts,
    });
    return response.data;
  },

  executeCommand: async (
    command: AgentCommand,
    confirmed: boolean = false
  ): Promise<CommandExecutionResponse> => {
    const response = await api.post('/chat/execute', {
      command,
      confirmed,
    });
    return response.data;
  },
};
