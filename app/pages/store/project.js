import { defineStore } from "pinia";
import { ref } from "vue";

export const useProjectStore = defineStore("project", () => {
  // 菜单列表
  const projectList = ref([]);

  // 设置项目列表
  function setProjectList(list) {
    projectList.value = list;
  }

  return { projectList, setProjectList };
})