import axios from "axios";
import md5 from "md5";
import { showErrorMsg } from "./message.js";

// 重写 api，防止 "/api" 重复
function rewriteApi(url) {
  if (typeof url !== "string") return url;

  return url.replace(/^(\/api)+/, "");
}

class HttpClient {
  /**
   * 页面端请求类封装
   * @params options.baseURL 请求路径前缀
   * @params options.headers 请求头
   * @params options.responseType response 数据类型
   * @params options.timeout 请求超时时间
   * @params options.errorMessage 请求失败提示信息
   */
  constructor({
    baseURL = "/api",
    responseType = "json",
    timeout = 60000,
    errorMessage = "网络异常",
    headers = { "Content-Type": "application/json" },
  } = {}) {
    // 初始化 axios
    this.instance = axios.create({
      baseURL,
      timeout,
      responseType,
      headers,
    });
    this.defaultErrorMessage = errorMessage;

    this._initializeInterceptors();
  }

  /**
   * 定义请求拦截、响应拦截
   */
  _initializeInterceptors() {
    // --- 请求拦截器 ---
    this.instance.interceptors.request.use(
      (config) => {
        // 签名逻辑
        const signKey = "mo2az28cwnos8z118428u2w4j424ff";
        const st = Date.now();

        // 确保 headers 对象存在
        config.headers = config.headers || {};
        config.headers["s_sign"] = md5(`${signKey}_${st}`);
        config.headers["s_t"] = st;

        if (config?.url?.indexOf?.("/proj/") > -1 && window._projectKey) {
          config.headers["proj_key"] = window._projectKey;
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // --- 响应拦截器 ---
    this.instance.interceptors.response.use(
      (response) => {
        const resData = response.data || {};
        const { success, code, message, data, metadata } = resData;

        // 服务端返回
        if (!success) {
          // 获取本次请求特定错误提示，如果没有则使用默认值
          const customErrorMsg =
            response.config?.errorMessage ?? this.defaultErrorMessage;
          this._handleBussinessError(code, message, customErrorMsg);

          return {
            code: Number(code),
            data: null,
            metadata: null,
            message,
            success,
          };
        }

        // 请求成功
        return { code: 200, message: "ok", data, metadata, success };
      },
      (error) => {
        let msg = "网络异常";
        let code = 500;

        if (error.message?.includes("timeout")) {
          msg = "请求超时";
          code = 504;
        } else if (error.response) {
          // 处理 HTTP 状态码错误（404，500 等）
          code = error.response.status;
          msg = error.response.statusText || "服务器错误";
        }
        showErrorMsg(msg);

        return Promise.resolve({ code, message: msg });
      },
    );
  }

  /**
   * 统一错误处理逻辑
   * @param {number} code 错误码
   * @param {string} serverMessage 后端返回的 message
   * @param {string} customErrorMessage 前端传入的自定义兜底 message
   */
  _handleBussinessError(code, message, customErrorMsg) {
    // 错误信息映射
    const errorCodeMap = {
      404: "请求地址异常",
      442: "请求参数异常",
      445: "请求不合法",
    };
    const msg =
      errorCodeMap[Number(code)] || message || customErrorMsg || "系统繁忙";
    showErrorMsg(msg);
  }

  //  --- 封装通用方法 ---
  request(config) {
    return this.instance.request(config);
  }

  get({ url, query = {}, ...config }) {
    url = rewriteApi(url);
    return this.instance.get(url, { params: query, ...config });
  }

  post({ url, data = {}, ...config }) {
    url = rewriteApi(url);
    return this.instance.post(url, data, config);
  }
  put({ url, data = {}, ...config }) {
    url = rewriteApi(url);
    return this.instance.put(url, data, config);
  }
  delete({ url, data = {}, ...config }) {
    url = rewriteApi(url);
    return this.instance.delete(url, { data, ...config });
  }
}

export default HttpClient;

// 默认导出单例
export const $http = new HttpClient();
