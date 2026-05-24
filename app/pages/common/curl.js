import { ElMessage } from "element-plus";
import md5 from "md5";

/**
 * 前端封装 curl 方法
 * @params options.url 请求地址
 * @params options.method 请求方法
 * @params options.headers 请求头
 * @params options.query url字符串参数
 * @params options.data body data
 * @params options.responseType response 数据类型
 * @params options.timeout 请求超时时间
 * @params options.errorMessage "请求失败提示信息"
 */

export default ({
  url,
  method = "post",
  headers = {},
  query = {},
  data = {},
  responseType = "json",
  timeout = 60000,
  errorMessage = "网络异常",
}) => {
  // 接口签名处理
  const signKey = "mo2az28cwnos8z118428u2w4j424ff";
  const st = Date.now();

  // 构造请求参数
  const ajaxSetting = {
    url,
    method,
    data,
    responseType,
    timeout,
    errorMessage,
    params: query,
    headers: {
      ...headers,
      s_sign: md5(`${signKey}_${st}`),
      s_t: st,
    },
  };

  return axios
    .request(ajaxSetting)
    .then((res) => {
      const resData = res.data || {};

      const { success } = resData;

      // 服务端返回
      if (!success) {
        let { code, message } = resData;
        code = Number(code);

        switch (code) {
          case 442: {
            ElMessage.error("请求参数异常");
            break;
          }
          case 445: {
            ElMessage.error("请求不合法");
            break;
          }
          case 50000: {
            ElMessage.error(message);
            break;
          }
          default: {
            ElMessage.error(errorMessage);
            break;
          }
        }

        return Promise.resolve({ success, code, message });
      }

      // 请求成功
      const { data, metadata } = resData;
      return Promise.resolve({ success, data, metadata });
    })
    .catch((err) => {
      // 请求不成功
      const { message } = err;

      // 请求超时
      if (message.match(/timeout/)) {
        return Promise.resolve({
          message: "Request Timeout",
          code: 504,
        });
      }

      return Promise.resolve(err);
    });
};

