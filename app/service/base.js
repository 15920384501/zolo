const superagent = require("superagent");
module.exports = () =>
  class BaseService {
    /**
     * service 基类
     * 统一收拢 service 层公共方法
     */
    constructor() {
      this.curl = superagent;
    }
  };
