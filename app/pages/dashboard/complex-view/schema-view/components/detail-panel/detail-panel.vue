<template>
  <el-drawer v-model="isShow" class="detail-panel">
    <template #header>
      <h3>{{ title }}</h3>
    </template>
    <template #default>
      <el-card v-loading="loading" shadow="always" class="detail-panel">
        <el-row
          v-for="(item, key) in comSpec?.schema?.properties"
          :key="key"
          type="flex"
          align="middle"
          class="row-item"
        >
          <el-row class="item-label">{{ item.label }}：</el-row>
          <el-row class="item-value">{{ dtoValue[key] }}</el-row>
        </el-row>
      </el-card>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, inject } from "vue";
import { $http } from "$zoloCommon/http.js";

const { api } = inject("schemaViewData");

const { comSpec } = defineProps({
  comSpec: {
    type: Object,
    required: true,
  },
});

const name = ref("detailPanel");

const isShow = ref(false);

const title = ref("");
const mainKey = ref("");
const mainValue = ref("");
const dtoValue = ref({});
const show = (rowData) => {
  const { config } = comSpec;

  title.value = config?.title;
  mainKey.value = config?.mainKey;
  mainValue.value = rowData[config?.mainKey];

  isShow.value = true;

  fetchDetailData();
};

const loading = ref(false);
const showLoading = () => {
  loading.value = true;
};
const hideLoading = () => {
  loading.value = false;
};

const fetchDetailData = async () => {
  if (loading.value) return;

  showLoading();
  const res = await $http.get({
    url: api.value,
    query: {
      [mainKey.value]: mainValue.value,
    },
  });
  hideLoading();

  if (!res || !res.success || !res.data) return;

  dtoValue.value = res.data;
};

defineExpose({
  name,
  show,
});
</script>

<style lang="less" scoped>
.detail-panel {
  border: 1px solid #a6a6a6;
  padding: 30px;

  .row-item {
    height: 40px;
    line-height: 40px;
    font-size: 20px;

    .item-label {
      margin-right: 20px;
      width: 120px;
      color: #ffffff;
    }

    .item-value {
      color: #d2dae4;
    }
  }
}
</style>
