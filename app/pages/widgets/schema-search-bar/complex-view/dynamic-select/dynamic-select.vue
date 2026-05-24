<template>
  <el-select v-model="dtoValue" v-bind="schema.options" class="select">
    <el-option
      v-for="item in enumList"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    ></el-option>
  </el-select>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { $http } from "$zoloCommon/http.js";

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

const enumList = ref([]);
const fetcEnumList = async () => {
  const res = await $http.get({
    url: schema?.options?.api,
    data: {}
  })

  if(res?.data?.length > 0) {
    enumList.value.push(...res?.data);
  }
}

const reset = () => {
  dtoValue.value =
    schema?.options?.default ?? enumList.value?.[0]?.value;
};

onMounted(async () => {
  await fetcEnumList();
  reset();
  emit("loaded");
});

defineExpose({
  getValue,
  reset,
});
</script>

<style lang="scss" scoped></style>
