<template>
  <el-row v-if="schema && schema?.properties" class="schema-form">
    <template v-for="(itemSchema, key) in schema.properties">
      <!-- 123 -->
      <component
        v-show="itemSchema.options.visible !== false"
        ref="formComList"
        :is="FormItemConfig[itemSchema?.options?.comType]?.component"
        :schema="itemSchema"
        :schemaKey="key"
        :model="model ? model[key] : undefined"
      ></component>
    </template>
  </el-row>
</template>

<script setup>
import { ref, toRefs, provide } from "vue";
import FormItemConfig from "./form-item-config.js";
const Ajv = require("ajv");

// !! 验证 schema 是否需要转为响应式
const props = defineProps({
  /**
   * schema: {
        type: "obejct",
        properties: {
          key: {
            ...schema, // 标准 schema 配置
            type: "", // 字段类型
            label: "", // 字段的中文名
            options: {
              ...elComponentConfig, // 标准 el-component 配置
              comType: "", // 组件类型 input/select/input-number
              default: "", // 默认值
              visible: true, // 是否显示 默认值为 true，设置为 false 时不显示
              disabled: false, // 是否禁用 默认值为 false，设置为 true 时不显示

              // 当 comType === "select" 时生效
              enumList: [], // 枚举列表
            },
          }, ...
        },
        // 标记哪些字段是必填项
        required: []
      },
   */
  schema: {
    type: Object,
    required: true,
  },

  // 表单数据
  model: {
    type: Object,
    default: () => ({}),
  },
});

const { model } = toRefs(props);

const formComList = ref([]);

// 获取表单值
const getValue = () => {
  return formComList.value.reduce((dtoObj, component) => {
    return {
      ...dtoObj,
      ...component.getValue(),
    };
  }, {});
};

// 表单校验
const validate = () => {
  return formComList.value.every((component) => component.validate());
};

// 统一创建 schema 校验器
const ajv = new Ajv();
const dtoAjv = (schema) => {
  const $schema = "http://json-schema.org/draft-07/schema#";
  schema.$schema = $schema;

  return ajv.compile(schema);
};

provide("dtoAjv", dtoAjv);

defineExpose({
  getValue,
  validate,
});
</script>

<style lang="less">
.schema-form {
  .form-item {
    margin-bottom: 20px;
    min-width: 500px;

    .item-label {
      margin-right: 15px;
      min-width: 70px;
      text-align: right;
      color: #ffffff;
      word-break: break-all;

      .required {
        top: 2px;
        padding-left: 4px;
        color: #f56c6c;
        font-size: 20px;
      }
    }

    .item-value {
      .component {
        width: 320px;
      }

      .valid-border {
        .el-input-wrapper {
          border: 1px solid #f93f3f;
          box-shadow: 0 0 0 0;
        }
        .el-select__wrapper {
          border: 1px solid #f93f3f;
          box-shadow: 0 0 0 0;
        }
      }
    }

    .valid-tips {
      margin-left: 10px;
      height: 32px;
      line-height: 32px;
      overflow: hidden;
      font-size: 12px;
      color: #f93f3f;
    }
  }
}
</style>
