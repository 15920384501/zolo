module.exports = (app) => {
  const BaseController = require("./base")(app);
  return class projectController extends BaseController {
    /**
     * 根据 projectKey 获取具体项目配置
     */
    get(ctx) {
      const { proj_key: projectKey } = ctx.request.query;
      const { project: projectService } = app.service;
      const projectItem = projectService.get(projectKey);

      if (!projectItem) {
        this.fail(ctx, "获取项目失败", 50000);
        return;
      }

      this.success(ctx, projectItem);
    }
    /**
     * 请求统一模型下的项目列表（如无projectKey，获取全量）
     */
    getList(ctx) {
      const { proj_key: projKey } = ctx.request.query;
      const { project: projectService } = app.service;
      const projectList = projectService.getList(projKey);

      // 构建关键 list
      const dtoProjectList = projectList.map((projectItem) => {
        const { modelKey, key, name, desc, homePage } = projectItem;
        return { modelKey, key, name, desc, homePage };
      });

      return this.success(ctx, dtoProjectList);
    }
    /**
     * 获取所有模型与项目的结构化数据
     * @param {object} ctx 上下文
     */
    async getModelList(ctx) {
      const { project: projectService } = app.service;
      const modelList = await projectService.getModelList();

      // 根据业务构造数据，只返回关键数据
      const dtoModelList = modelList.reduce((preList, item) => {
        const { model, project } = item;

        // 构造 model 关键数据
        const { key, name, desc } = model;
        const dtoModel = { key, name, desc };

        // 构造 model 关键数据
        const dtoProject = {};
        for (let projKey in project) {
          const { key, name, desc, homePage } = project[projKey];
          dtoProject[projKey] = { key, name, desc, homePage };
        }

        // 整合返回结构
        preList.push({
          model: dtoModel,
          project: dtoProject,
        });

        return preList;
      }, []);

      this.success(ctx, dtoModelList);
    }
  };
};
