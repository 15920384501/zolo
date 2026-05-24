import DashBoard from "./dashboard.vue";
import boot from "../boot.js";

// !! 引入业务方 dashboard 路由 --- 方案一 精准匹配业务 dashboard 路由文件
// const busienssDashBoardModules = require.context(
//   "$busienssPages/app/pages/dashboard",
//   false,
//   /router\.js$/
// )

/**
 * !! 引入业务方 dashboard 路由 --- 方案二 获取业务方统一配置 page.config.js
 * pages 所有额外页面、组件的配置统一从 page.config.js 中获取
 * 格式： { pageName : { router: {}, componets: {} }}
 * 举例： { dashboard : { router: {} } }
 */
const businessModules = require.context(
  "$businessPath/app/pages",
  false,
  /page\.config\.js$/,
);

const routes = [];

// 头部菜单路由
routes.push({
  path: "/view/dashboard/iframe",
  component: () => import("./complex-view/iframe-view/iframe-view.vue"),
});
routes.push({
  path: "/view/dashboard/schema",
  component: () => import("./complex-view/schema-view/schema-view.vue"),
});

const siderRoutes = [
  {
    path: "iframe",
    component: () => import("./complex-view/iframe-view/iframe-view.vue"),
  },
  {
    path: "schema",
    component: () => import("./complex-view/schema-view/schema-view.vue"),
  },
];

// 侧栏导航栏页面路由
routes.push({
  path: "/view/dashboard/sider",
  component: () => import("./complex-view/sider-view/sider-view.vue"),
  children: siderRoutes,
});

// 拓展业务路由
businessModules.keys().forEach((key) => {
  // .default 处理 ES 模块
  const businessPagesConfig =
    businessModules(key).default || businessModules(key);

  const busienssDashBoardRouterConfigFn = businessPagesConfig?.dashboard?.router;

  if (typeof busienssDashBoardRouterConfigFn === "function") {
    busienssDashBoardRouterConfigFn({ routes, siderRoutes });
  }
});

// 侧边栏兜底策略
routes.push({
  path: "/view/dashboard/sider/:chapters+",
  component: () => import("./complex-view/sider-view/sider-view.vue"),
});

boot(DashBoard, { routes });
