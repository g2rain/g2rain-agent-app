<template>
  <el-drawer
    :model-value="visible"
    size="880px"
    :title="title"
    destroy-on-close
    @close="emit('close')"
  >
    <div v-if="mode === 'detail'" class="tool-drawer__head">
      <template v-if="isOpenApi">
        <span class="tool-drawer__method" :class="`is-${(form.method || '').toLowerCase()}`">{{ form.method }}</span>
        <code class="tool-drawer__path">{{ form.path }}</code>
      </template>
      <el-tag v-else size="small" effect="plain">MCP</el-tag>
      <span class="tool-drawer__headline">{{ form.title }}</span>
    </div>

    <div class="tool-drawer__section">基本信息</div>
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <div class="tool-drawer__grid">
        <el-form-item :label="$t('AGENT_FIELD_TOOL_NAME', '工具名称')">
          <el-input :model-value="form.name" disabled />
        </el-form-item>
        <el-form-item :label="$t('G2_FIELD_TITLE', '标题')" prop="title">
          <el-input v-model="form.title" :disabled="mode === 'detail'" maxlength="128" :placeholder="$t('G2_FIELD_TITLE', '标题')" />
        </el-form-item>
        <el-form-item :label="$t('G2_FIELD_SERVICE_NAME', '服务名称')">
          <el-input :model-value="form.serviceName" disabled />
        </el-form-item>
        <el-form-item v-if="!isOpenApi" :label="$t('AGENT_FIELD_ORIGIN_NAME', '原名')">
          <el-input :model-value="form.originName" disabled />
        </el-form-item>
        <el-form-item v-if="isOpenApi" :label="$t('AGENT_FIELD_HTTP_METHOD', 'HTTP方法')">
          <el-input :model-value="form.method" disabled />
        </el-form-item>
        <el-form-item v-if="isOpenApi" class="tool-drawer__full" :label="$t('AGENT_FIELD_HTTP_PATH', 'HTTP路径')">
          <el-input :model-value="form.path" disabled />
        </el-form-item>
        <el-form-item class="tool-drawer__full" :label="$t('G2_FIELD_DESCRIPTION', '说明')" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            :disabled="mode === 'detail'"
            maxlength="500"
            :placeholder="$t('AGENT_PH_TOOL_DESC_MODEL', '给模型看的说明')"
          />
        </el-form-item>
      </div>
    </el-form>

    <div class="tool-drawer__section">契约</div>
    <el-tabs v-model="tab">
      <el-tab-pane label="inputSchema" name="schema">
        <JsonEditor v-if="mode !== 'detail'" v-model="form.inputSchema" height="320px" />
        <JsonViewer v-else-if="form.inputSchema" :value="form.inputSchema" :collapsed-depth="2" />
        <el-empty v-else :image-size="48" :description="$t('AGENT_EMPTY_INPUT_SCHEMA', '没有 inputSchema')" />
      </el-tab-pane>
      <el-tab-pane v-if="isOpenApi" label="OpenAPI" name="openapi">
        <JsonEditor v-if="mode !== 'detail'" v-model="form.openapiDocument" height="320px" />
        <JsonViewer v-else-if="form.openapiDocument" :value="form.openapiDocument" :collapsed-depth="2" />
        <el-empty v-else :image-size="48" :description="$t('AGENT_EMPTY_OPENAPI', '没有 OpenAPI')" />
      </el-tab-pane>
      <el-tab-pane v-if="!isOpenApi" label="annotations" name="annotations">
        <JsonViewer v-if="form.annotations" :value="form.annotations" :collapsed-depth="2" />
        <el-empty v-else :image-size="48" :description="$t('AGENT_EMPTY_ANNOTATIONS', '没有 annotations')" />
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <el-button @click="emit('close')">{{ mode === 'detail' ? $t('G2_BTN_CLOSE', '关闭') : $t('G2_BTN_CANCEL', '取消') }}</el-button>
      <el-button v-if="mode !== 'detail'" type="primary" :loading="saving" @click="submit">{{ $t('G2_BTN_SAVE', '保存') }}</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, ref, watch } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { t } from '@platform/i18n';
