/**
 * 工具读写判断：有 method 按 HTTP 方法；MCP（无 method）按 annotations.readOnlyHint。
 */
import type { ToolAnnotations } from './type';

/** 是否为写工具：非 GET，或 MCP 且 readOnlyHint 不为 true */
export function isWriteOption(tool: {
  method?: string | null;
  annotations?: ToolAnnotations | null;
}): boolean {
  if (tool.method) return tool.method.toUpperCase() !== 'GET';
  return tool.annotations?.readOnlyHint !== true;
}
