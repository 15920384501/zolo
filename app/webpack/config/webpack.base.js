const glob = require("glob");
const path = require("path");
const webpack = require("webpack");
const { VueLoaderPlugin } = require("vue-loader");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { mergeWithRules } = require("webpack-merge");

// 动态生成 pageEntries htmlWebpackPluginList
const pageEntries = {};
const htmlWebpackPluginList = [];

// 获取 zolo 的所有入口文件 (entry.**.js)
const zoloEntryList = glob.sync(
  path.resolve(__dirname, "../../pages/**/entry.*.js"),
);
handleFileList(zoloEntryList);

// 获取业务 的所有入口文件 (entry.**.js)
const businessEntryList = glob.sync(
  path.resolve(process.cwd(), "./app/pages/**/entry.*.js"),
);
handleFileList(businessEntryList);

// 解析文件列表，添加到 entry 和 htmlWebpackPlugin
function handleFileList(fileList) {
  fileList.forEach((file) => {
    const entryName = path.basename(file, ".js");

    // 构造 entry 参数 保证唯一 防止重复
    let unique = entryName;
    let index = 1;
    while (pageEntries[entryName]) {
      unique = `${entryName}_${index++}`;
    }
    pageEntries[unique] = file;

    // 构造最终渲染的页面文件
    htmlWebpackPluginList.push(
      new HtmlWebpackPlugin({
        // 插件产物输出路径
        filename: path.resolve(
          process.cwd(),
          "./app/public/dist/",
          `${entryName}.tpl`,
        ),
        // 插件使用的模版文件
        template: path.resolve(__dirname, "../../view/entry.tpl"),
        // 要注入的代码块
        chunks: [entryName],
        favicon: path.resolve(__dirname, "../../public/static/logo.png")
      }),
    );
  });
}

let businessWebpackConfig = {};

try {
  businessWebpackConfig = require(
    path.resolve(process.cwd(), "./app/webpack.config.js"),
  );
} catch (e) {
  console.error(e);
}

/**
 * webpack 基础配置
 */
module.exports = mergeWithRules({
  // merge 合并规则
  module: {
    target: "replace",
    rules: {
      resourceQuery: "match",
      test: "match", // 通过 test 字段匹配规则
      use: "append", // 如果匹配替换相应的规则
    },
  },
})(
  {
    // 入口配置
    entry: pageEntries,
    // 模块解析配置
    module: {
      rules: [
        {
          test: /\.vue$/,
          use: {
            loader: require.resolve("vue-loader"),
          },
        },
        {
          test: /\.js$/,
          // 只对业务代码进行 babel，加快 webpack 打包速度
          include: [
            path.resolve(process.cwd(), "./app/pages"),
            path.resolve(__dirname, "../../pages"),
          ],
          use: {
            loader: require.resolve("babel-loader"),
          },
        },
        {
          //  使用 webpack5 的 asset 模块替换 url-loader
          test: /\.(png|jpe?g|gif)(\?.+)?$/,
          type: "asset", // 自动选择 inline|resource
          parser: {
            dataUrlCondition: {
              maxSize: 10 * 1024,
            },
          },
        },
        {
          //  使用 webpack5 的 asset 模块替换 file-loader
          test: /\.(eot|svg|ttf|woff|woff2)(\?\S*)?$/,
          type: "asset", // 自动选择 inline|resource
        },
        {
          test: /\.css$/,
          use: [require.resolve("style-loader"), require.resolve("css-loader")],
        },
        {
          test: /\.less$/,
          use: [
            require.resolve("style-loader"),
            require.resolve("css-loader"),
            require.resolve("less-loader"),
          ],
        },
      ],
    },
    // 产物输出路径
    output: {},
    // 配置如何解析文件的引用获取绝对路径
    resolve: {
      extensions: [".js", ".vue", ".less", ".css"],
      alias: {
        vue: require.resolve("vue"),
        moment: require.resolve("moment"),
        $zoloPage: path.resolve(__dirname, "../../pages"),
        $zoloCommon: path.resolve(__dirname, "../../pages/common"),
        $zoloStore: path.resolve(__dirname, "../../pages/store"),
        $zoloBoot: path.resolve(__dirname, "../../pages/boot.js"),
        $zoloWidgets: path.resolve(__dirname, "../../pages/widgets"),
        "zolo-widgets": path.resolve(
          __dirname,
          "../../pages/widgets/widget-config.js",
        ),
        // !! 引入业务方文件 方案一配置
        // $busienssPages: path.resolve(process.cwd(), "./app/pages"),
        $businessPath: path.resolve(process.cwd()),
      },
    },
    // 配置 webpack 插件
    plugins: [
      // 配合 vue-loader 解析 .vue 文件
      new VueLoaderPlugin(),
      // 把第三方库暴露在 window content 下
      new webpack.ProvidePlugin({
        Vue: "vue",
        axios: "axios",
        _: "lodash",
      }),
      // 定义全局常量
      new webpack.DefinePlugin({
        __VUE_OPTIONS_API__: "true", // 支持 vue 解析 optionsAPI
        __VUE_PROD_DEVTOOLS__: "false", // 禁用 Vue Devtools 调试工具
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false", // 禁用生产环境显示 “水合” 信息
      }),
      // 生成最终渲染的页面模版
      ...htmlWebpackPluginList,
    ],
    // 配置打包输出优化（配置代码分隔，模块合并，缓存，TreeShaing，压缩等优化策略）
    optimization: {
      splitChunks: {
        chunks: "all", // 选择哪些 chunk 进行优化 all async initial
        // minSize: 20 * 1024,
        // maxSize: 1024 * 1024,
        maxAsyncRequests: 10, // 按需加载时的最大并行请求数
        maxInitialRequests: 10, // 入口点的最大并行请求数
        cacheGroups: {
          // vue 单独分包 体积稳定 长期储存 兼容vue2/3
          vue: {
            name: "vue",
            test: (module) => {
              return (
                module.resource &&
                /[\\/]node_modules[\\/]/.test(module.resource) &&
                (/[\\/]vue[\\/]/.test(module.resource) ||
                  /[\\/]vuex[\\/]/.test(module.resource) ||
                  /[\\/]@vue[\\/]/.test(module.resource) ||
                  /[\\/]pinia[\\/]/.test(module.resource) ||
                  /[\\/]vue-router[\\/]/.test(module.resource))
              );
            },
            priority: 30,
            reuseExistingChunk: true,
          },
          vendor: {
            name: "vendor",
            test: /[\\/]node_modules[\\/]/, // 匹配规则 匹配文件路径| chunk 名称
            priority: 20, // 一个模块属于多个缓存组时的分包优先级
            reuseExistingChunk: true, // 当 chunk 从 主 bundle拆分出来时 是否被复用
            enforce: true, // 是否无视相关选项强制执行
          },
          common: {
            name: "common",
            priority: 10,
            minChunks: 2, // 拆分前必须共享模块的最小 chunks 数
            minSize: 1000, // 生成 chunk 的最小体积 bytes 为单位
            reuseExistingChunk: true, // 当 chunk 从 主 bundle 拆分出来时 是否被复用
            enforce: true, // 是否无视相关选项强制执行
          },
        },
      },
    },
  },
  businessWebpackConfig,
);
