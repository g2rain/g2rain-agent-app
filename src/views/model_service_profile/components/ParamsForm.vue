<template>
  <div class="params-form">
    <div class="params-form__row">
      <el-form-item :label="$t('AGENT_FIELD_MAX_TOKENS', '最大 Token')" class="params-form__half">
        <el-input-number
          v-model="maxTokens"
          :min="1"
          :max="1000000"
          :disabled="disabled"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item :label="$t('AGENT_FIELD_CONTEXT_WINDOW', '上下文窗口')" class="params-form__half">
        <el-input-number
          v-model="contextWindow"
          :min="1"
          :max="10000000"
          :disabled="disabled"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
    </div>
    <el-form-item :label="$t('AGENT_FIELD_EXTRA_BODY', '附加参数')">
      <div class="params-form__extra">
        <div v-for="(row, index) in extraRows" :key="index" class="params-form__extra-row">
          <el-input
            v-model="row.key"
            :disabled="disabled"
            :placeholder="$t('AGENT_PH_EXTRA_KEY', '参数名')"
          />
          <el-input
            v-model="row.value"
            :disabled="disabled"
            :placeholder="$t('AGENT_PH_EXTRA_VALUE', '参数值（可 JSON）')"
          />
          <el-button link type="danger" :disabled="disabled" @click="removeRow(index)">
            {{ $t('G2_BTN_DELETE', '删除') }}
          </el-button>
        </div>
        <el-button :disabled="disabled" @click="addRow">
          {{ $t('AGENT_BTN_ADD_EXTRA', '添加参数') }}
        </el-button>
      </div>
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';

export type ExtraBodyRow = { key: string; value: string };

const props = defineProps<{
  disabled?: boolean;
}>();

const maxTokens = defineModel<number | null | undefined>('maxTokens', { default: undefined });
const contextWindow = defineModel<number | null | undefined>('contextWindow', { default: undefined });
const extraBody = defineModel<Record<string, unknown> | null | undefined>('extraBody', {
  default: undefined,
});

const extraRows = ref<ExtraBodyRow[]>([{ key: '', value: '' }]);
let syncingFromModel = false;

function parseExtraValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return raw;
  }
}

function stringifyExtraValue(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function rowsFromExtraBody(body: Record<string, unknown> | null | undefined): ExtraBodyRow[] {
  if (!body || !Object.keys(body).length) return [{ key: '', value: '' }];
  return Object.entries(body).map(([key, value]) => ({
    key,
    value: stringifyExtraValue(value),
  }));
}

function extraBodyFromRows(rows: ExtraBodyRow[]): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  for (const row of rows) {
    const key = row.key.trim();
    if (!key) continue;
    out[key] = parseExtraValue(row.value);
  }
  return Object.keys(out).length ? out : null;
}

function rowsEqual(a: ExtraBodyRow[], b: ExtraBodyRow[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((row, i) => row.key === b[i].key && row.value === b[i].value);
}

function addRow() {
  extraRows.value.push({ key: '', value: '' });
}

function removeRow(index: number) {
  extraRows.value.splice(index, 1);
  if (!extraRows.value.length) extraRows.value.push({ key: '', value: '' });
}

watch(
  () => extraBody.value,
  (body) => {
    const next = rowsFromExtraBody(body);
    if (rowsEqual(next, extraRows.value)) return;
    syncingFromModel = true;
    extraRows.value = next;
    void nextTick(() => {
      syncingFromModel = false;
    });
  },
  { immediate: true, deep: true },
);

watch(
  extraRows,
  (rows) => {
    if (syncingFromModel || props.disabled) return;
    const next = extraBodyFromRows(rows);
    const current = extraBody.value ?? null;
    if (JSON.stringify(current) === JSON.stringify(next)) return;
    extraBody.value = next;
  },
  { deep: true },
);
</script>

<style scoped>
.params-form {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.params-form__row {
  display: flex;
  gap: 16px;
  width: 100%;
}

.params-form__half {
  flex: 1;
  min-width: 0;
  margin-right: 0 !important;
}

.params-form__extra {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.params-form__extra-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
  gap: 8px;
  align-items: center;
  width: 100%;
}
</style>
