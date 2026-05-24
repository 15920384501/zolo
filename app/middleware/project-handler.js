module.exports = (app) => {
  /**
   * 业务接口参数处理 只对 /proj 标识的接口进行处理
   */
  return async (ctx, next) => {
    if (ctx.path.indexOf("/proj/") < 0) {
      return await next();
    }

    const { proj_key: projectKey } = ctx.request.headers;

    if (!projectKey) {
      ctx.status = 200;
      ctx.body = {
        code: 445,
        message: "proj_key not found",
        success: false,
      };
      return;
    }

    ctx._projectKey = projectKey;

    await next();
  };
};
