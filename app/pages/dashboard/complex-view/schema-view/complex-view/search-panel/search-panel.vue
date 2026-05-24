<template>
  <el-card class="search-panel">
    <schema-search-bar
      :schema="searchSchema"
      @search="onSearch"
      @load="onLoad"
      @reset="onReset"
    ></schema-search-bar>
  </el-card>
</template>

<script setup>
import { ZoloSchemaSearchBar as SchemaSearchBar } from "zolo-widgets";

import { inject } from "vue";

const { searchSchema } = inject("schemaViewData");

const emit = defineEmits(["search"]);

const onSearch = (searchValObj) => {
  emit("search", searchValObj);
};

const onLoad = (searchValObj) => {
  emit("search", searchValObj);
};

const onReset = () => {
  emit("search", {});
};
</script>

<style lang="less" scoped>
.search-panel {
  margin: 10px 10px 0 10px;
}

:deep(.el-card__body) {
  padding-bottom: 2px;
}
</style>
