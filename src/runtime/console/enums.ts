/**
 * 控制台使用的业务枚举，取值与后端表结构保持一致（区分大小写）。
 */

/** 任务状态（task_instance.status） */
export enum TaskStatus {
  RUNNING = 'RUNNING',
  SUSPENDED = 'SUSPENDED',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

/** 外部服务接入方式（mcp_external_service.protocol） */
export enum ServiceProtocol {
  OPENAPI = 'OPENAPI',
  MCP = 'MCP',
}

/** MCP 工具同步状态 */
export enum SyncState {
  NEW = 'NEW',
  CHANGED = 'CHANGED',
  UNCHANGED = 'UNCHANGED',
  REMOVED = 'REMOVED',
}

/** 工具拦截环节（tool_block_record.blocked_by） */
export enum ToolStage {
  WRITE_SCOPE = 'WRITE_SCOPE',
  ARG_POLICY = 'ARG_POLICY',
  ARG_BINDING = 'ARG_BINDING',
  PARAM_CONTRACT = 'PARAM_CONTRACT',
  GUARD = 'GUARD',
  FINGERPRINT = 'FINGERPRINT',
  WRITE_GATE = 'WRITE_GATE',
  EVIDENCE = 'EVIDENCE',
  RESPONSE_CONTRACT = 'RESPONSE_CONTRACT',
}

/** 节点状态（task_graph_node.status） */
export enum NodeStatus {
  PENDING = 'PENDING',
  READY = 'READY',
  RUNNING = 'RUNNING',
  WAITING_DELEGATE = 'WAITING_DELEGATE',
  SUSPENDED = 'SUSPENDED',
  DONE = 'DONE',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED',
  CANCELLED = 'CANCELLED',
  TIMEOUT = 'TIMEOUT',
}

/** 工具调用状态（tool_call_record.call_status） */
export enum CallStatus {
  STARTED = 'STARTED',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  TIMEOUT = 'TIMEOUT',
  CANCELLED = 'CANCELLED',
  UNKNOWN = 'UNKNOWN',
  UNKNOWN_PRE_CALL = 'UNKNOWN_PRE_CALL',
}

/** 工具副作用（tool_call_record.side_effect） */
export enum SideEffect {
  NONE = 'NONE',
  WRITE = 'WRITE',
}

/** 边类型（task_graph_edge.edge_type） */
export enum EdgeType {
  NORMAL = 'NORMAL',
  DELEGATE = 'DELEGATE',
}

/** 检查点类型（task_checkpoint.type） */
export enum CheckpointType {
  FOLLOW_UP = 'FOLLOW_UP',
  APPROVAL = 'APPROVAL',
  VERIFY = 'VERIFY',
}

/** 恢复动作（task_resume_record.resume_action） */
export enum ResumeAction {
  REPLY = 'REPLY',
  CONFIRM = 'CONFIRM',
  REJECT = 'REJECT',
  CANCEL = 'CANCEL',
}

/** 消息角色（chat_message.role） */
export enum MessageRole {
  USER = 'USER',
  AGENT = 'AGENT',
}

/** 记录启停状态（各配置表 status） */
export enum RecordStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

/** 资源来源（各配置表 resource_type） */
export enum ResourceType {
  MARKET = 'MARKET',
  CUSTOM = 'CUSTOM',
  PLATFORM = 'PLATFORM',
  NATIVE = 'NATIVE',
  EXTENSION = 'EXTENSION',
  CUSTOMER = 'CUSTOMER',
}

/** 模型类型（model_service_catalog.model_type） */
export enum ModelType {
  LLM = 'LLM',
  VECTOR = 'VECTOR',
  RERANK = 'RERANK',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

/** 模型协议（model_service_catalog.protocol） */
export enum ModelProtocol {
  OPENAI = 'OPENAI',
  ANTHROPIC = 'ANTHROPIC',
  GEMINI = 'GEMINI',
  ARK = 'ARK',
}

/** 任务、节点已结束（不再变化）的状态 */
export const TERMINAL_TASK_STATUSES: ReadonlySet<string> = new Set([
  TaskStatus.SUCCEEDED,
  TaskStatus.FAILED,
  TaskStatus.CANCELLED,
]);
