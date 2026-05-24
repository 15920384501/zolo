<template>
  <el-row type="flex" align="middle" class="form-item">
    <el-row class="item-label" justify="end">
      <el-row v-if="schema.options?.required" type="flex" class="required"
        >*</el-row
      >
      {{ schema.label ?? "" }}
    </el-row>

    <el-row class="item-value">
      <el-input
        v-model="dtoValue"
        v-bind="schema.options"
        class="component"
        :placeholder="placeholder"
        :class="validTips ? 'valid-border' : ''"
        @focus="onFocus"
        @blur="onBlur"
      ></el-input>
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
    type: String,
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

  const { minLength, maxLength, pattern } = schema;
  const ruleList = [];

  if (schema?.options?.placeholder) {
    ruleList.push(schema.options.placeholder);
  }
  if (minLength) {
    ruleList.push(`最小长度： ${minLength}`);
  }
  if (maxLength) {
    ruleList.push(`最小长度： ${maxLength}`);
  }
  if (pattern) {
    ruleList.push(`格式： ${pattern}`);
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

  if (dtoValue.value) {
    const validate = dtoAjv(schema);
    const valid = validate(dtoValue.value);

    if (!valid && validate.errors && validate.errors[0]) {
      const { keyword, params } = validate.errors[0];
      const { type } = schema;

      const keywordErrorMap = {
        type: `类型必须为 ${type}`,
        maxLength: `最大长度为 ${params.limit}`,
        minLength: `最小长度为 ${params.limit}`,
        pattern: "格式不正确",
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

<style lang="less" scoped></style>
