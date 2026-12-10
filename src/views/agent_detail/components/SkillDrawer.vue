<template>
  <el-drawer
    :model-value="visible"
    size="90%"
    :with-header="false"
    :before-close="beforeClose"
    class="skill-drawer"
    @close="emit('close')"
  >
    <el-skeleton v-if="loading" :rows="10" animated />
    <div v-else class="skill-drawer__body">
      <header class="skill-drawer__head">
        <div class="skill-drawer__title">
          <h3>{{ form.skillName || $t('AGENT_SKILL_NEW', '新技能') }}</h3>
          <code v-if="form.skillKey">{{ form.skillKey }}</code>
          <el-tag size="small" effect="plain" :type="isPlatform ? 'info' : 'primary'">
            {{ isPlatform ? $t('AGENT_RESOURCE_PLATFORM', '平台') : $t('AGENT_RESOURCE_CUSTOM', '私有') }}
          </el-tag>
        </div>
        <div class="skill-drawer__actions">
          <el-button @click="beforeClose(() => emit('close'))">{{ $t('G2_BTN_CLOSE', '关闭') }}</el-button>
          <el-button v-permission="'skill:edit'" type="primary" :loading="saving" @click="save">{{ $t('G2_BTN_SAVE', '保存') }}</el-button>
        </div>
      </header>

      <el-tabs v-model="tab" class="skill-drawer__tabs">
        <el-tab-pane :label="$t('AGENT_SKILL_TAB_BASIC', '基本信息')" name="basic">
          <el-form :model="form" label-position="top" class="skill-drawer__form">
            <el-form-item :label="$t('AGENT_SKILL_KEY', '技能键')" required>
              <el-input v-model="form.skillKey" maxlength="128" :disabled="!!skillId" />
            </el-form-item>
            <el-form-item :label="$t('G2_FIELD_NAME', '名称')" required>
              <el-input v-model="form.skillName" maxlength="128" />
            </el-form-item>
            <el-form-item :label="$t('AGENT_SKILL_SEMANTIC', '语义描述')" class="skill-drawer__wide">
              <el-input v-model="form.semanticDesc" type="textarea" :rows="4" maxlength="1000" show-word-limit
                :placeholder="$t('AGENT_SKILL_SEMANTIC_HINT', '写清适用什么、不负责什么，供模型选择技能')" />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane :label="$t('AGENT_SKILL_TAB_MANUAL', '操作手册')" name="manual">
          <!-- 隐藏 Tab 里挂 CodeMirror 会量到 0 宽，要点一下才 refresh；进入手册 Tab 再挂载 -->
          <MarkdownEditor
            v-if="tab === 'manual'"
            v-model="manual"
            :locale="locale"
            height="calc(100vh - 220px)"
            mode="split"
          />
        </el-tab-pane>

        <el-tab-pane name="contract">
          <template #label>
            {{ $t('AGENT_SKILL_TAB_CONTRACT', '执行契约') }}
            <span v-if="errorCount" class="skill-drawer__badge">⚠ {{ errorCount }}</span>
          </template>
          <ContractPanel
            v-if="tab === 'contract'"
            :key="String(skillId ?? 'new')"
            v-model="contract"
            :tools="toolMeta"
            :issues="issues"
          />
        </el-tab-pane>

        <el-tab-pane :label="`${$t('AGENT_SKILL_TAB_TOOLS', '工具')} ${toolNames.length}`" name="tools">
          <div class="skill-drawer__tools-bar">
            <span class="skill-drawer__muted">{{ $t('AGENT_SKILL_TOOLS_HINT', '工具清单即执行契约 tools 的键；添加与移除只改编辑中的契约，随保存一起提交') }}</span>
            <el-button v-permission="'skill:edit'" @click="pickerOpen = true">{{ $t('AGENT_SKILL_ADD_TOOL', '添加工具') }}</el-button>
          </div>
          <el-table :data="toolNames" size="small">
            <el-table-column :label="$t('AGENT_TRACE_TOOL', '工具')" min-width="240">
              <template #default="{ row }">
                <code class="skill-drawer__code">{{ row }}</code>
                <span v-if="isWriteName(row)" class="skill-drawer__write">{{ $t('AGENT_TRACE_WRITE', '写') }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('G2_FIELD_TITLE', '标题')" min-width="160">
              <template #default="{ row }">{{ toolMeta.find((m) => m.name === row)?.title ?? EMPTY }}</template>
            </el-table-column>
            <el-table-column :label="$t('G2_FIELD_STATUS', '状态')" min-width="180">
              <template #default="{ row }">
                <StatusDot
                  v-if="toolMeta.some((m) => m.name === row)"
                  tone="success"
                  :label="$t('G2_LBL_NORMAL', '正常')"
                />
                <StatusDot
                  v-else
                  tone="waiting"
                  :label="$t('AGENT_SKILL_TOOL_MISSING', '工具不存在或已停用')"
                />
              </template>
            </el-table-column>
            <el-table-column width="70">
              <template #default="{ row }">
                <el-button link type="danger" @click="removeTool(row)">{{ $t('AGENT_SKILL_REMOVE', '移除') }}</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane
          :label="$t('AGENT_SKILL_TAB_REVISIONS', '修订记录')"
          name="revisions"
          :disabled="!skillId"
        >
          <SkillRevisions
            v-if="tab === 'revisions' && skillId"
            :key="skillId"
            :skill-id="skillId"
            :locale="locale"
            @published="reloadAfterRevision"
          />
        </el-tab-pane>
      </el-tabs>
    </div>

    <ToolPicker
      :visible="pickerOpen"
      :hide-customer="isPlatform"
      :excluded="toolNames"
      :title="$t('AGENT_SKILL_ADD_TOOL', '添加工具')"
      :search-placeholder="$t('AGENT_TOOL_SEARCH', '搜索工具名或标题')"
      :empty-text="$t('AGENT_TOOL_EMPTY', '没有可用的工具')"
      :cancel-text="$t('G2_BTN_CANCEL', '取消')"
      :confirm-text="$t('G2_BTN_ADD', '添加')"
      @confirm="addTools"
      @close="pickerOpen = false"
    />
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { t } from '@platform/i18n';
import { StatusDot } from '@/components';
import { EMPTY, ResourceType } from '@runtime/console';
import { isWriteOption, McpToolProfileApi, ToolPicker, type McpToolMetaVo, type McpToolOptionVo } from '@/views/mcp_tool_profile';
import ContractPanel from './ContractPanel.vue';
import SkillRevisions from './SkillRevisions.vue';
import { AgentDetailApi } from '../api';
import {
  contractToolNames,
  isOntologySource,
  parseContract,
  SOURCE_TYPE,
  stringifyContract,
  toolSkeleton,
} from '../contract';
import { lintContract } from '../contract-lint';
import type { SkillProfilePayload } from '../type';

const MarkdownEditor = defineAsyncComponent(() => import('@/components/markdown').then((m) => m.MarkdownEditor));

/**
 * 技能配置：基本信息、操作手册、执行契约、工具。
 * 工具清单即契约 tools 的键；skillId 为 null 时新建，保存时写入当前 agentId。
 */
const props = defineProps<{
  visible: boolean;
  skillId: number | null;
  agentId: number;
  /** 所属智能体类型；新建技能时写入，后端仍会按智能体再写死 */
  agentResourceType?: string;
  /** 所属智能体的机构；新增技能时带上 */
  organId?: number | null;
  locale: string;
  initialTab?: string;
}>();
const emit = defineEmits<{ close: []; saved: [skillId: number] }>();

const MANUAL_TEMPLATE = '## 目标\n\n## 业务规则\n\n- \n\n## 前置与产出\n\n- ';

const loading = ref(false);
const saving = ref(false);
const tab = ref('basic');
const pickerOpen = ref(false);
const form = ref<SkillProfilePayload>({});
const manual = ref('');
const contract = ref('');
const snapshot = ref('');
const toolMeta = ref<McpToolMetaVo[]>([]);

const isPlatform = computed(() => form.value.resourceType === ResourceType.PLATFORM);

const toolNames = computed(() => contractToolNames(contract.value));
const issues = computed(() => lintContract(contract.value));
const errorCount = computed(() => issues.value.filter((i) => i.severity === 'error').length);
const current = () => JSON.stringify([form.value, manual.value, contract.value]);
const dirty = computed(() => !loading.value && current() !== snapshot.value);

function isWriteName(name: string): boolean {
  const meta = toolMeta.value.find((m) => m.name === name);
  return !!meta && isWriteOption(meta);
}

async function load(): Promise<void> {
  loading.value = true;
  tab.value = props.initialTab ?? 'basic';
  try {
    toolMeta.value = [];
    if (props.skillId) {
      const skill = await AgentDetailApi.skill(props.skillId);
      form.value = skill ? { ...skill } : {};
      manual.value = skill?.skillManual ?? '';
      contract.value = skill?.skillContract ?? '{}';
      await loadMeta();
    } else {
      form.value = {
        agentId: props.agentId,
        organId: props.organId ?? undefined,
        resourceType: props.agentResourceType || ResourceType.CUSTOM,
      };
      manual.value = MANUAL_TEMPLATE;
      contract.value = JSON.stringify(
        { source: { type: SOURCE_TYPE.CONTRACT }, mode: 'REACT', delegatable: false, outputs: {}, tools: {} },
        null,
        2,
      );
    }
  } catch {
    // 请求失败已由 http 层统一提示
  } finally {
    loading.value = false;
    snapshot.value = current();
  }
}

async function reloadAfterRevision(): Promise<void> {
  const currentTab = tab.value;
  await load();
  tab.value = currentTab;
}

watch(
  () => [props.visible, props.skillId] as const,
  ([visible]) => {
    if (visible) void load();
  },
  { immediate: true },
);

async function save(): Promise<void> {
  if (!form.value.skillKey || !form.value.skillName) {
    tab.value = 'basic';
    ElMessage.warning(t('AGENT_SKILL_REQUIRED', '请填写技能键与名称'));
    return;
  }
  if (errorCount.value > 0) {
    tab.value = 'contract';
    ElMessage.warning(t('AGENT_CONTRACT_BLOCKED', '执行契约有错误，修正后才能保存'));
    return;
  }
  saving.value = true;
  try {
    const id = await AgentDetailApi.saveSkill({
      ...form.value,
      agentId: form.value.agentId ?? props.agentId,
      organId: form.value.organId ?? props.organId ?? undefined,
      skillManual: manual.value,
      skillContract: contract.value,
    });
    snapshot.value = current();
    ElMessage.success(t('G2_MSG_SAVE_OK', '保存成功'));
    emit('saved', id);
  } finally {
    saving.value = false;
  }
}

/** 补查尚未取过元数据的工具 */
async function loadMeta(): Promise<void> {
  const known = new Set(toolMeta.value.map((m) => m.name));
  const missing = toolNames.value.filter((name) => !known.has(name));
  if (missing.length === 0) return;
  const metas = await McpToolProfileApi.metas(missing).catch(() => []);
  toolMeta.value = [...toolMeta.value, ...metas];
}

async function addTools(tools: McpToolOptionVo[]): Promise<void> {
  pickerOpen.value = false;
  const parsed = parseContract(contract.value);
  if (!parsed.ok) {
    ElMessage.warning(t('AGENT_LINT_INVALID', '契约不是合法的 JSON 对象'));
    return;
  }
  const names = tools.map((tool) => tool.name);
  const metas = await McpToolProfileApi.metas(names);
  const metaByName = new Map(metas.map((meta) => [meta.name, meta]));
  const nextTools = { ...(parsed.contract.tools ?? {}) };
  const ontology = isOntologySource(parsed.contract);
  for (const tool of tools) {
    if (nextTools[tool.name]) continue;
    const meta = metaByName.get(tool.name);
    nextTools[tool.name] = !ontology && meta ? toolSkeleton(meta) : {};
  }
  contract.value = stringifyContract({ ...parsed.contract, tools: nextTools });
  const known = new Set(toolMeta.value.map((meta) => meta.name));
  toolMeta.value = [...toolMeta.value, ...metas.filter((meta) => !known.has(meta.name))];
}

async function removeTool(name: string): Promise<void> {
  const ok = await ElMessageBox.confirm(
    t('AGENT_SKILL_REMOVE_TOOL_CONFIRM', { name }, '从契约中移除工具 {name}？'),
    t('G2_LBL_TIP', '提示'),
    { type: 'warning' },
  ).then(() => true, () => false);
  if (!ok) return;
  const parsed = parseContract(contract.value);
  if (!parsed.ok) {
    ElMessage.warning(t('AGENT_LINT_INVALID', '契约不是合法的 JSON 对象'));
    return;
  }
  const nextTools = { ...(parsed.contract.tools ?? {}) };
  delete nextTools[name];
  contract.value = stringifyContract({ ...parsed.contract, tools: nextTools });
}

/** 有未保存修改时关闭需确认 */
async function beforeClose(done: () => void): Promise<void> {
  if (!dirty.value) return done();
  const leave = await ElMessageBox.confirm(t('AGENT_UNSAVED_CONFIRM', '有未保存的修改，确定离开吗？'), t('G2_LBL_TIP', '提示'), {
    type: 'warning',
  }).then(() => true, () => false);
  if (leave) done();
}
</script>

<style scoped>
.skill-drawer__body { display: flex; flex-direction: column; height: 100%; }
.skill-drawer__head { display: flex; align-items: center; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--g2-border-color-light); }
.skill-drawer__title { flex: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; min-width: 0; }
.skill-drawer__title h3 { margin: 0; font-size: 18px; color: var(--g2-text-primary); }
.skill-drawer__title code, .skill-drawer__code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; color: var(--g2-text-secondary); }
.skill-drawer__actions { display: flex; align-items: center; gap: 8px; }
.skill-drawer__muted { color: var(--g2-text-secondary); font-size: var(--g2-font-size-sm); }
.skill-drawer__tabs { flex: 1; }
.skill-drawer__form { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; max-width: 880px; }
.skill-drawer__wide { grid-column: 1 / -1; }
.skill-drawer__badge { margin-left: 4px; color: var(--g2-color-danger); font-size: 12px; }
.skill-drawer__tools-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.skill-drawer__write { margin-left: 6px; padding: 0 4px; font-size: 11px; color: var(--g2-color-warning); border: 1px solid var(--g2-color-warning); border-radius: 3px; }
</style>
