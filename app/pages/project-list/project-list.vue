<template>
  <header-container title="项目列表">
    <template #main-content>
      <div v-loading="loading">
        <div v-for="item in modelList" :key="item.model?.key">
          <!-- 展示 model -->
          <div class="model-panel">
            <el-row type="flex" align="middle">
              <div class="title">{{ item.model?.name }}</div>
            </el-row>
            <div class="divider"></div>
          </div>

          <!-- 展示 project -->
          <el-row class="project-list" flex>
            <el-card
              v-for="projectItem in item.project"
              :key="projectItem.key"
              class="project-card"
            >
              <template #header>
                <div class="title">
                  <span>{{ projectItem.name }}</span>
                </div>
              </template>
              <div class="content">
                {{ projectItem.desc ?? "------" }}
              </div>
              <template #footer>
                <el-row justify="end">
                  <el-button type="primary" @click="onEnter(projectItem)" link
                    >进入</el-button
                  >
                </el-row>
              </template>
            </el-card>
          </el-row>
        </div>
      </div>
    </template>
  </header-container>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useMenuStore } from "$zoloStore/menu.js"; // ***
import { $http } from "$zoloCommon/http.js";
import { ZoloHeaderContainer as HeaderContainer } from "zolo-widgets";

const menuStore = useMenuStore(); // ***

const loading = ref(false);
const modelList = ref([]);
async function getModelList() {
  loading.value = true;
  const res = await $http.get({
    url: "/project/model_list",
    errorMessage: "获取项目列表失败",
  });

  if (!res || !res.success || !res.data) {
    return;
  }
  loading.value = false;

  modelList.value = res.data;
}
onMounted(() => {
  getModelList();
});

// 点击进入项目
async function onEnter(projectItem) {
  const { key } = projectItem;

  if (!key) {
    return;
  }

  // warn 需优化获取 menu 首项过程
  const { menu, homePage } = await getProjectMenu(key); // ***
  if (!menu || !homePage) return;

  const { origin } = window.location;

  // 查找项目下第一个 module 菜单项
  const firstMenuItem = menuStore.findFirstMenuItem(menu);

  // 打开项目页面
  window.open(
    `${origin}${homePage}?proj_key=${key}&&key=${firstMenuItem?.key}`,
  );
}

// 获取项目配置 ***
async function getProjectMenu(proj_key) {
  if (!proj_key) return;

  const res = await $http.get({
    url: "/project",
    query: {
      proj_key,
    },
    errorMessage: "获取项目失败",
  });

  if (!res || !res.success || !res.data) return;

  const resData = res.data;
  return resData;
}
</script>

<style lang="less" scoped>
.model-panel {
  margin: 20px 50px;
  width: 500px;

  .title {
    font-size: 25px;
    font-weight: bold;
    color: #e5e5e5;
  }

  .divider {
    margin-top: 10px;
    border-bottom: 1px dashed #d7d7d7;
    width: 200px;
  }
}

.project-list {
  margin: 0 50px;

  .project-card {
    margin-right: 30px;
    margin-bottom: 20px;
    width: 300px;
  }

  .title {
    font-weight: bold;
    font-size: 17px;
    color: #47a2ff;
  }

  .content {
    height: 70px;
    color: darkgrey;
    font-size: 15px;
    overflow-y: auto;
  }
}
</style>
