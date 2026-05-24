const glob = require("glob");
const path = require("path");
const { sep } = path;
/**
 * controller loader
 * @param {object} app Koa实例
 *
 * controller 可通过 'app.controller.${目录}.${文件}' 访问
 *
 * 例子：
 * app/controller
 *  |
 *  | -- custom-module
 *      |
 *      | -- custom-controller.js
 *
 *  => app.controller.customModule.customController
 *
 */
module.exports = (app) => {
  // 文件放置位置：app/controller/**/**.js

  const controller = {};

  // 获取 zolo controller 文件
  const zoloControllerPath = path.resolve(
    __dirname,
    "..",
    "..",
    "app",
    "controller",
  );
  const zoloFileList = glob.sync(
    path.resolve(zoloControllerPath, `.${sep}**${sep}**.js`),
  );
  handleFileList(zoloFileList);

  // 获取业务 controller 文件
  const bussinessControllerPath = path.resolve(
    app.businessPath,
    `.${sep}controller`,
  );
  const businessFileList = glob.sync(
    path.resolve(bussinessControllerPath, `.${sep}**${sep}**.js`),
  );
  handleFileList(businessFileList);

  // 把内容加载到 app.controller
  function handleFileList(fileList) {
    if (!fileList?.length) return;

    fileList.forEach((file) => {
      // 提取文件名称
      let name = path.resolve(file);

      // 排除 controller 基类
      if (name.indexOf(`${sep}base.js`) > -1) {
        return;
      }

      // 截取路径 app/controller/custom-module/custom-controller.js => /custom-module/custom-controller
      name = name.substring(
        name.lastIndexOf(`controller${sep}`) + `controller${sep}`.length,
        name.lastIndexOf("."),
      );

      // 把 '-' 统一改为驼峰式，即custom-module/custom-controller.js => customModule/customController
      name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

      // 挂载 controller 到内存 app 对象中
      const names = name.split(sep);
      let temController = controller;
      for (let i = 0, len = names.length; i < len; i++) {
        if (i === len - 1) {
          // 文件
          const ControllerModule = require(path.resolve(file))(app);
          temController[names[i]] = new ControllerModule();
        } else {
          // 文件夹
          if (!temController[names[i]]) {
            temController[names[i]] = {};
          } else {
            temController = temController[names[i]];
          }
        }
      }
    });
  }

  app.controller = controller;
};
