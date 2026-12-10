<template>
  <el-drawer :model-value="visible" size="80%" :title="$t('AGENT_TOOL_MANAGE_TITLE', { name: serviceName }, '工具管理 · {name}')" destroy-on-close @close="emit('close')">
    <ToolTable ref="tableRef" :resource-type="resourceType" :service-id="serviceId">
      <template #actions>
        <el-button
          v-if="isMcp"
          type="primary"
          v-permission="'mcp_tool_profile:import'"
          @click="syncOpen = true"
        >
          {{ $t('AGENT_MCP_SYNC_TOOLS', '同步工具') }}
        </el-button>
        <el-button
          v-else
          type="primary"
          v-permission="'mcp_tool_profile:import'"
          @click="importOpen = true"
        >
          {{ $t('AGENT_MCP_SERVICE_IMPORT', '导入接口') }}
        </el-button>
      </template>
    </ToolTable>

    <OpenApiImport
      :visible="importOpen"
      :service-id="serviceId"
      :service-name="serviceName"
      @close="importOpen = false"
      @done="tableRef?.reload()"
    />

    <McpToolSync
      :visible="syncOpen"
      :service-id="serviceId"
      :service-name="serviceName"
      @close="syncOpen = false"
      @done="tableRef?.reload()"
    />
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ServiceProtocol } from '@runtime/console';
import McpToolSync from './McpToolSync.vue';
import OpenApiImport from './OpenApiImport.vue';
import ToolTable from './ToolTable.vue';

/** 扩展 / 租户服务的工具管理：OpenAPI 导入或 MCP 同步 */
const props = defineProps<{
  visible: boolean;
  resourceType: string;
  serviceId: number;
  serviceName: string;
  protocol?: string;
}>();

const emit = defineEmits<{ close: [] }>();

const tableRef = ref<InstanceType<typeof ToolTable> | null>(null);
const importOpen = ref(false);
const syncOpen = ref(false);
const isMcp = computed(() => props.protocol === ServiceProtocol.MCP);
</script>
