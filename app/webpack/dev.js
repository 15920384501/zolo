const express = require("express");
const path = require("path");
const webpack = require("webpack");
const consoler = require("consoler");
const devMiddleware = require("webpack-dev-middleware");
const hotMiddleware = require("webpack-hot-middleware");

// 从 webpack.dev.js 获取 webpack 开发阶段配置和 devServer 配置
const {
  DEV_SERVER_CONFIG,
  webpackDevConfig,
} = require("./config/webpack.dev.js");

const compiler = webpack(webpackDevConfig);

module.exports = () => {
  const app = express();

  // 指定静态文件目录
  app.use(express.static(path.join(__dirname, "../public/dist")));

  // 引用 devMiddleware 中间件（监控文件改动）
  app.use(
    devMiddleware(compiler, {
      // 落地文件
      writeToDisk: (filePath) => filePath.endsWith(".tpl"),

      // 资源路径
      publicPath: webpackDevConfig.output.publicPath,

      // headers 配置
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods":
          "GET, POST, PUT, DELETE, PATCH, OPTIONS",
        "Access-Control-Allow-Headers":
          "X-Requested-With, content-type, Authorization",
      },
      stats: {
        color: true,
      },
    }),
  );

  // 引用 hotMiddleware 中间件（实现热更新通讯）
  app.use(
    hotMiddleware(compiler, {
      path: `/${DEV_SERVER_CONFIG.HMR_PATH}`,
      log: () => {},
    }),
  );

  consoler.info("请等待 Webpack 初次构建完成.......");

  const { PORT: port } = DEV_SERVER_CONFIG;

  // 本地开发启动devServer
  app.listen(port, () => {
    console.log(`app listening on port ${port}`);
  });
};
