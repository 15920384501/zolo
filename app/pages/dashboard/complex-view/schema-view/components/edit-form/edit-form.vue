<template>
  <el-drawer v-model="isShow" class="edit-form">
    <template #header>
      <h3>{{ title }}</h3>
    </template>
    <template #default>
      <schema-form
        ref="schemaFormRef"
        :schema="comSpec?.schema ?? {}"
        :model="dtoModel"
        v-loading="loading"
      ></schema-form>
    </template>
    <template #footer>
      <el-button type="primary" @click="save">{{ saveBtnText }}</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, inject } from "vue";
import { ElNotification } from "element-plus";
import { $http } from "$zoloCommon/http.js";
import { ZoloSchemaForm as SchemaForm } from "zolo-widgets";

const { api } = inject("schemaViewData");

const emit = defineEmits(["command"]);

const { comSpec } = defineProps({
  comSpec: {
    type: Object,
    required: true,
  },
});

const name = ref("editForm");

const isShow = ref(false);
const title = ref("");
const saveBtnText = ref("");
const dtoModel = ref({});
const mainKey = ref("");
const mainValue = ref("");
const show = (rowData) => {
  const { config } = comSpec;

  title.value = config?.title;
  saveBtnText.value = config?.saveBtnText;
  mainKey.value = config?.mainKey;
  mainValue.value = rowData[config?.mainKey];

  isShow.value = true;

  fetchFormData();
};

const close = () => {
  isShow.value = false;
};

const loading = ref(false);
const showLoading = () => {
  loading.value = true;
};

const hideLoading = () => {
  loading.value = false;
};

const fetchFormData = async () => {
  if (loading.value) return;

  showLoading();
  const res = await $http.get({
    url: api.value,
    query: {
      [mainKey.value]: mainValue.value,
    },
  });
  hideLoading();

  if (!res || !res.success || !res.data) {
    return;
  }

  const { data } = res;
  dtoModel.value = data;
};

const schemaFormRef = ref(null);
const save = async () => {
  if (loading.value) return;

  if (!schemaFormRef.value.validate()) return;

  showLoading();
  const res = await $http.put({
    url: api.value,
    data: {
      [mainKey.value]: mainValue.value,
      ...schemaFormRef.value.getValue(),
    },
  });
  hideLoading();

  if (!res || !res.success) return;

  ElNotification({
    title: "修改成功",
    message: "修改成功",
    type: "success",
  });

  close();

  emit("command", {
    event: "loadTableData",
  });
};

defineExpose({
  name,
  show,
});
</script>

<style lang="less" scoped></style>
