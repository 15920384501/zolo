const path = require("path");
const { mergeWithRules } = require("webpack-merge");
const os = require("os");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CleanWebpackPlugin = require("clean-webpack-plugin");
const CssMinimizerWebpackPlugin = require("css-minimizer-webpack-plugin");
const HtmlWebpackInjectAttributesPlugin = require("html-webpack-inject-attributes-plugin");
const TerserWebpackPlugin = require("terser-webpack-plugin");

// 记录最大线程数 给主线程留1 兼容低核心
const workerMaxCount = Math.max(1, os.cpus().length - 1);

// 获取 webpack 配置基类
const baseConfig = require("./webpack.base.js");

// 用于合并的 webpack 配置
const mergeConfig = {
  // 指定生产环境
  mode: "production",
  // 指定输出环境
  target: ["web", "es2015"],
  // 生产环境 output 配置
  output: {
    filename: "js/[name]__[chunkhash:8].bundle.js",
    path: path.join(process.cwd(), "./app/public/dist/prod/"),
    publicPath: "/dist/prod/", // 以 runtime(运行时) 或 loader(载入时) 所创建的每个 URL 的前缀
    crossOriginLoading: "anonymous", // 允许不携带cookie跨域请求资源
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: require.resolve("css-loader"),
            options: {
              importLoader: 1,
            },
          },
        ],
      },
      {
        test: /\.less$/,
        use: [MiniCssExtractPlugin.loader, require.resolve("css-loader"), require.resolve("less-loader")],
      },
      {
        test: /\.js$/,
        include: [path.resolve(__dirname, "../../pages")],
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
            // 使用更快速的 esbuild-loader 替代 babel-loader
            loader: require.resolve("esbuild-loader"),
            options: {
              loader: "js",
              target: "es2015",
            },
          },
        ],
      },
    ],
  },
  plugins: [
    // 每次 build 前，清空 public/dist 目录
    new CleanWebpackPlugin(["public/dist"], {
      root: path.resolve(process.cwd(), "./app"),
      exclude: [], // 排除目录
      verbose: true,
      dry: false,
    }),
    // 提取 css 公共部分，有效利用缓存
    new MiniCssExtractPlugin({
      filename: "css/[name]_[chunkhash].bundle.css",
    }),

    // 浏览器在请求资源时不发送用户的身份凭证
    new HtmlWebpackInjectAttributesPlugin({
      crossorgin: "anonymous",
    }),
  ],
  optimization: {
    minimize: true,
    // 资源压缩阶段的插件列表
    minimizer: [
      new TerserWebpackPlugin({
        parallel: true, // 利用多核 CPU 的优势加快压缩速度
        terserOptions: {
          compress: {
            drop_console: true, // 去掉 console.log 内容
          },
        },
      }),
      // 优化并压缩 css 资源
      new CssMinimizerWebpackPlugin(),
    ],
    runtimeChunk: "single", // 避免 runtime 代码导致缓存失败
  },

  performance: {
    hints: false, // 关闭体积过大提示，可改成 "warning"
  },

  cache: {
    type: "filesystem", // 构建缓存落盘，加快二次构建
  },

  // webpack 给 worker 分配的最大并发任务数
  // 设置为 workers + 2，避免过载或闲置
  parallelism: workerMaxCount === 1 ? 1 : workerMaxCount + 2,
};

// 生产环境 webpack 配置
const webpackProdConfig = mergeWithRules({
  // merge 合并规则
  module: {
    target: "replace",
    rules: {
      test: "match", // 通过 test 字段匹配规则
      use: "replace", // 如果匹配替换相应的规则
    },
  },
})(baseConfig, mergeConfig);

if (process.env.MEASURE) {
  // 当需要测量生产环境构建各模块所需时间
  const SpeedMeasurePlugin = require("speed-measure-webpack-plugin");
  const smp = new SpeedMeasurePlugin();
  module.exports = smp.wrap(webpackProdConfig);
} else {
  module.exports = webpackProdConfig;
}