import { JsonViewer } from '@/components';
import { McpToolProfileApi } from '../api';
import type { McpToolProfile, McpToolProfilePayload, ToolAnnotations } from '../type';

const JsonEditor = defineAsyncComponent(() => import('@/components/json-editor').then((m) => m.JsonEditor));

/**
 * 工具详情 / 编辑：工具由导入 / 同步生成；MCP 工具不展示 HTTP 字段与 OpenAPI。
 */
const props = defineProps<{
  visible: boolean;
  mode: 'edit' | 'detail';
  resourceType: string;
  row: McpToolProfile | null;
}>();

const emit = defineEmits<{ close: []; done: [] }>();

const formRef = ref<FormInstance | null>(null);
const tab = ref('schema');
const saving = ref(false);
const form = reactive({
  id: undefined as number | undefined,
  name: '',
  title: '',
  serviceName: '',
  originName: '',
  method: '',
  path: '',
  description: '',
  inputSchema: '{}',
  openapiDocument: '{}',
  annotations: '' as string,
});

const isOpenApi = computed(() => !!form.method);
const title = computed(() => (props.mode === 'edit' ? `编辑工具 · ${form.name}` : form.title || form.name || '工具详情'));

const rules = computed<FormRules>(() =>
  props.mode === 'edit' ? { title: [{ required: true, message: t('G2_PH_TITLE', '请输入标题'), trigger: 'blur' }] } : {},
);

function annotationsText(value: ToolAnnotations | null | undefined): string {
  if (!value) return '';
  return JSON.stringify(value, null, 2);
}

watch(
  () => props.visible,
  (visible) => {
    if (!visible) return;
    tab.value = 'schema';
    const row = props.row;
    form.id = row?.id;
    form.name = row?.name ?? '';
    form.title = row?.title ?? '';
    form.serviceName = row?.serviceName ?? '';
    form.originName = row?.originName ?? '';
    form.method = row?.method ?? '';
    form.path = row?.path ?? '';
    form.description = row?.description ?? '';
    form.inputSchema = row?.inputSchema || '{}';
    form.openapiDocument = row?.openapiDocument || '{}';
    form.annotations = annotationsText(row?.annotations);
    formRef.value?.clearValidate();
  },
);

async function submit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid || form.id == null) return;
  saving.value = true;
  try {
    const payload: McpToolProfilePayload = {
      id: form.id,
      title: form.title,
      description: form.description,
      inputSchema: form.inputSchema,
    };
    if (isOpenApi.value) {
      payload.openapiDocument = form.openapiDocument;
    }
    await McpToolProfileApi.save(props.resourceType, payload);
    ElMessage.success(t('G2_MSG_UPDATE_OK', '更新成功'));
    emit('done');
    emit('close');
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.tool-drawer__head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.tool-drawer__method {
  display: inline-block;
  min-width: 52px;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  border-radius: 3px;
  padding: 1px 6px;
}
.tool-drawer__method.is-get { color: var(--g2-color-primary); background: color-mix(in srgb, var(--g2-color-primary) 10%, transparent); }
.tool-drawer__method.is-post,
.tool-drawer__method.is-put,
.tool-drawer__method.is-patch { color: var(--g2-color-success); background: color-mix(in srgb, var(--g2-color-success) 10%, transparent); }
.tool-drawer__method.is-delete { color: var(--g2-color-danger); background: color-mix(in srgb, var(--g2-color-danger) 10%, transparent); }
.tool-drawer__path { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
.tool-drawer__headline { font-weight: 600; }
.tool-drawer__section { margin: 4px 0 12px; font-weight: 600; }
.tool-drawer__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 16px;
}
.tool-drawer__full { grid-column: 1 / -1; }
</style>
