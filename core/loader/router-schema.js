const glob = require("glob");
const path = require("path");
const { sep } = path;

/**
 * router-schema loader
 * @param {object} app Koa实例
 *
 * 通过 'json-schema & ajv' 对 API 规则进行约束，配合 api-params-verify 中间件使用
 *
 * app/router-schema/**.js
 *
 * 输出：
 * app.routerSchema = {
 *  'api1': ${jsonSchema},
 *  'api2': ${jsonSchema},
 *  'api3': ${jsonSchema},
 *  'api4': ${jsonSchema},
 * }
 *
 */
module.exports = (app) => {
  // 文件放置位置：app/router-schema/**.js

  let routerSchema = {};

  // 获取 zolo router-schema 文件
  const zoloRouterSchemaPath = path.resolve(
    __dirname,
    "..", "..", "app", "router-schema"
  );
  const zoloFileList = glob.sync(
    path.resolve(zoloRouterSchemaPath, `.${sep}**.js`),
  );

  // 注册 zolo routerSchem，可以使用 'app.routerSchema' 访问
  zoloFileList.forEach((file) => {
    routerSchema = {
      ...routerSchema,
      ...require(path.resolve(file)),
    };
  });

  // 获取业务 router-schema 文件
  const businessRouterSchemaPath = path.resolve(
    app.businessPath,
    `router-schema`,
  );
  const businessFileList = glob.sync(
    path.resolve(businessRouterSchemaPath, `.${sep}**.js`),
  );

  // 注册业务 routerSchem，可以使用 'app.routerSchema' 访问
  businessFileList.forEach((file) => {
    routerSchema = {
      ...routerSchema,
      ...require(path.resolve(file)),
    };
  });
  

  //挂载 routerSchema 到 app
  app.routerSchema = routerSchema;
};
