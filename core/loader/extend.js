const glob = require("glob");
const path = require("path");
const { sep } = path;
/**
 * extend loader
 * @param {object} app Koa实例
 *
 * 加载所有 extend，可以通过 'app.extend.${文件}' 访问
 *
 * 例子：
 * app/extend，可以通过
 *  |
 *  | -- custom-extend.js
 *
 *  => app.extend.customExtend 访问
 *
 */
module.exports = (app) => {
  // 文件放置格式： app/extend/**.js

  // 获取 zolo extend 文件
  const zoloExtendPath = path.resolve(__dirname, "..", "..", "app", "extend");
  const zoloFileList = glob.sync(
    path.resolve(zoloExtendPath, `.${sep}**.js`),
  );
  handleFileList(zoloFileList);

  // 获取业务 extend 文件
  const businessExtendPath = path.resolve(app.businessPath, `.${sep}extend`);
  const businessFileList = glob.sync(
    path.resolve(businessExtendPath, `.${sep}**.js`),
  );
  handleFileList(businessFileList);

  // 遍历所有文件目录，把内容加载到app.extend
  function handleFileList(fileList) {
    if (!fileList?.length) return;

    fileList.forEach((file) => {
      // 提取文件名称
      let name = path.resolve(file);

      // 截取路径 app/extend/custom-extend.js => /custom-extend
      name = name.substring(
        name.lastIndexOf(`extend${sep}`) + `extend${sep}`.length,
        name.lastIndexOf("."),
      );

      // 把 '-' 统一改为驼峰式，即custom-extend.js => customExtend
      name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

      // 过滤 app 已经存在的 key
      /**
       * 疑惑
       * if(name in app)
       * if(app.hasOwnProperty(name))
       *  for (let key in app) {
       *   if (key === name) {
       *    console.log(`[extend load error] name: ${name} is already in app`);
       *    return;
       *   }
       * }
       * 是否更加便捷
       */
      if (name in app) {
        console.log(`[extend load error] name: ${name} is already in app`);
        return;
      }

      // 挂载 extend 到 app 上
      app[name] = require(path.resolve(file))(app);
    });
  }
};
