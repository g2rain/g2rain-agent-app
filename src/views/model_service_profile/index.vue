
<template>
  <div class="model_service_profile-page">
    <el-card class="model_service_profile-page__search" shadow="never">
      <QueryForm ref="queryFormRef" v-model="baseQueryForm" @search="handleSearch">
        <el-form-item :label="$t('G2_FIELD_ORGAN', '所属机构')">
          <OrganSelect v-model="queryForm.organId" />
        </el-form-item>
        <el-form-item :label="$t('G2_FIELD_MODEL_NAME', '模型名称')">
          <el-input v-model="queryForm.modelName" :placeholder="$t('G2_PH_MODEL_NAME', '请输入模型名称')" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item :label="$t('AGENT_FIELD_MODEL_TYPE', '模型类型')">
          <el-select
            v-model="queryForm.modelType"
            :placeholder="$t('AGENT_PH_MODEL_TYPE', '请选择模型类型')"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('AGENT_FIELD_RESOURCE', '来源')">
          <DictSelect
            v-model="queryForm.resourceType"
            usage-code="MODEL_RESOURCE_TYPE"
            :placeholder="$t('AGENT_PH_RESOURCE', '请选择来源')"
            clearable
            width="160px"
          />
        </el-form-item>
        <el-form-item :label="$t('G2_FIELD_STATUS', '状态')">
          <DictSelect
            v-model="queryForm.status"
            usage-code="ENABLE_STATUS"
            :placeholder="$t('G2_PH_STATUS', '请选择状态')"
            clearable
            width="160px"
          />
        </el-form-item>
        <template #actions>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">{{ $t('G2_BTN_QUERY', '查询') }}</el-button>
            <el-button @click="handleReset">{{ $t('G2_BTN_RESET', '重置') }}</el-button>
          </el-form-item>
        </template>
      </QueryForm>
    </el-card>

    <div class="model_service_profile-page__header">
      <div class="model_service_profile-page__title-group">
        <h2>{{ $t('AGENT_TITLE_MODEL_PROFILE', '模型配置') }}</h2>
      </div>
      <div class="model_service_profile-page__actions">
        <el-button type="primary" v-permission="'model_service_profile:add'" @click="openCreate('market')">{{ $t('AGENT_BTN_MARKET', '模型广场') }}</el-button>
        <el-button v-permission="'model_service_profile:add'" @click="openCreate('custom')">{{ $t('AGENT_BTN_PRIVATE', '私有模型') }}</el-button>
      </div>
    </div>

    <SortableTable :data="tableData" border stripe style="width: 100%" :enable-multi-sort="true" @sort-change="handleSortChange">
      <el-table-column prop="id" :label="$t('G2_FIELD_ID', 'ID')" width="100" />
      <el-table-column :label="$t('G2_FIELD_ORGAN', '所属机构')" width="120">
        <template #default="{ row }">
          {{ row.organName || row.organId }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('G2_FIELD_MODEL', '模型')" min-width="350">
        <template #default="{ row }">
          <div>
            {{ row.displayName }}
            <el-tag v-if="row.defaultFlag" size="small" type="success" effect="plain">{{ $t('AGENT_FIELD_DEFAULT', '默认') }}</el-tag>
          </div>
          <div class="model_service_profile-page__meta">
            {{ row.modelName }} · {{ row.provider }} · {{ modelProtocolLabel(row.protocol) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="resourceType" :label="$t('AGENT_FIELD_RESOURCE', '来源')" width="110">
        <template #default="{ row }">
          <el-tag size="small" effect="plain" :type="row.resourceType === 'MARKET' ? 'info' : 'primary'">
            <DictText :value="row.resourceType" usage-code="MODEL_RESOURCE_TYPE" />
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="modelType" :label="$t('G2_FIELD_TYPE', '类型')" width="120">
        <template #default="{ row }">
          {{ modelTypeLabel(row.modelType) }}
        </template>
      </el-table-column>
      <el-table-column prop="contextWindow" :label="$t('AGENT_FIELD_CONTEXT_WINDOW', '上下文窗口')" width="120">
        <template #default="{ row }">{{ row.contextWindow ?? '-' }}</template>
      </el-table-column>
      <el-table-column :label="$t('AGENT_FIELD_CAPABILITIES', '能力')" min-width="220">
        <template #default="{ row }">
          <template v-if="row.modelType === ModelType.LLM">
            <el-tag v-if="row.vision" size="small" effect="plain" class="model_service_profile-page__cap">{{ $t('AGENT_CAP_VISION', '图片') }}</el-tag>
            <el-tag v-if="row.video" size="small" effect="plain" class="model_service_profile-page__cap">{{ $t('AGENT_CAP_VIDEO', '视频') }}</el-tag>
            <el-tag v-if="row.toolCalling" size="small" effect="plain" class="model_service_profile-page__cap">{{ $t('AGENT_CAP_TOOL', '函数') }}</el-tag>
            <el-tag v-if="row.reasoning" size="small" effect="plain" class="model_service_profile-page__cap">{{ $t('AGENT_CAP_REASONING', '推理') }}</el-tag>
            <span v-if="!row.vision && !row.video && !row.toolCalling && !row.reasoning">-</span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="selectable" :label="$t('AGENT_FIELD_SELECTABLE', '对话可选')" width="160">
        <template #default="{ row }">{{ row.selectable ? $t('G2_LBL_YES', '是') : $t('G2_LBL_NO', '否') }}</template>
      </el-table-column>
      <el-table-column prop="status" :label="$t('G2_FIELD_STATUS', '状态')" width="100">
        <template #default="{ row }">
          <StatusSwitch
            v-model="row.status"
            permission="model_service_profile:status_update"
            active-value="ACTIVE"
            inactive-value="INACTIVE"
            usage-code="ENABLE_STATUS"
            :api-method="changeStatus(row)"
            @success="notifyStatusSwitchSuccess"
            @error="(p) => notifyStatusSwitchError(p)"
          />
        </template>
      </el-table-column>
      <TableColumn prop="createTime" :label="$t('G2_FIELD_CREATE_TIME', '创建时间')" width="180" sortable="custom" />
      <TableColumn prop="updateTime" :label="$t('G2_FIELD_UPDATE_TIME', '更新时间')" width="180" sortable="custom" />
      <el-table-column :label="$t('G2_FIELD_ACTION', '操作')" fixed="right" width="280">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="handleView(row)">{{ $t('G2_BTN_DETAIL', '详情') }}</el-button>
          <el-button type="primary" v-permission="'model_service_profile:edit'" link size="small" @click="openEdit(row)">{{ $t('G2_BTN_EDIT', '编辑') }}</el-button>
          <el-button v-if="!row.defaultFlag" type="primary" v-permission="'model_service_profile:default_update'" link size="small" @click="handleDefault(row)">{{ $t('AGENT_BTN_SET_DEFAULT', '设为默认') }}</el-button>
          <el-button type="danger" v-permission="'model_service_profile:delete'" link size="small" @click="handleDelete(row)">{{ $t('G2_BTN_DELETE', '删除') }}</el-button>
        </template>
        <template #header>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span>{{ $t('G2_FIELD_ACTION', '操作') }}</span>
            <SortManagerButton />
          </div>
        </template>
      </el-table-column>
    </SortableTable>

    <div class="model_service_profile-page__pagination">
      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 从广场选择 / 编辑广场来源：先选模型，再配参数 -->
    <el-drawer
      v-model="marketDialogVisible"
      :title="marketDrawerTitle"
      size="720px"
      destroy-on-close
    >
      <div class="model_service_profile-page__drawer">
        <!-- 步骤一：只选模型 -->
        <template v-if="!isEdit && marketStep === 'pick'">
          <div class="model_service_profile-page__pick-bar">
            <el-select
              v-model="pickType"
              :placeholder="$t('AGENT_FIELD_MODEL_TYPE', '模型类型')"
              clearable
              class="model_service_profile-page__pick-type"
              @change="onPickFilterChange"
              @clear="onPickFilterChange"
            >
              <el-option
                v-for="item in typeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-input
              v-model="pickKeyword"
              clearable
              class="model_service_profile-page__pick-search"
              :placeholder="$t('AGENT_PH_SEARCH_MODEL', '搜索模型名')"
              @change="onPickFilterChange"
              @clear="onPickFilterChange"
            />
          </div>
          <el-radio-group
            v-model="selectedCatalogId"
            v-loading="pickLoading"
            class="model_service_profile-page__pick"
            @change="onPickSelect"
          >
            <el-radio
              v-for="item in market"
              :key="item.id"
              :value="item.id"
              :disabled="configuredIds.has(item.id)"
              class="model_service_profile-page__pick-item"
            >
              <div class="model_service_profile-page__pick-main">
                <span>{{ item.modelName }}</span>
                <span class="model_service_profile-page__meta">
                  {{ item.provider }} · {{ modelTypeLabel(item.modelType) }}
                </span>
              </div>
              <el-tag
                size="small"
                :type="configuredIds.has(item.id) ? 'info' : 'success'"
                effect="plain"
                class="model_service_profile-page__pick-status"
              >
                {{ configuredIds.has(item.id) ? $t('G2_LBL_CONFIGURED', '已配置') : $t('G2_LBL_UNCONFIGURED', '未配置') }}
              </el-tag>
            </el-radio>
          </el-radio-group>
          <div class="model_service_profile-page__pick-pager">
            <el-pagination
              v-model:current-page="pickPagination.pageNum"
              v-model:page-size="pickPagination.pageSize"
              :total="pickPagination.total"
              layout="total, prev, pager, next"
              small
              @current-change="loadMarketPage"
              @size-change="onPickPageSizeChange"
            />
          </div>
        </template>

        <!-- 步骤二 / 编辑：已选模型摘要 + 参数（一屏看完） -->
        <template v-else>
          <div class="model_service_profile-page__picked">
            <div>
              <div class="model_service_profile-page__picked-name">
                {{ isEdit ? editRow?.modelName : selectedMarket?.modelName }}
              </div>
              <div class="model_service_profile-page__meta">
                <template v-if="isEdit">
                  {{ optionLabel(RESOURCE_OPTIONS, editRow?.resourceType) }}
                  · {{ modelTypeLabel(editRow?.modelType) }}
                </template>
                <template v-else>
                  {{ selectedMarket?.provider }}
                  · {{ modelTypeLabel(selectedMarket?.modelType) }}
                </template>
              </div>
            </div>
            <el-button v-if="!isEdit" link type="primary" @click="marketStep = 'pick'">{{ $t('AGENT_BTN_RESELECT', '重选') }}</el-button>
          </div>
          <el-form label-width="140px">
            <el-form-item v-if="!isEdit || formOrganId != null" :label="$t('G2_FIELD_ORGAN', '所属机构')" required>
              <OrganSelect v-model="formOrganId" :disabled="isEdit" width="100%" />
            </el-form-item>
            <el-form-item :label="$t('AGENT_FIELD_DISPLAY_NAME', '展示名称')" required>
              <el-input v-model="profile.displayName" maxlength="64" :placeholder="$t('AGENT_PH_DISPLAY_NAME', '对话中展示的名称')" />
            </el-form-item>
            <el-form-item v-if="currentModelType === ModelType.LLM" :label="$t('AGENT_FIELD_SELECTABLE', '对话可选')">
              <el-switch v-model="profile.selectable" />
            </el-form-item>
            <h4>{{ $t('AGENT_SECTION_PARAMS', '参数') }}</h4>
            <ParamsForm
              v-model:max-tokens="params.maxTokens"
              v-model:context-window="params.contextWindow"
              v-model:extra-body="params.extraBody"
            />
          </el-form>
        </template>
      </div>
      <template #footer>
        <el-button @click="marketDialogVisible = false">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
        <el-button v-if="!isEdit && marketStep === 'params'" @click="marketStep = 'pick'">{{ $t('AGENT_IMPORT_PREV', '上一步') }}</el-button>
        <el-button
          v-if="!isEdit && marketStep === 'pick'"
          type="primary"
          :disabled="!selectedCatalogId || configuredIds.has(Number(selectedCatalogId))"
          @click="goMarketParams"
        >
          {{ $t('G2_BTN_NEXT', '下一步') }}
        </el-button>
        <el-button
          v-else
          type="primary"
          :loading="saving"
          @click="submitMarket"
        >
          {{ $t('G2_BTN_SAVE', '保存') }}
        </el-button>
      </template>
    </el-drawer>

    <!-- 私有模型 -->
    <el-drawer
      v-model="customDialogVisible"
      :title="isEdit ? $t('AGENT_PRIVATE_DLG_EDIT', '编辑私有模型') : $t('AGENT_PRIVATE_DLG_ADD', '接入私有模型')"
      size="720px"
      destroy-on-close
    >
      <div class="model_service_profile-page__drawer">
        <el-form ref="customFormRef" :model="custom" :rules="customRules" label-width="150px">
          <el-form-item v-if="!isEdit || formOrganId != null" :label="$t('G2_FIELD_ORGAN', '所属机构')" required>
            <OrganSelect v-model="formOrganId" :disabled="isEdit" width="100%" />
          </el-form-item>
          <h4>{{ $t('G2_FIELD_MODEL', '模型') }}</h4>
          <el-form-item :label="$t('G2_FIELD_MODEL_NAME', '模型名称')" prop="modelName">
            <el-input v-model="custom.modelName" :placeholder="$t('G2_PH_MODEL_NAME', '请输入模型名称')" />
          </el-form-item>
          <el-form-item :label="$t('AGENT_FIELD_DISPLAY_NAME', '展示名称')" prop="displayName">
            <el-input v-model="profile.displayName" maxlength="64" :placeholder="$t('AGENT_PH_DISPLAY_NAME', '对话中展示的名称')" />
          </el-form-item>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item :label="$t('AGENT_FIELD_MODEL_TYPE', '模型类型')" prop="modelType">
                <el-select v-model="custom.modelType" style="width: 100%" @change="onCustomModelTypeChange">
                  <el-option
                    v-for="item in typeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('AGENT_FIELD_PROVIDER', '供应商')" prop="provider">
                <el-input v-model="custom.provider" :placeholder="$t('AGENT_PH_PROVIDER', '请输入供应商')" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item v-if="custom.modelType === ModelType.LLM" :label="$t('AGENT_FIELD_SELECTABLE', '对话可选')">
            <el-switch v-model="profile.selectable" />
          </el-form-item>
          <h4>{{ $t('AGENT_SECTION_CONN', '连接') }}</h4>
          <el-form-item :label="$t('AGENT_FIELD_PROTOCOL', '协议')" prop="protocol">
            <el-select v-model="custom.protocol" :placeholder="$t('AGENT_PH_PROTOCOL', '请选择协议')" style="width: 100%">
              <el-option
                v-for="item in protocolOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('AGENT_FIELD_ENDPOINT', '服务地址')" prop="baseUrl">
            <el-input v-model="custom.baseUrl" :placeholder="$t('AGENT_PH_ENDPOINT', '请输入服务地址')" />
          </el-form-item>
          <el-form-item :label="$t('AGENT_FIELD_API_KEY', '访问密钥')" prop="apiKey">
            <el-input
              v-model="custom.apiKey"
              type="password"
              show-password
              :placeholder="isEdit && custom.apiKeyConfigured ? $t('AGENT_PH_API_KEY_KEEP', '已配置，留空表示不修改') : $t('AGENT_PH_API_KEY', '请输入访问密钥')"
            />
          </el-form-item>
          <el-form-item :label="$t('G2_FIELD_DESCRIPTION', '说明')" prop="description">
            <el-input v-model="custom.description" type="textarea" :rows="1" :placeholder="$t('AGENT_PH_DESCRIPTION', '请输入说明')" />
          </el-form-item>
          <template v-if="custom.modelType === ModelType.LLM">
            <h4>{{ $t('AGENT_SECTION_CAPABILITIES', '能力') }}</h4>
            <CapabilitiesForm
              v-model:vision="custom.vision"
              v-model:video="custom.video"
              v-model:tool-calling="custom.toolCalling"
              v-model:reasoning="custom.reasoning"
              :model-type="custom.modelType"
            />
          </template>
          <h4>{{ $t('AGENT_SECTION_PARAMS', '参数') }}</h4>
          <ParamsForm
            v-model:max-tokens="params.maxTokens"
            v-model:context-window="params.contextWindow"
            v-model:extra-body="params.extraBody"
          />
        </el-form>
      </div>
      <template #footer>
        <el-button @click="customDialogVisible = false">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
        <el-button type="primary" :loading="saving" @click="submitCustom">{{ $t('G2_BTN_SAVE', '保存') }}</el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="detailDialogVisible" :title="$t('AGENT_PROFILE_DETAIL', '模型配置明细')" width="560px">
      <el-descriptions :column="1" border>
        <el-descriptions-item :label="$t('G2_FIELD_ID', 'ID')">{{ currentRow?.id }}</el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_ORGAN', '所属机构')">{{ currentRow?.organName || currentRow?.organId }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_DISPLAY_NAME', '展示名称')">{{ currentRow?.displayName }}</el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_MODEL_NAME', '模型名称')">{{ currentRow?.modelName }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_SELECTABLE', '对话可选')">{{ currentRow?.selectable ? $t('G2_LBL_YES', '是') : $t('G2_LBL_NO', '否') }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_DEFAULT', '默认')">{{ currentRow?.defaultFlag ? $t('G2_LBL_YES', '是') : $t('G2_LBL_NO', '否') }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_RESOURCE', '来源')">
          <DictText :value="currentRow?.resourceType" usage-code="MODEL_RESOURCE_TYPE" />
        </el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_TYPE', '类型')">
          {{ modelTypeLabel(currentRow?.modelType) }}
        </el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_PROVIDER', '供应商')">{{ currentRow?.provider }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_PROTOCOL', '协议')">
          {{ modelProtocolLabel(currentRow?.protocol) }}
        </el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_ENDPOINT', '服务地址')">{{ currentRow?.baseUrl }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_API_KEY', '访问密钥')">{{ currentRow?.apiKeyConfigured ? $t('G2_LBL_CONFIGURED', '已配置') : $t('G2_LBL_UNCONFIGURED', '未配置') }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_MAX_TOKENS', '最大 Token')">{{ currentRow?.maxTokens ?? '-' }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_CONTEXT_WINDOW', '上下文窗口')">{{ currentRow?.contextWindow ?? '-' }}</el-descriptions-item>
        <el-descriptions-item :label="$t('AGENT_FIELD_EXTRA_BODY', '附加参数')">
          <code v-if="currentRow?.extraBody && Object.keys(currentRow.extraBody).length">{{ JSON.stringify(currentRow.extraBody) }}</code>
          <span v-else>-</span>
        </el-descriptions-item>
        <template v-if="currentRow?.modelType === ModelType.LLM">
          <el-descriptions-item :label="$t('AGENT_FIELD_VISION', '支持图片')">{{ boolLabel(currentRow?.vision) }}</el-descriptions-item>
          <el-descriptions-item :label="$t('AGENT_FIELD_VIDEO_CAP', '支持视频')">{{ boolLabel(currentRow?.video) }}</el-descriptions-item>
          <el-descriptions-item :label="$t('AGENT_FIELD_TOOL_CALLING', '支持函数调用')">{{ boolLabel(currentRow?.toolCalling) }}</el-descriptions-item>
          <el-descriptions-item :label="$t('AGENT_FIELD_REASONING', '推理模型')">{{ boolLabel(currentRow?.reasoning) }}</el-descriptions-item>
        </template>
        <el-descriptions-item :label="$t('G2_FIELD_STATUS', '状态')">
          <DictText :value="currentRow?.status" usage-code="ENABLE_STATUS" />
        </el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_DESCRIPTION', '说明')">{{ currentRow?.description }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button type="primary" @click="detailDialogVisible = false">{{ $t('G2_BTN_CLOSE', '关闭') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { t } from '@platform/i18n';
import type { BaseSelectListDto, PageSelectListDto } from '@platform/types/api.type';
import { SortableTable, TableColumn, SortManagerButton, QueryForm } from '@g2rain/ui';
import { OrganSelect, DictSelect, DictText, StatusSwitch } from '@g2rain/ui/platform';
import {
  ModelType,
  modelProtocolLabel,
  modelProtocolOptions,
  modelTypeLabel,
  modelTypeOptions,
} from '@runtime/console';
import { notifyStatusSwitchSuccess, notifyStatusSwitchError } from '@/components';
import ParamsForm from './components/ParamsForm.vue';
import CapabilitiesForm from './components/CapabilitiesForm.vue';
import { ModelServiceProfileApi } from './api';
import type {
  MarketCatalogOption,
  ModelServiceProfile,
  ModelServiceProfilePayload,
  ModelServiceProfileQuery,
} from './type';

type EnumOption = { value: string; label: string };

const typeOptions = modelTypeOptions();
const protocolOptions = modelProtocolOptions();

const RESOURCE_OPTIONS: EnumOption[] = [
  { value: 'MARKET', label: '模型广场' },
  { value: 'CUSTOM', label: '私有模型' },
];

const optionLabel = (options: EnumOption[], value?: string | null): string => {
  if (!value) return '';
  return options.find((item) => item.value === value)?.label ?? value;
};

const boolLabel = (value?: boolean | null): string => {
  if (value === true) return t('G2_LBL_YES', '是');
  if (value === false) return t('G2_LBL_NO', '否');
  return '-';
};

const queryFormRef = ref<InstanceType<typeof QueryForm> | null>(null);
const customFormRef = ref<FormInstance | null>(null);

const baseQueryForm = ref<BaseSelectListDto>({
  id: undefined,
  createTime: undefined,
  updateTime: undefined,
  sorts: undefined,
});

const queryForm = reactive({
  organId: undefined as number | null | undefined,
  modelName: '',
  modelType: '',
  resourceType: '',
  status: '',
});

/** 新增/编辑抽屉的机构（编辑时只读展示） */
const formOrganId = ref<number | null | undefined>(undefined);

const pagination = reactive({ pageNum: 1, pageSize: 10, total: 0 });
const tableData = ref<ModelServiceProfile[]>([]);

const marketDialogVisible = ref(false);
const customDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const isEdit = ref(false);
const saving = ref(false);
const currentRow = ref<ModelServiceProfile | null>(null);
const editRow = ref<ModelServiceProfile | null>(null);

const market = ref<MarketCatalogOption[]>([]);
const configuredIds = ref(new Set<number>());
const pickType = ref('');
const pickKeyword = ref('');
const selectedCatalogId = ref<number | undefined>(undefined);
const selectedMarket = ref<MarketCatalogOption | null>(null);
const marketStep = ref<'pick' | 'params'>('pick');
const pickPagination = reactive({ pageNum: 1, pageSize: 7, total: 0 });
const pickLoading = ref(false);

const marketDrawerTitle = computed(() => {
  if (isEdit.value) return t('AGENT_PROFILE_DLG_EDIT', '编辑模型配置');
  return marketStep.value === 'pick'
    ? t('AGENT_PROFILE_DLG_PICK', '选择广场模型')
    : t('AGENT_PROFILE_DLG_PARAMS', '配置参数');
});

const params = reactive<{
  maxTokens: number | null | undefined;
  contextWindow: number | null | undefined;
  extraBody: Record<string, unknown> | null | undefined;
}>({
  maxTokens: undefined,
  contextWindow: undefined,
  extraBody: null,
});
/** 广场 / 私有共用的展示字段 */
const profile = reactive({ displayName: '', selectable: true });
const custom = reactive({
  catalogId: undefined as number | undefined,
  modelName: '',
  modelType: ModelType.LLM as string,
  provider: '',
  protocol: 'OPENAI',
  baseUrl: '',
  apiKey: '',
  apiKeyConfigured: false,
  description: '',
  vision: undefined as boolean | null | undefined,
  video: undefined as boolean | null | undefined,
  toolCalling: undefined as boolean | null | undefined,
  reasoning: undefined as boolean | null | undefined,
});

const capabilityRequired = (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
  if (custom.modelType !== ModelType.LLM) {
    callback();
    return;
  }
  if (value === true || value === false) {
    callback();
    return;
  }
  callback(new Error(t('AGENT_PH_CAPABILITY', '请选择是或否')));
};

const customRules: FormRules = {
  modelName: [{ required: true, message: t('G2_PH_MODEL_NAME', '请输入模型名称'), trigger: 'blur' }],
  displayName: [
    {
      required: true,
      trigger: 'blur',
      validator: (_rule, _value, callback) =>
        profile.displayName.trim()
          ? callback()
          : callback(new Error(t('AGENT_PH_DISPLAY_NAME', '请输入展示名称'))),
    },
  ],
  modelType: [{ required: true, message: t('AGENT_PH_MODEL_TYPE', '请选择模型类型'), trigger: 'change' }],
  provider: [{ required: true, message: t('AGENT_PH_PROVIDER', '请输入供应商'), trigger: 'blur' }],
  protocol: [{ required: true, message: t('AGENT_PH_PROTOCOL', '请选择协议'), trigger: 'change' }],
  baseUrl: [{ required: true, message: t('AGENT_PH_ENDPOINT', '请输入服务地址'), trigger: 'blur' }],
  vision: [{ validator: capabilityRequired, trigger: 'change' }],
  video: [{ validator: capabilityRequired, trigger: 'change' }],
  toolCalling: [{ validator: capabilityRequired, trigger: 'change' }],
  reasoning: [{ validator: capabilityRequired, trigger: 'change' }],
};

const onCustomModelTypeChange = () => {
  if (custom.modelType !== ModelType.LLM) {
    custom.vision = undefined;
    custom.video = undefined;
    custom.toolCalling = undefined;
    custom.reasoning = undefined;
    customFormRef.value?.clearValidate(['vision', 'video', 'toolCalling', 'reasoning']);
  }
};

const currentModelType = computed(() => {
  if (isEdit.value && editRow.value) return editRow.value.modelType || 'LLM';
  return selectedMarket.value?.modelType || 'LLM';
});

const loadConfiguredIds = async () => {
  const page = await ModelServiceProfileApi.page({
    pageNum: 1,
    pageSize: 500,
  } as PageSelectListDto & ModelServiceProfileQuery);
  configuredIds.value = new Set(page.records.map((r) => r.catalogId));
};

const loadMarketPage = async () => {
  pickLoading.value = true;
  try {
    const pageData = await ModelServiceProfileApi.marketCatalogPage({
      pageNum: pickPagination.pageNum,
      pageSize: pickPagination.pageSize,
      modelType: pickType.value || undefined,
      modelName: pickKeyword.value.trim() || undefined,
    });
    market.value = pageData.records || [];
    pickPagination.total = pageData.total || 0;
  } catch {
    // 请求失败已由 http 层统一提示
  } finally {
    pickLoading.value = false;
  }
};

const onPickFilterChange = () => {
  pickPagination.pageNum = 1;
  void loadMarketPage();
};

const onPickPageSizeChange = () => {
  pickPagination.pageNum = 1;
  void loadMarketPage();
};

const onPickSelect = (id: number | string | undefined) => {
  const catalogId = typeof id === 'number' ? id : Number(id);
  selectedMarket.value = market.value.find((item) => item.id === catalogId) || null;
};

const goMarketParams = () => {
  if (!selectedCatalogId.value || !selectedMarket.value) {
    ElMessage.warning(t('AGENT_WARN_PICK_MARKET', '请先选择广场模型'));
    return;
  }
  if (configuredIds.value.has(selectedCatalogId.value)) {
    ElMessage.warning(t('AGENT_WARN_ALREADY_CONFIGURED', '该模型已配置'));
    return;
  }
  if (!profile.displayName.trim()) profile.displayName = selectedMarket.value.modelName;
  marketStep.value = 'params';
};

const loadData = async () => {
  try {
    const query = Object.fromEntries(
      Object.entries({ ...baseQueryForm.value, ...queryForm }).filter(([_, v]) => (v ?? '') !== '' && [v].flat().length),
    ) as ModelServiceProfileQuery;
    const pageData = await ModelServiceProfileApi.page({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...query,
    } as PageSelectListDto & ModelServiceProfileQuery);
    tableData.value = pageData.records;
    pagination.total = pageData.total;
    configuredIds.value = new Set(pageData.records.map((r) => r.catalogId));
  } catch {
    // 请求失败已由 http 层统一提示
  }
};

const handleSortChange = (paramsMap: Record<string, string>) => {
  queryFormRef.value?.updateSorts(paramsMap);
};

const handleSearch = () => {
  pagination.pageNum = 1;
  void loadData();
};

const handleReset = () => {
  baseQueryForm.value.id = undefined;
  baseQueryForm.value.createTime = undefined;
  baseQueryForm.value.updateTime = undefined;
  queryForm.organId = undefined;
  queryForm.modelName = '';
  queryForm.modelType = '';
  queryForm.resourceType = '';
  queryForm.status = '';
  pagination.pageNum = 1;
  void loadData();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.pageNum = 1;
  void loadData();
};

const handlePageChange = (page: number) => {
  pagination.pageNum = page;
  void loadData();
};

const resetParams = () => {
  Object.assign(params, { maxTokens: undefined, contextWindow: undefined, extraBody: null });
};

const resetCapabilities = () => {
  custom.vision = undefined;
  custom.video = undefined;
  custom.toolCalling = undefined;
  custom.reasoning = undefined;
};

const openCreate = async (mode: 'market' | 'custom') => {
  isEdit.value = false;
  editRow.value = null;
  formOrganId.value = undefined;
  resetParams();
  Object.assign(profile, { displayName: '', selectable: true });
  if (mode === 'market') {
    selectedCatalogId.value = undefined;
    selectedMarket.value = null;
    marketStep.value = 'pick';
    pickType.value = '';
    pickKeyword.value = '';
    pickPagination.pageNum = 1;
    pickPagination.pageSize = 7;
    await loadConfiguredIds();
    await loadMarketPage();
    marketDialogVisible.value = true;
  } else {
    Object.assign(custom, {
      catalogId: undefined,
      modelName: '',
      modelType: ModelType.LLM,
      provider: '',
      protocol: 'OPENAI',
      baseUrl: '',
      apiKey: '',
      apiKeyConfigured: false,
      description: '',
    });
    resetCapabilities();
    customDialogVisible.value = true;
  }
};

const openEdit = (row: ModelServiceProfile) => {
  isEdit.value = true;
  editRow.value = row;
  formOrganId.value = row.organId ?? undefined;
  Object.assign(profile, { displayName: row.displayName || '', selectable: row.selectable !== false });
  Object.assign(params, {
    maxTokens: row.maxTokens ?? undefined,
    contextWindow: row.contextWindow ?? undefined,
    extraBody: row.extraBody ?? null,
  });
  if (row.resourceType === 'CUSTOM') {
    Object.assign(custom, {
      catalogId: row.catalogId,
      modelName: row.modelName || '',
      modelType: row.modelType || ModelType.LLM,
      provider: row.provider || '',
      protocol: row.protocol || 'OPENAI',
      baseUrl: row.baseUrl || '',
      apiKey: '',
      apiKeyConfigured: !!row.apiKeyConfigured,
      description: row.description || '',
      vision: row.vision ?? undefined,
      video: row.video ?? undefined,
      toolCalling: row.toolCalling ?? undefined,
      reasoning: row.reasoning ?? undefined,
    });
    customDialogVisible.value = true;
  } else {
    marketStep.value = 'params';
    marketDialogVisible.value = true;
  }
};

const handleView = (row: ModelServiceProfile) => {
  currentRow.value = { ...row };
  detailDialogVisible.value = true;
};

const handleDelete = (row: ModelServiceProfile) => {
  const tip =
    row.resourceType === 'CUSTOM'
      ? t('AGENT_DEL_CONFIRM_MODEL', { name: row.modelName || row.id }, '确认删除模型「{name}」吗？')
      : t('AGENT_DEL_CONFIRM_MODEL', { name: row.modelName || row.id }, '确认删除模型「{name}」吗？');
  ElMessageBox.confirm(tip, t('G2_LBL_TIP', '提示'), { type: 'warning' })
    .then(async () => {
      await ModelServiceProfileApi.remove(row.id);
      if (tableData.value.length === 1 && pagination.pageNum > 1) pagination.pageNum--;
      await loadData();
      ElMessage.success(t('G2_MSG_DELETE_OK', '删除成功'));
    })
    .catch(() => {});
};

const changeStatus = (row: ModelServiceProfile) =>
  ({ nextValue }: { nextValue: string | number | boolean }) =>
    ModelServiceProfileApi.updateStatus(row.id, String(nextValue));

const handleDefault = (row: ModelServiceProfile) => {
  ElMessageBox.confirm(
    `确认将「${row.displayName || row.id}」设为默认？同类型原默认将被替换。`,
    t('G2_LBL_TIP', '提示'),
    { type: 'warning' },
  )
    .then(async () => {
      await ModelServiceProfileApi.updateDefault(row.id);
      await loadData();
      ElMessage.success(t('G2_MSG_SAVE_OK', '保存成功'));
    })
    .catch(() => {});
};

const submitMarket = async () => {
  const displayName = profile.displayName.trim();
  if (!displayName) {
    ElMessage.warning(t('AGENT_PH_DISPLAY_NAME', '请输入展示名称'));
    return;
  }
  saving.value = true;
  try {
    if (isEdit.value && editRow.value) {
      await ModelServiceProfileApi.save({
        id: editRow.value.id,
        catalogId: editRow.value.catalogId,
        displayName,
        selectable: profile.selectable,
        maxTokens: params.maxTokens ?? null,
        contextWindow: params.contextWindow ?? null,
        extraBody: params.extraBody ?? null,
      });
    } else {
      if (!selectedCatalogId.value) {
        ElMessage.warning(t('AGENT_WARN_PICK_MARKET', '请选择广场模型'));
        return;
      }
      if (formOrganId.value == null) {
        ElMessage.warning(t('G2_PH_ORGAN', '请选择所属机构'));
        return;
      }
      await ModelServiceProfileApi.save({
        organId: formOrganId.value,
        catalogId: selectedCatalogId.value,
        displayName,
        selectable: profile.selectable,
        maxTokens: params.maxTokens ?? null,
        contextWindow: params.contextWindow ?? null,
        extraBody: params.extraBody ?? null,
      });
    }
    ElMessage.success(t('G2_MSG_SAVE_OK', '保存成功'));
    marketDialogVisible.value = false;
    await loadData();
  } finally {
    saving.value = false;
  }
};

const submitCustom = async () => {
  if (!customFormRef.value) return;
  const valid = await customFormRef.value.validate().catch(() => false);
  if (!valid) return;
  if (!isEdit.value && formOrganId.value == null) {
    ElMessage.warning(t('G2_PH_ORGAN', '请选择所属机构'));
    return;
  }

  saving.value = true;
  try {
    const payload: ModelServiceProfilePayload = {
      organId: formOrganId.value ?? undefined,
      displayName: profile.displayName.trim(),
      selectable: profile.selectable,
      modelName: custom.modelName,
      modelType: custom.modelType,
      provider: custom.provider,
      protocol: custom.protocol,
      baseUrl: custom.baseUrl,
      description: custom.description,
      maxTokens: params.maxTokens ?? null,
      contextWindow: params.contextWindow ?? null,
      extraBody: params.extraBody ?? null,
    };
    if (custom.modelType === ModelType.LLM) {
      payload.vision = custom.vision;
      payload.video = custom.video;
      payload.toolCalling = custom.toolCalling;
      payload.reasoning = custom.reasoning;
    }
    if (custom.apiKey.trim()) payload.apiKey = custom.apiKey.trim();
    if (isEdit.value && editRow.value) {
      payload.id = editRow.value.id;
      payload.catalogId = custom.catalogId;
    }
    await ModelServiceProfileApi.save(payload);
    ElMessage.success(t('G2_MSG_SAVE_OK', '保存成功'));
    customDialogVisible.value = false;
    await loadData();
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  void loadData();
});
</script>

<style scoped>
.model_service_profile-page {
  padding: 20px;
  background-color: var(--g2-bg-page);
  min-height: 100%;
  height: 100%;
  box-sizing: border-box;
}

.model_service_profile-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  margin-top: 0;
  padding: 16px 20px;
  background-color: var(--g2-bg-container);
  border-radius: 4px;
}

