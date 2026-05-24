const glob = require("glob");
const path = require("path");
const { sep } = path;
/**
 * service loader
 * @param {object} app Koa实例
 *
 * service 可通过 'app.service.${目录}.${文件}' 访问
 * 例子：
 * app/service
 *  |
 *  | -- custom-module
 *      |
 *      | -- custom-service.js
 *
 *  => app.service.customModule.customService
 *
 */
module.exports = (app) => {
  // 文件放置位置：app/service/**/**.js

  const service = {};

  // 获取 zolo service 路径
  const zoloServicePath = path.resolve(
    __dirname,
    "..",
    "..",
    "app",
    "service",
  );
  // 加载业务 service 文件
  const zoloFileList = glob.sync(
    path.resolve(zoloServicePath, `.${sep}**${sep}**.js`),
  );
  handleFileList(zoloFileList);

  // 获取业务 service 路径
  const businessServicePath = path.resolve(app.businessPath, `service`);
  // 加载业务 service 文件，读取 app/service/**/**.js 下所有文件
  const businessFileList = glob.sync(
    path.resolve(businessServicePath, `.${sep}**${sep}**.js`),
  );
  handleFileList(businessFileList);

  // 把文件列表内容加载到app.service
  function handleFileList(fileList) {
    if(!fileList?.length) return;

    fileList.forEach((file) => {
      // 提取文件名称
      let name = path.resolve(file);

      // 排除 controller 基类
      if (name.indexOf(`${sep}base.js`) > -1) {
        return;
      }

      // 截取路径 app/service/custom-module/custom-service.js => /custom-module/custom-service
      name = name.substring(
        name.lastIndexOf(`service${sep}`) + `service${sep}`.length,
        name.lastIndexOf("."),
      );

      // 把 '-' 统一改为驼峰式，即custom-module/custom-service.js => customModule.customService
      name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

      // 挂载 service 到内存 app 对象中
      const names = name.split(sep);
      let temService = service;
      for (let i = 0, len = names.length; i < len; i++) {
        if (i === len - 1) {
          const ServiceModule = require(path.resolve(file))(app);
          temService[names[i]] = new ServiceModule();
        } else {
          if (!temService[names[i]]) {
            temService[names[i]] = {};
          } else {
            temService = temService[names[i]];
          }
        }
      }
    });
  }

  app.service = service;
};
