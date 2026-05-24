<template>
  <el-select v-model="dtoValue" v-bind="schema.options" class="select">
    <el-option
      v-for="item in schema.options.enumList"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    ></el-option>
  </el-select>
</template>

<script setup>
import { ref, onMounted } from "vue";

const emit = defineEmits(["loaded"]);
const { schema, schemaKey } = defineProps({
  schemaKey: {
    type: String,
    required: true,
  },
  schema: {
    type: Object,
    required: true,
  },
});

const dtoValue = ref(undefined);

const getValue = () => {
  return dtoValue.value !== undefined
    ? {
        [schemaKey]: dtoValue.value,
      }
    : {};
};

const reset = () => {
  dtoValue.value =
    schema?.options?.default ?? schema?.options?.enumList?.[0].value;
};

onMounted(() => {
  reset();
  emit("loaded");
});

defineExpose({
  getValue,
  reset,
});
</script>

<style lang="scss" scoped></style>
