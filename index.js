// 引入ZoloCore
const ZoloCore = require("./zolo-core");
const FEBuildDev = require("./app/webpack/dev.js");
const FEBuildLegacy = require("./app/webpack/legacy.js");
const FEBuildProd = require("./app/webpack/prod.js");

module.exports = {
  /**
   * 服务端基础
   */
  Controller: {
    Base: require("./app/controller/base.js"),
  },

  Service: {
    Base: require("./app/service/base.js"),
  },

  /**
   * 启动 zolo
   * @params {Object} options 项目配置，传递到 zolo-core 使用
   */
  serverStart(options = {}) {
    const app = ZoloCore.start(options);

    return app;
  },

  /**
   * 根据环境变量构建前端页面
   * @params {String} env 环境变量
   */
  frontendBuild(env = "production") {
    const envMap = {
      local: FEBuildDev,
      legacy: FEBuildLegacy,
      production: FEBuildProd,
    };

    envMap[env] && envMap[env]();
  },

  /**
   * 一键构建页面，启动 zolo（控制台会重复）
   * @params {string}  env 环境变量
   * @params {Object} options 项目配置，传递到 zolo-core 使用
   */
  start(env = "production", options = {}) {
    const envMap = {
      legacy: FEBuildLegacy,
      production: FEBuildProd,
    };

    if (!envMap[env]) {
      envMap["production"]();
    } else {
      envMap[env]();
    }

    return ZoloCore.start(options);
  },
};
