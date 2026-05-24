<template>
  <el-config-provider :locale="zhCn">
    <header-view
      :project-name="projectName"
      @menu-select="onMenuSelect"
      @project-select="handleProjectSelect"
    >
      <template #main-content>
        <router-view></router-view>
      </template>
    </header-view>
  </el-config-provider>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import { $http } from "$zoloCommon/http.js";
import { useProjectStore } from "$zoloStore/project.js";
import { useMenuStore } from "$zoloStore/menu.js";
import HeaderView from "./complex-view/header-view/header-view.vue";

const router = useRouter();
const route = useRoute();

const projectName = ref(""); // 项目名称

const menuStore = useMenuStore();
const projectStore = useProjectStore();

onMounted(() => {
  if(!route.query?.proj_key) {
    //!! 鉴权（后续）
    const { origin } = window.location
    window.location.replace(`${origin}/view/project-list`)
    return;
  }
  getProjectList();
  getProjectConfig();
});



// 请求 /api -> /project/list 并缓存在 projectStore 中
async function getProjectList() {
  const res = await $http.get({
    url: "/project/list",
    query: {
      proj_key: route.query.proj_key,
    },
  });

  if (!res || !res.success || !res.data) {
    return;
  }

  projectStore.setProjectList(res.data);
}

// 请求 /api/project 并缓存到 menuStore 中
async function getProjectConfig() {
  const res = await $http.get({
    url: "/project",
    query: {
      proj_key: route.query.proj_key,
    },
  });

  if (!res || !res.success || !res.data) {
    return;
  }

  const { name, menu } = res.data;
  projectName.value = name; // 修改项目名称

  menuStore.setMenuList(menu);
}

// 点击菜单项回调方法
function onMenuSelect(menuItem) {
  const { key, moduleType, customConfig } = menuItem;
  

  // 当前页面 不做处理
  if (key === route.query.key) return;

  const pathMap = {
    iframe: "/iframe",
    schema: "/schema",
    sider: "/sider",
    custom: customConfig?.path,
  };


  router.push({
    path: `/view/dashboard${pathMap[moduleType]}`,
    query: {
      key,
      proj_key: route.query.proj_key,
    },
  });
}

// 点击项目切换回调方法
async function handleProjectSelect(proj_key) {

  // warn 需优化获取 menu 首项过程
  const res = await $http.get({
    url: "/project",
    query: {
      proj_key,
    },
  });


  if (!res || !res.success || !res.data) {
    return;
  }

  const { key, homePage, menu } = res.data;
  if (!key || !homePage || !menu) return;

  const firstItem = menuStore.findFirstMenuItem(menu); // 查找第一个 module 类型菜单项
  const { origin } = window.location;
  
  // 页面重载
  window.location.replace(
    `${origin}${homePage}?proj_key=${key}&&key=${firstItem?.key}`,
  );
}
</script>

<style lang="less" scoped>
:deep(.el-main) {
  padding: 0;
}
</style>
