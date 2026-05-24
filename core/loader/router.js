const KoaRouter = require("koa-router");
const glob = require("glob");
const path = require("path");
const { sep } = path;

/**
 * router loader
 * @param {object} app Koa实例
 *
 * 解析所有 app/router 下所有 js 文件，加载到 KoaRouter 下
 */

module.exports = (app) => {
  // 实例化 KoaRouter
  const router = new KoaRouter();

  // 找到 zolo 路由文件路径
  const zoloRouterPath = path.resolve(__dirname, "..", "..", "app", "router");

  // 注册所有 zolo 路由
  const zoloFileList = glob.sync(
    path.resolve(zoloRouterPath, `.${sep}**${sep}**.js`),
  );
  zoloFileList.forEach((file) => {
    require(path.resolve(file))(app, router);
  });

  // 找到业务路由文件路径
  const businessRouterPath = path.resolve(app.businessPath, `router`);

  // 注册所有业务路由
  const businessFileList = glob.sync(
    path.resolve(businessRouterPath, `.${sep}**${sep}**.js`),
  );
  businessFileList.forEach((file) => {
    require(path.resolve(file))(app, router);
  });

  // 请求地址兜底
  router.all("/api/*", async (ctx) => {
    ctx.status = 200;
    ctx.body = {
      code: 404,
      success: false,
      message: `API Not Found: [${ctx.request.method}] ${ctx.request.path}`,
    };
  });

  // 路由兜底（健壮性）
  router.get("/*", async (ctx, next) => {
    if (ctx.path === "/") {
      ctx.status = 404;
      ctx.body = "404 Not Found";
      return;
    }

    ctx.status = 302; // 临时重定向
    ctx.redirect("/");
  });

  // 路由注册到 app 上
  app.use(router.routes());
  app.use(router.allowedMethods());
};
