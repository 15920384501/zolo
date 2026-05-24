import HeaderContainer from "./header-container/header-container.vue";
import SchemaForm from "./schema-form/schema-form.vue";
import SchemaSearchBar from "./schema-search-bar/schema-search-bar.vue";
import SchemaTable from "./schema-table/schema-table.vue";
import SiderContainer from "./sider-container/sider-container.vue";

// 为组件单独挂载 install 方法，实现 app.use() 单独挂载组件
const withInstall = (component, defaultName) => {
  component.install = (app) => {
    app.component(component.name || defaultName, component);
  };
  return component;
};

// 导出组件
export const ZoloHeaderContainer = withInstall(
  HeaderContainer,
  "ZoloHeaderContainer",
);
export const ZoloSchemaForm = withInstall(SchemaForm, "ZoloSchemaForm");
export const ZoloSchemaSearchBar = withInstall(
  SchemaSearchBar,
  "ZoloSchemaSearchBar",
);
export const ZoloSchemaTable = withInstall(SchemaTable, "ZoloSchemaTable");
export const ZoloSiderContainer = withInstall(
  SiderContainer,
  "ZoloSiderContainer",
);

const components = [
  ZoloHeaderContainer,
  ZoloSchemaForm,
  ZoloSchemaSearchBar,
  ZoloSchemaTable,
  ZoloSiderContainer,
];

// 全都组件挂在
export default {
  install(app) {
    components.forEach((com) => {
      app.use(com);
    });
  },
};
