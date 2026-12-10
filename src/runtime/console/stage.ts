/**
 * 拦截环节 → 界面文案。查不到枚举时原样返回。
 *
 * @example
 * toolStageLabel('WRITE_GATE'); // '写闸'
 * toolStageLabel('CUSTOM');     // 'CUSTOM'
 */
import { t } from '@platform/i18n';
import { ToolStage } from './enums';

const TOOL_STAGES: Record<string, [code: string, text: string]> = {
  [ToolStage.WRITE_SCOPE]: ['AGENT_STAGE_WRITE_SCOPE', '写范围'],
  [ToolStage.ARG_POLICY]: ['AGENT_STAGE_ARG_POLICY', '入参策略'],
  [ToolStage.ARG_BINDING]: ['AGENT_STAGE_ARG_BINDING', '入参绑定'],
  [ToolStage.PARAM_CONTRACT]: ['AGENT_STAGE_PARAM_CONTRACT', '参数契约'],
  [ToolStage.GUARD]: ['AGENT_STAGE_GUARD', '附加检查'],
  [ToolStage.FINGERPRINT]: ['AGENT_STAGE_FINGERPRINT', '重复调用检测'],
  [ToolStage.WRITE_GATE]: ['AGENT_STAGE_WRITE_GATE', '写闸'],
  [ToolStage.EVIDENCE]: ['AGENT_STAGE_EVIDENCE', '证据'],
  [ToolStage.RESPONSE_CONTRACT]: ['AGENT_STAGE_RESPONSE_CONTRACT', '响应契约'],
};

/** 拦截环节文案；未知取值原样返回 */
export function toolStageLabel(value: string | null | undefined): string {
  if (!value) return '';
  const entry = TOOL_STAGES[value];
  return entry ? t(entry[0], entry[1]) : value;
}
