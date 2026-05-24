module.exports = (app) => {
  /**
   * 运行时异常错误处理，做异常兜底
   * @params {object} app KOA 实例
   */
  return async (ctx, next) => {
    // 捕获异常
    try {
      await next();
    } catch (err) {
      // 异常处理
      const { status, message, detail } = err;
      app.logger.info(JSON.stringify(err));
      app.logger.info("[-- exception --]:", err);
      app.logger.info("[-- exception --]:", status, message, detail);

      // 访问不存在页面
      if (message && message.indexOf("template not found") > -1) {
        // 页面临时重定向
        // !! 当 homePage 不存在，返回 404，防止陷入重定向循环
        if (ctx.path.indexOf(app.options?.homePage) > -1) {
          ctx.status = 404;
          ctx.body = `<html>
                    <body>
                      <h1>404 - 您访问的页面不存在</h1>
                    </body>
                  </html>`;
          return;
        }

        ctx.status = 302;
        ctx.redirect(app.options?.homePage);
        return;
      }

      const resBody = {
        success: false,
        code: 50000,
        meesage: "网络异常，请稍后重试！",
      };
      ctx.status = 200;
      ctx.body = resBody;
    }
  };
};
