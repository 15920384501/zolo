const { mergeWithRules } = require("webpack-merge");
const os = require("os");
const path = require("path");

// 生产环境现代构建 webpack 配置项
const webpackProdConfig = require("./webpack.prod");

// 记录最大线程数 给主线程留1 兼容低核心
const workerMaxCount = Math.max(1, os.cpus().length - 1);

/**
 * 生产环境 js 高兼容性包
 * 考虑到 esmodule-loader 不兼容低版本( es6以下 )
 * 切换 babel-loader 做低版本兼容
 * 替换 webpackProdConfig 中重复的内容
 */
module.exports = mergeWithRules({
  module: {
    rules: {
      test: "match",
      use: "replace",
    },
  },
})(webpackProdConfig, {
  target: ["web"],
  module: {
    rules: [
      {
        test: /\.js$/,
        include: [path.resolve(process.cwd(), "./app/pages"),path.resolve(__dirname, "../../pages")],
        use: [
          {
            // 使用多线程加快 js 转译速度
            loader: require.resolve("thread-loader"),
            options: {
              workers: workerMaxCount, // 最大线程数-1 给主线程留位置
              workerParallelJobs: 50, // 每个 worker 的并行任务数‘
              poolTimeout: 2000, // 定时删除闲置 worker 进程
            },
          },
          {
            loader: require.resolve("babel-loader"),
            options: {
              presets: [
                [
                  require.resolve("@babel/preset-env"),
                  {
                    targets: "> 0.25%, not dead",
                    useBuiltIns: "usage", // 按需引入 polyfill
                    corejs: 3, // core-js@3
                  },
                ],
              ],
              plugins: [require.resolve("@babel/plugin-transform-runtime")],
              cacheDirectory: true, // 启用缓存 加快二次构建
              cacheCompression: true, // 压缩缓存
            },
          },
        ],
      },
    ],
  },
});
