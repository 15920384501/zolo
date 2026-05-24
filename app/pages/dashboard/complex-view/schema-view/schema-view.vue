<template>
  <el-row class="schema-view">
    <search-panel
      v-if="
        searchSchema?.properties &&
        Object.keys(searchSchema.properties).length > 0
      "
      @search="onSearch"
    ></search-panel>
    <table-panel ref="tablePanelRef" @operate="onTableOperate"></table-panel>

    <component
      v-for="(comSpec, key) in components"
      :key="key"
      :is="componentConfig[key]?.component"
      :comSpec="comSpec"
      @command="onComponentCommand"
      ref="comListRef"
    ></component>
  </el-row>
</template>

<script setup>
import { ref, provide } from "vue";
import SearchPanel from "./complex-view/search-panel/search-panel.vue";
import TablePanel from "./complex-view/table-panel/table-panel.vue";
import { useSchema } from "./hook/schema.js";
import componentConfig from "./components/component-config.js";

const {
  api,
  tableSchema,
  tableConfig,
  searchSchema,
  searchConfig,
  components,
} = useSchema();

const apiParams = ref({});

const onSearch = (searchValObj) => {
  apiParams.value = searchValObj;
};

// table 事件映射
const eventHandlerMap = {
  showComponent,
};
const onTableOperate = ({ btnConfig, rowData }) => {
  const { eventKey } = btnConfig;
  if (eventKey && eventHandlerMap[eventKey]) {
    eventHandlerMap[eventKey]({ btnConfig, rowData });
  }
};

const comListRef = ref([]);

// 展示动态组件
function showComponent({ btnConfig, rowData }) {
  const comName = btnConfig?.eventOptions?.comName;

  if (!comName) return;
  const comRef = comListRef.value.find((com) => com.name === comName);

  if (!comRef) return;
  comRef.show?.(rowData);
}

const tablePanelRef = ref(null);

function onComponentCommand({ event }) {
  if(event === "loadTableData") {
    tablePanelRef.value.loadTableData();
  }
}

provide("schemaViewData", {
  api,
  tableSchema,
  tableConfig,
  searchSchema,
  searchConfig,
  apiParams,
  components,
});
</script>

<style lang="less" scoped>
.schema-view {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
</style>
