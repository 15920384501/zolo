import { ElMessage } from "element-plus";

export function showSuccessMsg(message = "操作成功") {
  ElMessage.success(message);
}
export function showErrorMsg(message = "请稍后重试") {
  ElMessage.error(message);
}
