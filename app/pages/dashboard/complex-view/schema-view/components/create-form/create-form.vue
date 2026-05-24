<template>
  <el-drawer
    v-model="isShow"
    direction="rtl"
    :destroy-on-close="true"
    size="550"
  >
    <template #header>
      <h3 class="title">{{ title }}</h3>
    </template>
    <template #default>
      <schema-form
        ref="schemaFormRef"
        :schema="comSpec?.schema ?? {}"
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

// !! 验证 props 响应式
const { comSpec } = defineProps({
  /**
   * comSpec 数据结构如下：
   *
   * 页面 schema 对象
   * {
   *  schema: {
   *    type: "object",
   *    properties: { ... }
   *  },
   *
   *  页面配置
   *  config: {
   *    title: "",
   *    saveBtnText: ""
   *  }
   * }
   */
  comSpec: {
    type: Object,
    required: true,
  },
});

const name = ref("createForm");

const title = ref("");
const saveBtnText = ref("");

const isShow = ref(false);
const show = () => {
  title.value = comSpec?.config?.title;
  saveBtnText.value = comSpec?.config?.saveBtnText;

  isShow.value = true;
};

const close = () => {
  isShow.value = false;
};

const schemaFormRef = ref(null);

const loading = ref(false);

const showLoading = () => {
  loading.value = true;
};

const hideLoading = () => {
  loading.value = false;
};

const save = async () => {
  if (!schemaFormRef.value.validate()) return;

  showLoading();

  const res = await $http.post({
    url: api.value,
    data: {
      ...schemaFormRef.value.getValue(),
    },
  });

  hideLoading();

  if (!res || !res.success) return;

  ElNotification({
    title: "新增成功",
    message: "新增成功",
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
