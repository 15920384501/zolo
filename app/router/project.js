module.exports = (app, router) => {
  const { project: projectController } = app.controller;
  // 请求具体项目配置文件
  router.get("/api/project", projectController.get.bind(projectController));

  // 请求统一模型下的项目列表（如无projectKey，获取全量）
  router.get("/api/project/list", projectController.getList.bind(projectController));

  // 请求项目模型列表
  router.get("/api/project/model_list", projectController.getModelList.bind(projectController));

  
};
