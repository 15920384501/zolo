const Ajv = require("ajv");
const ajv = new Ajv();

/**
 * API 参数校验
 */
module.exports = (app) => async (ctx, next) => {
  const $schema = "http://json-schema.org/draft-07/schema#";

  // 只校验 API 请求
  if (ctx.path.indexOf("/api") < 0) {
    return await next();
  }

  // 获取请求参数
  const { body, query, headers } = ctx.request;
  const { path, method } = ctx;

  app.logger.info(`[${method} ${path}] body: ${JSON.stringify(body)}`);
  app.logger.info(`[${method} ${path}] query: ${JSON.stringify(query)}`);
  app.logger.info(`[${method} ${path}] headers: ${JSON.stringify(headers)}`);

  const schema = app.routerSchema[path]?.[method.toLowerCase()];
  if (!schema) {
    return await next();
  }

  let valid = true;
  let validate; // ajv 校验器

  // 校验 body
  if (valid && body && schema.body) {
    schema.body.$schema = $schema;
    validate = ajv.compile(schema.body);
    valid = validate(body);
  }

  // 校验 query
  if (valid && query && schema.query) {
    schema.query.$schema = $schema;
    validate = ajv.compile(schema.query);
    valid = validate(query);
  }

  // 校验 headers
  if (valid && headers && schema.headers) {
    schema.headers.$schema = $schema;
    validate = ajv.compile(schema.headers);
    valid = validate(headers);
  }

  if (!valid) {
    ctx.status = 200;
    ctx.body = {
      success: false,
      code: 442,
      message: `request validate fail: ${ajv.errorsText(validate.errors)}`,
    };
    return;
  }

  await next();
};
