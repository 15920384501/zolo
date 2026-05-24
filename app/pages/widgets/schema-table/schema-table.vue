<template>
  <div class="schema-table">
    <div class="table-wrapper">
      <el-table
        class="table"
        v-if="schema && schema?.properties"
        v-loading="loading"
        :data="tableData"
      >
        <el-table-column label="序号" type="index" width="60"></el-table-column>
        <template v-for="(schemaItem, key) in schema.properties" :key="key">
          <el-table-column
            v-if="schemaItem?.options?.visible !== false"
            :key="key"
            :prop="key"
            :label="schemaItem?.label"
            v-bind="schemaItem.options"
          ></el-table-column>
        </template>
        <el-table-column
          v-if="buttons?.length > 0"
          label="操作"
          fixed="right"
          :width="operationWidth"
        >
          <template #default="scope">
            <el-button
              v-for="(item, index) in buttons"
              :key="index"
              link
              v-bind="item"
              @click="operationHandler({ btnConfig: item, rowData: scope.row })"
            >
              {{ item.label }}</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-row justify="end" class="pagination">
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :page-sizes="[10, 20, 50, 100, 200]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="onPageSizeChange"
        @current-change="onCurrentPageChange"
      ></el-pagination>
    </el-row>
  </div>
</template>

<script setup>
import { ref, toRefs, watch, computed, nextTick, onMounted } from "vue";
import { $http } from "$zoloCommon/http.js";

const props = defineProps({
  /**
   * 表单数据源 API
   */
  api: {
    type: String,
    required: true,
  },

  /**
   * schema 配置，结构如下：
   * schema: {
      type: "obejct",
      properties: {
        key: {
          ...schema, // 标准 schema 配置
          type: "", // 字段类型
          label: "", // 字段的中文名
          options: {
            ...elTableColumnConfig, // 标准 el-talbe-column 配置
            visible: true, // 默认为 true （false 时，标识不在表单中显示）
          }
        }
      },
      ...
    }
   */
  schema: {
    type: Object,
    required: true,
  },

  /**
   * api 请求参数，请求 API 时携带
   */
  apiParams: {
    type: Object,
    default: () => ({}),
  },

  /**
   * button 操作按钮相关配置，结构如下：
   * [
      {
        label: "", // 按钮中文名
        eventKey: "", // 按钮事件名
        eventOptions: {}, // 按钮事件具体配置
        ...elButtonConfig // 标准 el-button 配置
      },
      ...
    ]
   */
  buttons: {
    type: Array,
    default: () => [],
  },
});
const emit = defineEmits(["operate"]);

const { api, schema, buttons, apiParams } = toRefs(props);

const operationWidth = computed(() => {
  return buttons.value?.reduce?.((pre, cur) => {
    return pre + cur.label * 18;
  }, 50);
});

const loading = ref(false);
const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(50);
const total = ref(0);

onMounted(() => {
  initData();
});

watch(
  [api, schema, apiParams],
  () => {
    initData();
  },
  {
    deep: true,
  },
);

// 初始化页面数据
const initData = () => {
  currentPage.value = 1;
  pageSize.value = 50;
  nextTick(async () => {
    await loadTableData();
  });
};

let timerId = null;
const loadTableData = async () => {
  clearTimeout(timerId);
  timerId = setTimeout(async () => {
    await fetchData();
    timerId = null;
  }, 100);
};

// 请求 table 数据
const fetchData = async () => {
  if (!api.value) return;

  showLoading();

  const res = await $http.get({
    url: `${api.value}/list`,
    query: {
      ...apiParams.value,
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    },
  });

  hideLoading();

  if (!res || !res.success || !Array.isArray(res.data)) {
    tableData.value = [];
    total.value = 0;
    return;
  }

  tableData.value = buildTableData(res.data);
  total.value = res.metadata?.total ?? 0;

  hideLoading();
};

/**
 * 对后端返回的数据进行渲染前的预处理
 * @params {object} data 列表数据
 */
const buildTableData = (data) => {
  if (!schema.value?.properties) return data;

  return data.map((rowItem) => {
    for (let dKey in rowItem) {
      const schemaItem = schema.value.properties[dKey];

      // 处理 toFixed
      if (schemaItem?.options?.toFixed) {
        rowItem[dKey] = rowItem[dKey]?.toFixed?.(schemaItem.options.toFixed);
      }
    }

    return rowItem;
  });
};

const showLoading = () => {
  loading.value = true;
};

const hideLoading = () => {
  loading.value = false;
};

const operationHandler = ({ btnConfig, rowData }) => {
  emit("operate", { btnConfig, rowData });
};

const onPageSizeChange = async (value) => {
  pageSize.value = value;
  await loadTableData();
};

const onCurrentPageChange = async (value) => {
  currentPage.value = value;
  await loadTableData();
};

defineExpose({
  initData,
  loadTableData,
  showLoading,
  hideLoading,
});
</script>

<style lang="less" scoped>
.schema-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .table-wrapper {
    flex: 1;
    position: relative;
    min-height: 0;
    width: 100%;
    overflow: hidden;

    .table {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }
  }

  .pagination {
    margin: 10px 0;
    text-align: right;
  }
}
</style>
