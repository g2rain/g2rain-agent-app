<template>
  <section v-if="tables.length" class="tables">
    <article v-for="(item, index) in tables" :key="index" class="tables__item">
      <header class="tables__title">{{ item.attachment.title }}</header>
      <pre v-if="!item.table" class="tables__raw">{{ item.attachment.content }}</pre>
      <div v-else class="tables__scroll">
        <table>
          <thead>
            <tr>
              <th v-for="column in item.table.columns" :key="column">{{ column }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, rowIndex) in item.table.rows" :key="rowIndex">
              <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cellText(cell) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="item.table.total > item.table.rows.length" class="tables__note">
          {{ $t('AGENT_CONVERSATION_TABLE_OMITTED', { total: item.table.total, shown: item.table.rows.length }, '共 {total} 行，显示前 {shown} 行') }}
        </p>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ReplyAttachment, TableAttachmentContent } from '../type';

const props = defineProps<{ attachments?: ReplyAttachment[] | null }>();
const tables = computed(() => (props.attachments?.filter((item) => item.type === 'TABLE') ?? [])
  .map((attachment) => ({ attachment, table: tableOf(attachment) })));

function tableOf(attachment: ReplyAttachment): TableAttachmentContent | null {
  try {
    const parsed = JSON.parse(attachment.content) as Partial<TableAttachmentContent>;
    if (!Array.isArray(parsed.columns) || !Array.isArray(parsed.rows) || typeof parsed.total !== 'number') return null;
    return { columns: parsed.columns, rows: parsed.rows, total: parsed.total };
  } catch {
    return null;
  }
}

function cellText(value: unknown): string {
  if (value !== null && typeof value === 'object') return JSON.stringify(value);
  return value == null ? '' : String(value);
}
</script>

<style scoped>
.tables { display: grid; gap: 10px; margin-top: 10px; }
.tables__item { overflow: hidden; border: 1px solid var(--g2-border-color); border-radius: 10px; }
.tables__title { padding: 12px 14px; font-weight: 600; }
.tables__scroll { overflow-x: auto; padding: 0 14px 14px; }
.tables__scroll table { width: max-content; min-width: 100%; border-collapse: collapse; font-size: 14px; }
.tables__scroll th,
.tables__scroll td { padding: 8px 12px; border: 1px solid var(--g2-border-color); white-space: nowrap; }
.tables__scroll th { background: var(--g2-bg-muted); font-weight: 600; }
.tables__note,
.tables__raw { margin: 8px 14px 0; color: var(--g2-text-secondary); font-size: 13px; white-space: pre-wrap; }
</style>
