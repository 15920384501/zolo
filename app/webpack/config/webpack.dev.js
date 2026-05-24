const path = require("path");
const { merge } = require("webpack-merge");
const webpack = require("webpack");

// 获取 webpack 基础配置
const baseConfig = require("./webpack.base");

// derServer 配置
const DEV_SERVER_CONFIG = {
  HOST: "127.0.0.1",
  PORT: 9002,
  HMR_PATH: "__webpack_hmr", // 官方规定
  TIMEOUT: 20000,
};

// 测试环境配置
const devConfig = merge({}, baseConfig);

// entry 配置需要加入 HMR
Object.keys(devConfig.entry).forEach((v) => {
  // 第三方包不作为 HMR 入口
  if (v !== "vendor") {
    const { HOST, PORT, HMR_PATH, TIMEOUT } = DEV_SERVER_CONFIG;
    devConfig.entry[v] = [
      // 主入口文件
      devConfig.entry[v],
      // HMR 更新入口，官方指定 HMR 路径
      `${require.resolve("webpack-hot-middleware/client")}?path=http://${HOST}:${PORT}/${HMR_PATH}&timeout=${TIMEOUT}&reload=true`,
    ];
  }
});

// webpack develop 环境配置
const webpackDevConfig = merge(devConfig, {
  // 指定开发环境
  mode: "development",

  devtool: "eval-cheap-module-source-map",

  // 开发阶段 output 配置
  output: {
    filename: "js/[name]_[chunkhash:8].bundle.js",
    path: path.resolve(process.cwd(), "./app/public/dist/dev/"), // 输出文件存储路径
    publicPath: `http://${DEV_SERVER_CONFIG.HOST}:${DEV_SERVER_CONFIG.PORT}/public/dist/dev/`,
    globalObject: "this",
  },
  plugins: [
    // 用于实现热模块替换（Hot Module Replacement 简称 HMR）
    // 允许应用程序运行时替换模块
    new webpack.HotModuleReplacementPlugin({
      multiStep: false,
    }),
  ],
});

module.exports = { DEV_SERVER_CONFIG, webpackDevConfig };
