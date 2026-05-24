import { createApp } from "vue";
import elementUI from "element-plus";
import "element-plus/theme-chalk/index.css";
import "element-plus/theme-chalk/dark/css-vars.css";

import { createRouter, createWebHistory } from "vue-router";
import pinia from "$zoloStore";
import "./assets/normalize.css" // 引入浏览器样式重置文件
import "./assets/custom.css";

/**
 * Vue 页面主入口，用于初始化 Vue
 * @params pageComponent Vue 入口组件
 * @params options.routes 页面路由列表
 * @params options.libs 页面依赖的第三方包
 * @params options.
 */
export default (pageComponent, { routes, libs } = {}) => {
  const app = createApp(pageComponent);

  // 引入 elementUI
  app.use(elementUI);

  // 引入 Pinia
  app.use(pinia);

  // 引入第三方包
  if (libs && libs.length) {
    for (let i = 0; i < libs.length; i++) {
      app.use(libs[i]);
    }
  }

  // 页面路由
  if (routes && routes.length) {
    const router = createRouter({
      history: createWebHistory(), // 采用 hash 模式
      routes,
    });

    app.use(router);
    router.isReady().then(() => {
      app.mount("#root");
    });
  } else {
    app.mount("#root");
  }
};
