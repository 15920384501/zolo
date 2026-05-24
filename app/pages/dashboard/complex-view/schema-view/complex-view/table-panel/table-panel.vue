<template>
  <el-card class="table-panel">
    <!-- operation-panel -->
    <el-row
      v-if="tableConfig?.headerButtons?.length > 0"
      justify="end"
      class="operation-panel"
    >
      <el-button
        v-for="(bItem, index) in tableConfig.headerButtons"
        :key="index"
        v-bind="bItem"
        @click="operationHandler({ btnConfig: bItem })"
        >{{ bItem.label }}</el-button
      >
    </el-row>

    <!-- schema-table（组件 widget） -->
    <schema-table
      ref="schemaTableRef"
      :api="api"
      :schema="tableSchema"
      :apiParams="apiParams"
      :buttons="tableConfig?.rowButtons ?? []"
      @operate="operationHandler"
    ></schema-table>
  </el-card>
</template>

<script setup>
import { ref, inject } from "vue";
import { ElMessageBox, ElNotification } from "element-plus";
import { $http } from "$zoloCommon/http.js";
import { ZoloSchemaTable as SchemaTable } from "zolo-widgets";

const emit = defineEmits(["operate"]);

const schemaTableRef = ref(null);

const { api, tableSchema, tableConfig, apiParams } = inject("schemaViewData");

const EventHandlerMap = {
  remove: removeData,
};
const operationHandler = ({ btnConfig, rowData }) => {
  if (!btnConfig.eventKey) return;

  const { eventKey } = btnConfig;

  // 如果该组件存在调用事件映射，则调用
  if (EventHandlerMap[eventKey]) {
    EventHandlerMap[eventKey]({ btnConfig, rowData });
  } else {
    // 没有映射，向上透传
    emit("operate", { btnConfig, rowData });
  }
};

function removeData({ btnConfig, rowData }) {
  if (!btnConfig?.eventOptions?.params) return;

  const { params } = btnConfig.eventOptions;

  // 根据 schema 构造请求参数
  const reqKey = Object.keys(params)[0];
  const removeKey = params[reqKey]?.replace?.(/^schema::/, "");
  const reqValue = rowData[removeKey];

  // 将字段名转为 label 中文名
  const msgLabel = tableSchema.value?.properties?.[reqKey]
    ? tableSchema.value?.properties?.[reqKey]?.label
    : reqKey;

  ElMessageBox.confirm(
    `确认删除 ${msgLabel} ：${reqValue} 的数据？`,
    "Warning",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    },
  ).then(async () => {
    schemaTableRef.value.showLoading();
    const res = await $http.delete({
      url: api.value,
      data: {
        [reqKey]: reqValue,
      },
      errorMessage: "删除失败",
    });

    schemaTableRef.value.hideLoading();

    if (!res || !res.success) {
      return;
    }

    ElNotification({
      title: "删除成功",
      message: "删除成功",
      type: "success",
    });

    await loadTableData();
  });
}

const loadTableData = () => {
  schemaTableRef.value.loadTableData();
};

defineExpose({
  loadTableData,
});
</script>

<style lang="less" scoped>
.table-panel {
  flex: 1;
  margin: 10px;

  .operation-panel {
    margin-bottom: 10px;
  }
}

:deep(.el-card__body) {
  height: 98%;
  display: flex;
  flex-direction: column;
  padding-bottom: 0;
}
</style>
