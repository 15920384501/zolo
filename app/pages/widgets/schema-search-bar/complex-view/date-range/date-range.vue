<template>
  <el-date-picker
    v-model="dtoValue"
    v-bind="schema.options"
    type="daterange"
    range-separator="至"
    :start-placeholder="schema.label + '(开始)'"
    :end-placeholder="schema.label + '(结束)'"
    class="date-range"
  >
  </el-date-picker>
</template>

<script setup>
import { ref, onMounted } from "vue";
import moment from "moment";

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

const dtoValue = ref([]);

const getValue = () => {
  return dtoValue.value.length === 2
    ? {
        [`${schemaKey}_start`]: moment(dtoValue.value[0]).format("YYYY-MM-DD"),
        [`${schemaKey}_end`]: moment(dtoValue.value[1]).format("YYYY-MM-DD"),
      }
    : {};
};

const reset = () => {
  dtoValue.value = [];
};

onMounted(async () => {
  reset();
  emit("loaded");
});

defineExpose({
  getValue,
  reset,
});
</script>

<style lang="scss" scoped></style>
