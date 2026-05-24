import Input from "./complex-view/input/input.vue";
import Select from "./complex-view/select/select.vue";
import DynamicSelect from "./complex-view/dynamic-select/dynamic-select.vue";
import DateRange from "./complex-view/date-range/date-range.vue";
const businessModules = require.context(
  "$businessPath/app/pages",
  false,
  /page\.config\.js$/,
);

const SearchItemConfig = {
  input: {
    component: Input,
  },
  select: {
    component: Select,
  },
  dynamicSelect: {
    component: DynamicSelect,
  },
  dateRange: {
    component: DateRange,
  },
};

let businessSearchItemConfig = {};

businessModules.keys().forEach(key => {
  const businessPageConfig = businessModules(key).default || businessModules(key);

  businessSearchItemConfig = businessPageConfig?.widgets?.schemaSearchBar?.components ?? {};
})

export default { ...SearchItemConfig, ...businessSearchItemConfig};
