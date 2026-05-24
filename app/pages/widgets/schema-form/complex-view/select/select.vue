<template>
  <el-row type="flex" align="middle" class="form-item">
    <el-row class="item-label" justify="end">
      <el-row v-if="schema.options?.required" type="flex" class="required"
        >*</el-row
      >
      {{ schema.label ?? "" }}
    </el-row>

    <el-row class="item-value">
      <el-select
        v-model="dtoValue"
        v-bind="schema.options"
        class="component"
        :class="validTips ? 'valid-border' : ''"
        @change="onChange"
      >
        <el-option
          v-for="item in schema.options?.enumList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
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
const initData = () => {
  dtoValue.value =
    model.value ?? schema?.options?.default ?? schema.options?.enumList?.[0]?.value;
  validTips.value = "";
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

  if (dtoValue.value && Array.isArray(schema.options?.enumList)) {
    let dtoEnum = [];

    dtoEnum = schema.options.enumList.map((item) => item.value);

    const validate = dtoAjv({
      schema,
      enum: dtoEnum,
    });
    const valid = validate(dtoValue.value);

    if (!valid && validate.errors && validate.errors[0]) {
      const { keyword } = validate.errors[0];

      const keywordErrorMap = {
        enum: `取值超出可选择范围`,
        default: "不符合要求",
      };

      validTips.value = keywordErrorMap[keyword];

      return false;
    }
  }

  return true;
};

const onChange = () => {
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
