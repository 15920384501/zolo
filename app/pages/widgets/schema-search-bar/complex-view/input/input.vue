<template>
  <el-input v-model="dtoValue" v-bind="schema.options" class="input"></el-input>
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
  dtoValue.value = schema?.options?.default;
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
