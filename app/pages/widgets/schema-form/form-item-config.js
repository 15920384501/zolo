import Input from "./complex-view/input/input.vue";
import InputNumber from "./complex-view/input-number/input-number.vue";
import Select from "./complex-view/select/select.vue";
const businessModules = require.context("$businessPath/app/pages", false, /page\.config\.js$/);

const FormItemConfig = {
  input: {
    component: Input,
  },
  inputNumber: {
    component: InputNumber,
  },
  select: {
    component: Select,
  },
};

let businessItemConfig = {};
businessModules.keys().forEach(key => {
  const businessPageConfig = businessModules(key).default || businessModules(key);

  businessItemConfig = businessPageConfig?.widgets?.schemaForm?.components ?? {};
})

export default {...FormItemConfig, ...businessItemConfig};
