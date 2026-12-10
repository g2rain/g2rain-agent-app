<template>
  <el-drawer
    :model-value="visible"
    size="960px"
    :title="$t('AGENT_IMPORT_TITLE', { name: serviceName }, '导入接口 · {name}')"
    destroy-on-close
    @close="emit('close')"
  >
    <el-steps :active="step" finish-status="success" align-center class="openapi-import__steps">
      <el-step :title="$t('AGENT_IMPORT_STEP_SOURCE', '来源')" />
      <el-step :title="$t('AGENT_IMPORT_STEP_SELECT', '选择')" />
      <el-step :title="$t('G2_ACT_CONFIRM', '确认')" />
    </el-steps>

    <div v-show="step === 0" class="openapi-import__pane">
      <el-upload drag :auto-upload="false" :limit="1" accept=".json,.yaml,.yml" :on-change="onFile">
        <div class="el-upload__text">
          {{ fileName || $t('AGENT_IMPORT_DROP', '拖拽文件到此处，或点击选择') }}
        </div>
      </el-upload>
    </div>

    <div v-show="step === 1" class="openapi-import__pane">
      <el-table :data="operations" border row-key="key" @selection-change="onSelect">
        <el-table-column type="selection" width="48" :selectable="selectable" />
        <el-table-column prop="method" :label="$t('AGENT_FIELD_HTTP_METHOD', 'HTTP方法')" width="90" />
        <el-table-column prop="path" :label="$t('AGENT_FIELD_HTTP_PATH', 'HTTP路径')" min-width="200" />
        <el-table-column prop="toolName" :label="$t('AGENT_FIELD_TOOL_NAME', '工具名称')" min-width="220" />
        <el-table-column prop="name" :label="$t('G2_FIELD_TITLE', '标题')" min-width="140" />
        <el-table-column prop="problem" :label="$t('G2_FIELD_QUESTION', '问题')" min-width="160" />
      </el-table>
    </div>

    <div v-show="step === 2" class="openapi-import__pane">
      <el-descriptions :column="1" border>
        <el-descriptions-item :label="$t('AGENT_IMPORT_TARGET_SERVICE', '目标服务')">{{ serviceName }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_IMPORT_SELECTED', '已选')">{{ selected.length }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <el-button @click="emit('close')">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
      <el-button v-if="step > 0" @click="step -= 1">{{ $t('AGENT_IMPORT_PREV', '上一步') }}</el-button>
      <el-button v-if="step < 2" type="primary" :loading="previewing" :disabled="!canNext" @click="next">
        {{ $t('G2_BTN_NEXT', '下一步') }}
      </el-button>
      <el-button v-else type="primary" :loading="submitting" :disabled="selected.length === 0" @click="confirm">
        {{ $t('AGENT_IMPORT_CONFIRM', '确认导入') }}
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { UploadFile } from 'element-plus';
import { ElMessage } from 'element-plus';
import { t } from '@platform/i18n';
import { McpToolProfileApi, type ConvertedOperation } from '../api';

/**
 * 向指定服务导入 OpenAPI 接口；工具名由服务端按规则生成，这里只读展示。
 */
const props = defineProps<{
  visible: boolean;
  serviceId: number;
  serviceName: string;
}>();

const emit = defineEmits<{ close: []; done: [] }>();

type Row = ConvertedOperation & { key: string };

const step = ref(0);
const fileName = ref('');
const documentText = ref('');
const operations = ref<Row[]>([]);
const selected = ref<Row[]>([]);
const previewing = ref(false);
const submitting = ref(false);

const canNext = computed(() => (step.value === 0 ? !!documentText.value : selected.value.length > 0));

watch(
  () => props.visible,
  (visible) => {
    if (!visible) return;
    step.value = 0;
    fileName.value = '';
    documentText.value = '';
    operations.value = [];
    selected.value = [];
  },
);

function onFile(file: UploadFile): void {
  fileName.value = file.name ?? '';
  const raw = file.raw;
  if (!raw) {
    documentText.value = '';
    return;
  }
  void raw.text().then((text) => {
    documentText.value = text;
  });
}

function selectable(row: Row): boolean {
  return !row.problem;
}

function onSelect(value: Row[]): void {
  selected.value = value;
}

async function next(): Promise<void> {
  if (step.value !== 0) {
    step.value += 1;
    return;
  }
  previewing.value = true;
  try {
    const parsed = await McpToolProfileApi.preview({ serviceId: props.serviceId, document: documentText.value });
    operations.value = parsed.map((item, index) => ({ ...item, key: `${item.method || ''}:${item.path || ''}:${index}` }));
    selected.value = [];
    step.value = 1;
  } finally {
    previewing.value = false;
  }
}

async function confirm(): Promise<void> {
  submitting.value = true;
  try {
    const result = await McpToolProfileApi.confirmImport({ serviceId: props.serviceId, operations: selected.value });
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
.openapi-import__steps { margin-bottom: 24px; }
.openapi-import__pane { min-height: 280px; }
</style>
