const _ = require("lodash");
const glob = require("glob");
const path = require("path");
const { sep } = path;

/**
 * project 继承 model 方法
 * @param {object} model 领域模型
 * @param {object} project 具体项目
 * @return {object} 继承 model 数据结构后的 project 对象
 */
function projectExtendModel(model, project) {
  return _.mergeWith({}, model, project, (modelValue, projectValue) => {
    // 处理特殊情况 - 数组合并
    if (Array.isArray(modelValue) && Array.isArray(projectValue)) {
      let result = [];

      // project 继承 model时，存在对应项新增、修改情况
      // 当 project 中存在，model 中缺失 => 该项新增
      // 当 project 中缺失，model 中存在 => 该项继承 model 不改变
      // 当 project 和 model 中同时存在同一项 => 更新该项

      // 处理更新和继承 model 情况
      for (let i = 0; i < modelValue.length; i++) {
        let modelItem = modelValue[i];
        let projectItem = projectValue.find(
          (item) => item.key === modelItem.key,
        );

        // 当该项同时存在时，递归调用 projectExtendModel 更新
        // 当该项在 project 中不存在，默认继承 model
        result.push(
          projectItem ? projectExtendModel(modelItem, projectItem) : modelItem,
        );
      }

      // 新增
      for (let i = 0; i < projectValue.length; i++) {
        let projectItem = projectValue[i];
        const modelItem = modelValue.find(
          (item) => item.key === projectItem.key,
        );
        // 当 project 中找不到与 model 相同的项，直接新增
        if (!modelItem) {
          result.push(projectItem);
        }
      }

      return result;
    }
  });
}

/**
 * 解析 model 配置，并返回组织且继承后的数据结构
 * [{
 *  model: ${model},
 *  project: {
 *    proj1Key: ${proj1},
 *    proj2Key: ${proj2}
 *  }
 * }, ...]
 */
module.exports = (app) => {
  const modelList = [];

  // 遍历业务 model 文件夹，获取 model 文件
  const businessModelPath = path.resolve(app.baseDir, `.${sep}model`);
  const businessFileList = glob.sync(path.resolve(businessModelPath, `.${sep}**${sep}**.js`));
  handleFileList(businessFileList);
  
  // 遍历文件列表，构造模型数据结构，挂载到 modelList 上
  function handleFileList(fileList) {
    if(!fileList?.length) return;
    
    fileList.forEach((file) => {
    // 转义 file 路径，修复因 glob 模块产生的正反斜杠问题
    const filePath = path.normalize(file);

    // 对 index.js 不做处理
    if (filePath.indexOf("index.js") > -1) return;

    // 区分配置类型（model / project）/
    const type = /model\.js$/.test(filePath) ? "model" : "project";

    if (type === "project") {
      const [, modelKey, projKey] =
        filePath.match(/[\\/]model[\\/](.+)[\\/]project[\\/](.+)\.js$/) || [];
      let menuItem = modelList.find((item) => item.model.key === modelKey);
      if (!menuItem) {
        // 初始化 model 数据结构
        menuItem = {};
        modelList.push(menuItem);
      }
      if (!menuItem.project) {
        // 初始化 project 数据结构
        menuItem.project = {};
      }
      menuItem.project[projKey] = require(path.resolve(filePath));
      menuItem.project[projKey].key = projKey; // 注入 projectKey
      menuItem.project[projKey].modelKey = modelKey; // 注入 modelKey
    }

    if (type === "model") {
      const modelKey = filePath.match(
        /[\\/]model[\\/](.+)[\\/]model\.js$/,
      )?.[1];

      let menuItem = modelList.find((item) => item.model.key === modelKey);
      if (!menuItem) {
        // 初始化 model 数据结构
        menuItem = {};
        modelList.push(menuItem);
      } else {
        // 提醒 modelKey 被覆盖
        console.log(
          `[model load error] modelKey: ${modelKey} has already been covered.`,
        );
      }
      menuItem.model = require(path.resolve(filePath));
      menuItem.model.key = modelKey; // 注入 modelKey
    }
  });
  }

  

  // 整理数据 project => 继承 model
  modelList.forEach((item) => {
    const { model, project } = item;
    for (let key in project) {
      project[key] = projectExtendModel(model, project[key]);
    }
  });

  return modelList;
};
