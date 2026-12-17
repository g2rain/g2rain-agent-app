/**
 * 模型类型 / 协议：选项与回显由 enums.ts 枚举生成。
 */
import { t } from '@platform/i18n';
import { ModelProtocol, ModelType } from './enums';

const MODEL_TYPE_META: Record<ModelType, { code: string; text: string }> = {
  [ModelType.LLM]: { code: 'AGENT_MODEL_TYPE_LLM', text: '大语言模型' },
  [ModelType.VECTOR]: { code: 'AGENT_MODEL_TYPE_VECTOR', text: '向量模型' },
  [ModelType.RERANK]: { code: 'AGENT_MODEL_TYPE_RERANK', text: '重排序模型' },
  [ModelType.IMAGE]: { code: 'AGENT_MODEL_TYPE_IMAGE', text: '图片生成模型' },
  [ModelType.VIDEO]: { code: 'AGENT_MODEL_TYPE_VIDEO', text: '视频生成模型' },
};

const MODEL_PROTOCOL_META: Record<ModelProtocol, { code: string; text: string }> = {
  [ModelProtocol.OPENAI]: { code: 'AGENT_MODEL_PROTOCOL_OPENAI', text: 'OpenAI' },
  [ModelProtocol.ANTHROPIC]: { code: 'AGENT_MODEL_PROTOCOL_ANTHROPIC', text: 'Anthropic' },
  [ModelProtocol.GEMINI]: { code: 'AGENT_MODEL_PROTOCOL_GEMINI', text: 'Gemini' },
  [ModelProtocol.ARK]: { code: 'AGENT_MODEL_PROTOCOL_ARK', text: '火山方舟' },
};

/** 模型类型下拉选项（由枚举生成） */
export function modelTypeOptions(): { value: string; label: string }[] {
  return Object.values(ModelType).map((value) => {
    const meta = MODEL_TYPE_META[value];
    return { value, label: t(meta.code, meta.text) };
  });
}

/** 模型协议下拉选项（由枚举生成） */
export function modelProtocolOptions(): { value: string; label: string }[] {
  return Object.values(ModelProtocol).map((value) => {
    const meta = MODEL_PROTOCOL_META[value];
    return { value, label: t(meta.code, meta.text) };
  });
}

/** 模型类型回显文案 */
export function modelTypeLabel(value?: string | null): string {
  if (!value) return '';
  const meta = MODEL_TYPE_META[value as ModelType];
  return meta ? t(meta.code, meta.text) : value;
}

/** 模型协议回显文案 */
export function modelProtocolLabel(value?: string | null): string {
  if (!value) return '';
  const meta = MODEL_PROTOCOL_META[value as ModelProtocol];
  return meta ? t(meta.code, meta.text) : value;
}
