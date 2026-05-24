import CreateForm from "./create-form/create-form.vue";
import EditForm from "./edit-form/edit-form.vue";
import DetailPanel from "./detail-panel/detail-panel.vue";
const businessModules = require.context(
  "$businessPath/app/pages",
  false,
  /page\.config\.js$/,
);

const ComponentConfig = {
  createForm: {
    component: CreateForm,
  },
  editForm: {
    component: EditForm,
  },
  detailPanel: {
    component: DetailPanel,
  },
};

let BusinessComponentConfig = {};

businessModules.keys().forEach(async (key) => {
  const businessPageConfig =
    businessModules(key).default || businessModules(key);

  BusinessComponentConfig = businessPageConfig?.dashboard?.components ?? {};
});

export default { ...ComponentConfig, ...BusinessComponentConfig };
