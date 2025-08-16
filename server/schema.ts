/**
 * Schema do banco de dados para o mini-app cuiatask
 * 
 * Tabelas principais:
 * - conversation: conversas do WhatsApp
 * - message: mensagens individuais
 * - query_log: logs de consultas ao MCP
 * - deputy_cache: cache de dados de deputados
 * 
 * Após alterações, execute: npm run db:generate
 */
import { integer, sqliteTable, text } from "@deco/workers-runtime/drizzle";

// Conversas do WhatsApp
export const conversationTable = sqliteTable("conversation", {
  id: integer("id").primaryKey(),
  wa_phone: text("wa_phone").notNull(), // Número do WhatsApp
  created_at: text("created_at").default("now"),
  updated_at: text("updated_at").default("now"),
});

// Mensagens individuais
export const messageTable = sqliteTable("message", {
  id: integer("id").primaryKey(),
  conversation_id: integer("conversation_id").references(() => conversationTable.id),
  direction: text("direction").notNull(), // "inbound" ou "outbound"
  text: text("text").notNull(), // Texto da mensagem
  json: text("json"), // JSON adicional (metadados, etc.)
  created_at: text("created_at").default("now"),
});

// Log de consultas ao MCP
export const queryLogTable = sqliteTable("query_log", {
  id: integer("id").primaryKey(),
  conversation_id: integer("conversation_id").references(() => conversationTable.id),
  intent: text("intent").notNull(), // Intent detectado pelo NLU
  entities_json: text("entities_json"), // Entidades extraídas em JSON
  tool: text("tool").notNull(), // Tool MCP utilizada
  duration_ms: integer("duration_ms"), // Duração da consulta em ms
  created_at: text("created_at").default("now"),
});

// Cache de dados de deputados
export const deputyCacheTable = sqliteTable("deputy_cache", {
  id: integer("id").primaryKey(),
  deputy_id: integer("deputy_id").notNull().unique(), // ID do deputado na API da Câmara
  json: text("json").notNull(), // Dados do deputado em JSON
  updated_at: text("updated_at").default("now"),
});

// Tabela de exemplo mantida para compatibilidade
export const todosTable = sqliteTable("todos", {
  id: integer("id").primaryKey(),
  title: text("title"),
  completed: integer("completed").default(0),
});
