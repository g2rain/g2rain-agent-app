<template>
  <el-drawer
    :model-value="visible"
    size="960px"
    :title="$t('AGENT_MCP_SYNC_TITLE', { name: serviceName }, '同步工具 · {name}')"
    destroy-on-close
    @close="emit('close')"
  >
    <el-skeleton v-if="previewing" :rows="8" animated />
    <el-table v-else :data="operations" border row-key="key" @selection-change="onSelect">
      <el-table-column type="selection" width="48" :selectable="selectable" />
      <el-table-column prop="toolName" :label="$t('AGENT_FIELD_TOOL_NAME', '工具名称')" min-width="200" />
      <el-table-column prop="originName" :label="$t('AGENT_FIELD_ORIGIN_NAME', '原名')" min-width="160" />
      <el-table-column prop="name" :label="$t('G2_FIELD_TITLE', '标题')" min-width="140" />
      <el-table-column :label="$t('AGENT_FIELD_SYNC_STATE', '同步状态')" min-width="160">
        <template #default="{ row }">
          <el-tag :type="syncMeta(row.syncState).tag" size="small">{{ syncMeta(row.syncState).label }}</el-tag>
          <span v-if="row.syncState === SyncState.REMOVED" class="mcp-sync__hint">
            {{ $t('AGENT_MCP_SYNC_REMOVED_HINT', '确认后停用') }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="problem" :label="$t('G2_FIELD_QUESTION', '问题')" min-width="160" />
    </el-table>

    <template #footer>
      <el-button @click="emit('close')">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
      <el-button type="primary" :loading="submitting" :disabled="!canConfirm" @click="confirm">
        {{ $t('AGENT_MCP_SYNC_CONFIRM', '确认同步') }}
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { t } from '@platform/i18n';
import { EMPTY, SyncState } from '@runtime/console';
import { McpToolProfileApi, type ConvertedOperation } from '../api';

/**
 * MCP 服务工具同步：打开即预览，勾选后确认；REMOVED 行不可勾选，确认时由服务端停用。
 */
const props = defineProps<{
  visible: boolean;
  serviceId: number;
  serviceName: string;
}>();

const emit = defineEmits<{ close: []; done: [] }>();

type Row = ConvertedOperation & { key: string };
type TagType = 'success' | 'warning' | 'info' | 'danger';

const SYNC_META: Record<string, { tag: TagType; code: string; text: string }> = {
  [SyncState.NEW]: { tag: 'success', code: 'AGENT_SYNC_STATE_NEW', text: '新增' },
  [SyncState.CHANGED]: { tag: 'warning', code: 'AGENT_SYNC_STATE_CHANGED', text: '有变化' },
  [SyncState.UNCHANGED]: { tag: 'info', code: 'AGENT_SYNC_STATE_UNCHANGED', text: '未变' },
  [SyncState.REMOVED]: { tag: 'danger', code: 'AGENT_SYNC_STATE_REMOVED', text: '已删除' },
};

const operations = ref<Row[]>([]);
const selected = ref<Row[]>([]);
const previewing = ref(false);
const submitting = ref(false);

const hasRemoved = computed(() => operations.value.some((row) => row.syncState === SyncState.REMOVED));
const canConfirm = computed(() => selected.value.length > 0 || hasRemoved.value);

watch(
  () => props.visible,
  (visible) => {
    if (!visible) return;
    selected.value = [];
    operations.value = [];
    void loadPreview();
  },
);

async function loadPreview(): Promise<void> {
  previewing.value = true;
  try {
    const parsed = await McpToolProfileApi.previewMcp(props.serviceId);
    operations.value = parsed.map((item, index) => ({
      ...item,
      key: `${item.originName || item.toolName}:${index}`,
    }));
    selected.value = [];
  } finally {
    previewing.value = false;
  }
}

function selectable(row: Row): boolean {
  return !row.problem && row.syncState !== SyncState.REMOVED;
}

function onSelect(value: Row[]): void {
  selected.value = value;
}

function syncMeta(state: string | null | undefined): { tag: TagType; label: string } {
  const entry = state ? SYNC_META[state] : undefined;
  if (!entry) return { tag: 'info', label: state || EMPTY };
  return { tag: entry.tag, label: t(entry.code, entry.text) };
}

async function confirm(): Promise<void> {
  submitting.value = true;
  try {
    const result = await McpToolProfileApi.confirmMcp({
      serviceId: props.serviceId,
      originNames: selected.value
        .map((row) => row.originName)
        .filter((name): name is string => !!name),
    });
    ElMessage.success(
      t(
        'AGENT_IMPORT_RESULT',
        { created: result.created, updated: result.updated, skipped: result.skipped },
        '新增 {created}，更新 {updated}，跳过 {skipped}',
      ),
    );
    emit('done');
    emit('close');
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.mcp-sync__hint {
  margin-left: 8px;
  color: var(--g2-text-secondary);
  font-size: 12px;
}
</style>
