import { ref, watch, onMounted, nextTick } from "vue";
import { useRoute } from "vue-router";
import { useMenuStore } from "$zoloStore/menu.js";

export function useSchema() {
  const route = useRoute();
  const menuStore = useMenuStore();

  const api = ref("");
  const tableSchema = ref({});
  const tableConfig = ref({});
  const searchSchema = ref({});
  const searchConfig = ref({});
  const components = ref({});

  watch(
    [
      () => route.query.key,
      () => route.query.sider_key,
      () => menuStore.menuList,
    ],
    () => {
      buildData();
    },
    {
      deep: true,
    },
  );

  onMounted(() => {
    buildData();
  });

  const buildData = function () {
    const { key, sider_key: siderKey } = route.query;
    const menuItem = menuStore.findMenuItem({
      key: "key",
      value: siderKey ?? key,
    });

    if (menuItem && menuItem.schemaConfig) {
      const { schemaConfig: sConfig } = menuItem;

      const configSchema = JSON.parse(JSON.stringify(sConfig.schema));

      api.value = menuItem.schemaConfig.api;

      tableSchema.value = {};
      tableConfig.value = {};
      searchSchema.value = {};
      searchConfig.value = {};
      components.value = {};
      nextTick(() => {
        tableSchema.value = buildDtoSchema(configSchema, "table");
        tableConfig.value = sConfig.tableConfig;

        // 处理路由参数携带 search 默认值的情况
        const dtoSearchSchema = buildDtoSchema(configSchema, "search");
        for (let key in dtoSearchSchema.properties) {
          if (
            route.query[key] !== undefined &&
            dtoSearchSchema.properties?.[key]?.options?.default
          ) {
            dtoSearchSchema.properties[key].options.default = route.query.key;
          }
        }
        searchSchema.value = dtoSearchSchema;
        searchConfig.value = sConfig.searchConfig;

        // 构造 components 数据
        // 格式：components = { comkey: { schema: {}, config: {} } }
        if (
          sConfig.componentConfig &&
          Object.keys(sConfig.componentConfig).length > 0
        ) {
          const dtoComponents = {};
          for (let comName in sConfig.componentConfig) {
            dtoComponents[comName] = {
              schema: buildDtoSchema(configSchema, comName),
              config: sConfig.componentConfig[comName],
            };
          }

          components.value = dtoComponents;
        }
      });
    }
  };

  // 通用构造 schema方法（清楚噪音）
  const buildDtoSchema = function (_schema, comName) {
    if (!_schema?.properties) return {};

    const dtoSchema = {
      type: "object",
      properties: {},
    };

    // 提取有效 schema 字段信息
    for (let key in _schema.properties) {
      // 获取 schema 各字段信息
      const props = _schema.properties[key];

      if (props[`${comName}Options`]) {
        // 提取 props 中非 option 的部分，存放到 dtoProps 中
        let dtoProps = {};
        for (let k in props) {
          if (k.indexOf("Options") < 0) {
            dtoProps[k] = props[k];
          }
        }

        // 处理 comName Options
        dtoProps = Object.assign({}, dtoProps, {
          options: props[`${comName}Options`],
        });

        // 处理 required 字段
        const { required } = _schema;
        if (
          Array.isArray(required) &&
          required?.find?.((item) => item === key)
        ) {
          dtoProps.options.required = true;
        }

        dtoSchema.properties[key] = dtoProps;
      }
    }

    return dtoSchema;
  };

  return { api, tableSchema, tableConfig, searchSchema, searchConfig, components };
}