.model_service_profile-page__title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.model_service_profile-page__header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.model_service_profile-page__actions {
  display: flex;
  gap: 8px;
}

.model_service_profile-page__search {
  margin-bottom: 12px;
  background-color: var(--g2-bg-container);
}

.model_service_profile-page__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.model_service_profile-page__meta {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.model_service_profile-page__drawer h4 {
  margin: 8px 0 12px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.model_service_profile-page__gap {
  margin-bottom: 12px;
  display: block;
}

.model_service_profile-page__pick-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  min-width: 0;
}

.model_service_profile-page__pick-type {
  width: 140px;
  flex: none;
}

.model_service_profile-page__pick-search {
  flex: 1;
  min-width: 0;
}

.model_service_profile-page__pick {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-bottom: 8px;
  width: 100%;
  min-width: 0;
  overflow-x: hidden;
}

.model_service_profile-page__pick-item {
  display: flex;
  align-items: flex-start;
  width: 100%;
  margin-right: 0 !important;
  height: auto !important;
  min-height: 56px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  box-sizing: border-box;
  background: var(--el-bg-color);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
  white-space: normal;
}

.model_service_profile-page__pick-item:hover {
  border-color: var(--el-color-primary-light-5);
  background: var(--el-color-primary-light-9);
}

.model_service_profile-page__pick-item.is-checked {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.model_service_profile-page__pick-item.is-disabled {
  cursor: not-allowed;
  background: var(--el-fill-color-light);
  border-color: var(--el-border-color-lighter);
  opacity: 0.65;
}

.model_service_profile-page__pick-item.is-disabled:hover {
  border-color: var(--el-border-color-lighter);
  background: var(--el-fill-color-light);
}

.model_service_profile-page__pick-item :deep(.el-radio__input) {
  margin-top: 4px;
}

.model_service_profile-page__pick-item :deep(.el-radio__label) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: 1;
  min-width: 0;
  padding-left: 8px;
  white-space: normal;
  line-height: 1.4;
}

.model_service_profile-page__pick-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  overflow: hidden;
}

.model_service_profile-page__pick-status {
  flex: none;
  margin-left: auto;
}

.model_service_profile-page__pick-pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.model_service_profile-page__picked {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}

.model_service_profile-page__picked-name {
  font-weight: 600;
  margin-bottom: 4px;
}

.model_service_profile-page__cap {
  margin: 2px 4px 2px 0;
}
</style>
