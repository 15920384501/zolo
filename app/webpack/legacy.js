const webpack = require("webpack");
const webpackLegacyConfig = require("./config/webpack.legacy.js");

module.exports = () => {
  console.log("\nBuilding....\n");

  // js 兼容性（es6 以下） webpack配置构建
  webpack(webpackLegacyConfig, (err, stats) => {
    if (err) {
      console.log(err);
      return;
    }
    process.stdout.write(
      `${stats.toString({
        color: true, // 控制台输出彩色信息
        modules: false, // 不显示每个模块的打包信息
        children: false, // 不显示子编译任务的信息
        chunks: false, // 不显示每个代码块的信息
        chunkModules: true, // 显示代码快中的模块信息
      })}\n`,
    );
  });
};
