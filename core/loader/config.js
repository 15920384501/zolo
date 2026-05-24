const path = require("path");
const { sep } = path;

/**
 * config loader
 * @param {object} app Koa实例
 *
 * 配置区分 开发|测试|生产，通过env环境读取不同文件配置env.config
 * 通过env.config 覆盖 default.config 加载到 app.config 中
 *
 * 目录下对应的 config 配置
 * 默认配置 config/config.default.js
 * 本地配置 config/config.local.js
 * 测试配置 config/config.beta.js
 * 生产配置 config/config.prod.js
 *
 */
module.exports = (app) => {
  // 文件放置位置：config/**.js

  let defaultConfig = {};
  // 找到 zolo config 目录
  const zoloConfigPath = path.resolve(__dirname, "..", "..", "config");
  const zoloConfig = require(
    path.resolve(zoloConfigPath, "config.default.js"),
  );

  // 找到 业务 config 目录
  const businessConfigPath = path.resolve(app.baseDir, `.${sep}config`);

  try {
    // 获取业务 default.config，合并到 defaultConfig
    defaultConfig = {
      ...zoloConfig,
      ...require(path.resolve(businessConfigPath, `config.default.js`)),
    };
  } catch (e) {
    console.log("[exception] there is no default config file");
  }

  // 获取业务 env.config
  let envConfig = {};
  try {
    if (app.env.isLocal()) {
      // 本地环境
      envConfig = require(path.resolve(businessConfigPath, `config.local.js`));
    } else if (app.env.isBeta()) {
      // 测试环境
      envConfig = require(path.resolve(businessConfigPath, `config.beta.js`));
    } else if (app.env.isProduction()) {
      // 生产环境
      envConfig = require(path.resolve(businessConfigPath, `config.prod.js`));
    }
  } catch (e) {
    console.log("[exception] Failed to add the environment config file");
  }

  // 覆盖并加载 config 配置
  app.config = Object.assign({}, defaultConfig, envConfig);
};
