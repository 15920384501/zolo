const md5 = require("md5");

module.exports = (app) => {
  /**
   * API 签名合法性校验
   */
  return async (ctx, next) => {
    // 只校验 API 请求
    if (ctx.path.indexOf("/api") < 0) {
      return await next();
    }

    const { path, method } = ctx;
    const { headers } = ctx.request;
    const { s_sign: sSign, s_t: st } = headers;

    const signKey = "mo2az28cwnos8z118428u2w4j424ff";
    const signature = md5(`${signKey}_${st}`);
    app.logger.info(`[${method} ${path}] signature: ${signature}`);

    if (
      !sSign ||
      !st ||
      signature !== sSign.toLowerCase() ||
      Date.now() - st > 600000
    ) {
      let message =
        Date.now() - st > 600000 ? "API Timeout!" : "Signature Not Correct!!";
      ctx.status = 200;
      ctx.body = {
        success: false,
        code: 445,
        message,
      };
      return;
    }

    await next();
  };
};
