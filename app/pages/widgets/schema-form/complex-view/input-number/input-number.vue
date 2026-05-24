<template>
  <el-row type="flex" align="middle" class="form-item">
    <el-row class="item-label" justify="end">
      <el-row v-if="schema.options?.required" type="flex" class="required"
        >*</el-row
      >
      {{ schema.label ?? "" }}
    </el-row>

    <el-row class="item-value">
      <el-input-number
        v-model="dtoValue"
        v-bind="schema.options"
        class="component"
        :controls="false"
        :placeholder="placeholder"
        :class="validTips ? 'valid-border' : ''"
        @focus="onFocus"
        @blur="onBlur"
      ></el-input-number>
    </el-row>

    <el-row v-show="validTips" class="valid-tips">
      {{ validTips }}
    </el-row>
  </el-row>
</template>

<script setup>
import { ref, toRefs, inject, watch, onMounted } from "vue";

const dtoAjv = inject("dtoAjv");

const props = defineProps({
  schemaKey: {
    type: String,
    required: true,
  },
  schema: {
    type: Object,
    required: true,
  },
  model: {
    type: Number,
    default: undefined,
  },
});

const { schema, schemaKey } = props;
const { model } = toRefs(props);

const dtoValue = ref();
const validTips = ref("");
const placeholder = ref("");
const initData = () => {
  dtoValue.value = model.value ?? schema?.options?.default;
  validTips.value = "";

  const { minimum, maximum } = schema;
  const ruleList = [];

  if (schema?.options?.placeholder) {
    ruleList.push(schema.options.placeholder);
  }
  if (minimum) {
    ruleList.push(`最小值：${minimum}`);
  }
  if (maximum) {
    ruleList.push(`最大值：${maximum}`);
  }

  placeholder.value = ruleList.join("|");
};

onMounted(() => {
  initData();
});

watch(model, () => {
  initData();
});

const validate = () => {
  validTips.value = "";

  if (schema.options?.required && !dtoValue.value) {
    validTips.value = "该项必填";
    return false;
  }

  // ajv 校验 schema
  if (dtoValue.value) {
    const validate = dtoAjv(schema);
    const valid = validate(dtoValue.value);

    if (!valid && validate.errors && validate.errors[0]) {
      const { keyword, params } = validate.errors[0];
      const { type } = schema;

      const keywordErrorMap = {
        type: `类型必须为 ${type}`,
        minimum: `最小值应为 ${params.limit}`,
        maximum: `最大值应为 ${params.limit}`,
        default: "不符合要求",
      };

      validTips.value = keywordErrorMap[keyword] ?? keywordErrorMap["default"];

      return false;
    }
  }

  return true;
};

const onFocus = () => {
  validTips.value = "";
};

const onBlur = () => {
  validate();
};

const getValue = () => {
  return dtoValue.value !== undefined
    ? {
        [schemaKey]: dtoValue.value,
      }
    : {};
};

defineExpose({
  validate,
  getValue,
});
</script>

<style lang="less" scoped>
:deep(.el-input-number .el-input__inner) {
  text-align: left;
}
</style>
