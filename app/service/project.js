module.exports = (app) => {
  const BaseService = require("./base.js")(app);
  const modelList = require("../../model/index.js")(app);
  return class projectService extends BaseService {
    /**
     * 根据 projectKey 获取具体项目配置
     */
    get(projectKey) {
      let projectConfig;
      for (let i = 0; i < modelList.length; i++) {
        let config = modelList[i]["project"]?.[projectKey];
        if (config) {
          projectConfig = config;
          break;
        }
      }

      return projectConfig;
    }
    /**
     * 请求统一模型下的项目列表（如无projectKey，获取全量）
     * @params projectKey 项目 key 值 (非必传)
     */
    getList(projectKey) {
      const projectList = modelList.reduce((preList, modelItem) => {
        const { project } = modelItem;

        // 当参数 projectKey 有值，则返回同模型下的所有项目
        // 无值，则全量返回
        if (projectKey && !project[projectKey]) {
          return preList;
        }
        for (let key in project) {
          preList.push(project[key]);
        }

        return preList;
      }, []);

      return projectList;
    }

    /**
     * 获取所有模型与项目的结构化数据
     */
    getModelList() {
      return modelList;
    }
  };
};
