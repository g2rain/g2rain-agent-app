<template>
  <div v-if="show" class="capabilities-form">
    <el-form-item :label="$t('AGENT_FIELD_VISION', '支持图片')" :required="required" prop="vision">
      <el-radio-group v-model="vision" :disabled="disabled">
        <el-radio :value="true">{{ $t('G2_LBL_YES', '是') }}</el-radio>
        <el-radio :value="false">{{ $t('G2_LBL_NO', '否') }}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('AGENT_FIELD_VIDEO_CAP', '支持视频')" :required="required" prop="video">
      <el-radio-group v-model="video" :disabled="disabled">
        <el-radio :value="true">{{ $t('G2_LBL_YES', '是') }}</el-radio>
        <el-radio :value="false">{{ $t('G2_LBL_NO', '否') }}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('AGENT_FIELD_TOOL_CALLING', '支持函数调用')" :required="required" prop="toolCalling">
      <el-radio-group v-model="toolCalling" :disabled="disabled">
        <el-radio :value="true">{{ $t('G2_LBL_YES', '是') }}</el-radio>
        <el-radio :value="false">{{ $t('G2_LBL_NO', '否') }}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item :label="$t('AGENT_FIELD_REASONING', '推理模型')" :required="required" prop="reasoning">
      <el-radio-group v-model="reasoning" :disabled="disabled">
        <el-radio :value="true">{{ $t('G2_LBL_YES', '是') }}</el-radio>
        <el-radio :value="false">{{ $t('G2_LBL_NO', '否') }}</el-radio>
      </el-radio-group>
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ModelType } from '@runtime/console';

const props = defineProps<{
  modelType?: string | null;
  disabled?: boolean;
}>();

const vision = defineModel<boolean | null | undefined>('vision', { default: undefined });
const video = defineModel<boolean | null | undefined>('video', { default: undefined });
const toolCalling = defineModel<boolean | null | undefined>('toolCalling', { default: undefined });
const reasoning = defineModel<boolean | null | undefined>('reasoning', { default: undefined });

const show = computed(() => props.modelType === ModelType.LLM);
const required = computed(() => show.value);
</script>
