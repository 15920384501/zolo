<template>
  <el-form v-if="schema && schema.properties" inline class="schema-search-bar">
    <!-- 动态组件 -->
    <el-form-item
      v-for="(searchItem, key) in schema.properties"
      :key="key"
      :label="searchItem?.label"
    >
      <!-- 展示子组件 -->
      <component
        ref="searchComList"
        :is="SearchItemConfig[searchItem?.options?.comType]?.component"
        :schema="searchItem"
        :schemaKey="key"
        @loaded="handleChildLoaded"
      ></component>
    </el-form-item>

    <!-- 操作区域 -->
    <el-form-item>
      <el-button type="primary" class="search-btn" @click="search" plain
        >搜索</el-button
      >
      <el-button class="reset-btn" @click="reset" plain>重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, toRefs } from "vue";
import SearchItemConfig from "./search-item-config.js";

const props = defineProps({
  /**
   * schema 配置，结构如下：
   * { 
        type: "obejct",
        properties: {
          key: {
            ...schema, // 标准 schema 配置
            type: "", // 字段类型
            label: "", // 字段的中文名
            options: {
              ...elComponentConfig, // 标准 el-component-column 配置
              comType: "", // 配置组件类型 input/select/...
              default: "", // 默认值
            }
          }, ...
        }
      },
   */
  schema: {
    type: Object,
    required: true,
  },
});

const { schema } = toRefs(props);

const emit = defineEmits(["search", "reset", "load"]);

// 获取动态组件 ref
const searchComList = ref([]);

const getValue = () => {
  let dtoObj = {};

  searchComList.value.forEach((el) => {
    dtoObj = {
      ...dtoObj,
      ...el?.getValue(),
    };
  });

  return dtoObj;
};

// 统计组件加载情况
let childComLoadedCount = 0;
const handleChildLoaded = () => {
  childComLoadedCount++;
  if (childComLoadedCount >= Object.keys(schema.value.properties).length) {
    emit("load", getValue());
  }
};

const search = () => {
  emit("search", getValue());
};

const reset = () => {
  searchComList.value.forEach((component) => component?.reset());
  emit("reset");
};

defineExpose({
  reset,
  getValue,
});
</script>

<style lang="less" scoped>
.schema-search-bar {
  min-width: 500px;

  .input {
    width: 180px;
  }

  .select {
    width: 180px;
  }

  .search-btn {
    width: 100px;
  }

  .reset-btn {
    width: 100px;
  }
}
</style>
