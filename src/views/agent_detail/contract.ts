/**
 * 技能执行契约（skill_profile.skill_contract）的类型与工具函数。
 * 结构与取值以 g2rain-agent-runtime/docs/CONTRACT_SPEC.md 为准。
 */
import { SideEffect } from '@runtime/console';
import { isWriteOption, type McpToolMetaVo } from '@/views/mcp_tool_profile';

/** 参数契约（tools.<name>.args.<path>） */
export interface ArgContract {
  from?: string;
  const?: unknown;
  when?: string;
  sources?: string[];
  required?: boolean;
  enum?: unknown[];
  missing?: { action?: string; tool?: string; message?: string };
  sensitive?: boolean;
  label?: string;
  /** 参数指向的实体类型，与抽取项 entity.type 同名（如 article） */
  entity?: string;
}

/** 工具契约（tools.<name>） */
export interface ToolContract {
  label?: string;
  sideEffect?: string;
  confirm?: boolean;
  idempotencyKey?: string[];
  args?: Record<string, ArgContract>;
  success?: { path?: string; op?: string; value?: unknown };
  error?: { code?: string; message?: string };
  extracts?: { key?: string; path?: string; fields?: string[]; entity?: Record<string, unknown> }[];
  verify?: { tool?: string; args?: Record<string, unknown> };
}

/** 节点产出（outputs.<name>） */
export interface OutputContract {
  type?: string;
  fields?: string[];
  required?: boolean;
  share?: string;
  sources?: string[];
  hint?: string;
}

/** 节点输入（inputs.<name>） */
export interface InputContract {
  from?: string;
  required?: boolean;
  provider?: string;
}

/** 动作语义来源类型：CONTRACT 取契约自身的 tools；ONTOLOGY 由本体提供 tools */
export const SOURCE_TYPE = { CONTRACT: 'CONTRACT', ONTOLOGY: 'ONTOLOGY' } as const;

/**
 * 动作语义来源，`type` 必填。
 * `type` 为 ONTOLOGY 时动作语义由本体提供；`tools` 的键仍是工具清单。
 */
export interface ContractSource {
  /** 来源类型，见 {@link SOURCE_TYPE} */
  type?: string;
  /** 本体编码；仅 ONTOLOGY */
  ontology?: string;
  /** 工具名 → 用法编码 */
  usages?: Record<string, string>;
}

export interface SkillContract {
  /** 契约格式版本，由 Runtime 校验是否支持 */
  version?: string;
  mode?: string;
  delegatable?: boolean;
  target?: string;
  /** 动作语义来源；必填 */
  source?: ContractSource;
  inputs?: Record<string, InputContract>;
  outputs?: Record<string, OutputContract>;
  tools?: Record<string, ToolContract>;
}

/** 来源为本体时为 true */
export function isOntologySource(contract: SkillContract): boolean {
  return contract.source?.type === SOURCE_TYPE.ONTOLOGY;
}

/** `source.ontology` 去空白后非空则返回，否则 undefined */
export function ontologyOf(contract: SkillContract): string | undefined {
  const value = contract.source?.ontology?.trim();
  return value ? value : undefined;
}

/** 枚举取值（区分大小写），见 CONTRACT_SPEC 第 18 节 */
export const CONTRACT_ENUMS = {
  mode: ['REACT', 'PLAN'],
  sourceType: [SOURCE_TYPE.CONTRACT, SOURCE_TYPE.ONTOLOGY],
  sideEffect: [SideEffect.NONE, SideEffect.WRITE],
  when: ['ALWAYS', 'UNIQUE'],
  sources: ['USER', 'EVIDENCE', 'NODE_OUTPUT', 'SHARED', 'SESSION', 'PRIOR_TASK', 'MODEL', 'CONTRACT', 'PLATFORM'],
  missingAction: ['ASK_USER', 'CALL_TOOL', 'FAIL'],
  successOp: ['EQ', 'NE', 'IN', 'NOT_IN', 'TRUTHY', 'EXISTS'],
  outputType: ['VALUE', 'LIST'],
  outputShare: ['TASK', 'SESSION'],
  fromPrefix: ['inputs.', 'outputs.', 'shared.', 'session.', 'prior.', 'platform.', 'evidence.'],
} as const;

export type ContractParse = { ok: true; contract: SkillContract } | { ok: false; message: string };

/** 解析契约文本；空文本按无效处理（runtime 会丢弃契约为空的技能） */
export function parseContract(text: string | null | undefined): ContractParse {
  if (!text || !text.trim()) return { ok: false, message: 'empty' };
  try {
    const value: unknown = JSON.parse(text);
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return { ok: false, message: 'not-object' };
    return { ok: true, contract: value as SkillContract };
  } catch (error: unknown) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** 工具是否为写操作 */
export function isWriteTool(tool: ToolContract | undefined): boolean {
  return tool?.sideEffect === SideEffect.WRITE;
}

/** 契约 tools 的键；无法解析时返回空数组 */
export function contractToolNames(text: string | null | undefined): string[] {
  const parsed = parseContract(text);
  return parsed.ok ? Object.keys(parsed.contract.tools ?? {}) : [];
}

/** 契约的执行模式，未配置时为 runtime 默认值 REACT */
export function contractMode(text: string | null | undefined): string | undefined {
  const parsed = parseContract(text);
  return parsed.ok ? parsed.contract.mode ?? 'REACT' : undefined;
}

/** inputSchema 的最小结构 */
interface InputSchema {
  properties?: Record<string, { type?: string; description?: string; enum?: unknown[] }>;
  required?: string[];
}

/**
 * 按工具元数据生成契约骨架：sideEffect 按 isWriteOption；
 * 仅 OpenAPI 工具（有 method）预填 success / error，MCP 工具不预填。
 */
export function toolSkeleton(tool: McpToolMetaVo): ToolContract {
  let schema: InputSchema = {};
  try {
    schema = JSON.parse(tool.inputSchema ?? '{}') as InputSchema;
  } catch {
    // 无法解析时生成空参数
  }
  const required = new Set(schema.required ?? []);
  const args: Record<string, ArgContract> = {};
  for (const [name, prop] of Object.entries(schema.properties ?? {})) {
    const path = prop.type === 'array' ? `${name}[]` : name;
    args[path] = {
      sources: ['USER', 'MODEL'],
      ...(required.has(name) ? {} : { required: false }),
      ...(prop.enum ? { enum: prop.enum } : {}),
      ...(prop.description ? { label: prop.description } : {}),
    };
  }
  const skeleton: ToolContract = {
    label: tool.title,
    sideEffect: isWriteOption(tool) ? SideEffect.WRITE : SideEffect.NONE,
    args,
  };
  if (tool.method) {
    skeleton.success = { path: 'status', op: 'EQ', value: 200 };
    skeleton.error = { code: 'errorCode', message: 'errorMessage' };
  }
  return skeleton;
}

/** 序列化契约，统一两个空格缩进 */
export function stringifyContract(contract: SkillContract): string {
  return JSON.stringify(contract, null, 2);
}
