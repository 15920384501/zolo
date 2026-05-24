<template>
  <header-container :title="projectName">
    <template #menu-content>
      <!-- 根据 menuStore.menuList 渲染 -->
      <el-menu
        mode="horizontal"
        :default-active="activeKey"
        :ellipsis="false"
        @select="onMenuSelect"
      >
        <template v-for="menuItem in menuStore.menuList" :key="menuItem.key">
          <sub-menu
            v-if="
              menuItem.menuType === 'group' && menuItem?.subMenu?.length > 0
            "
            :menu-item="menuItem"
          ></sub-menu>
          <el-menu-item v-else :index="menuItem.key">{{
            menuItem.name
          }}</el-menu-item>
        </template>
      </el-menu>
    </template>
    <template #setting-content>
      <!-- 根据 projectStore.projectList 渲染 -->
      <el-dropdown @command="handleProjectCommand">
        <span class="project-list">
          {{ projectName }}
          <el-icon
            class="el-icon--right"
            v-if="projectStore.projectList.length > 1"
          >
            <arrow-down />
          </el-icon>
        </span>
        <template v-if="projectStore.projectList.length > 1" #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="item in projectStore.projectList"
              :key="item.key"
              :command="item.key"
              :disabled="projectName === item.name"
              >{{ item.name }}</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
    <template #main-content>
      <slot name="main-content"></slot>
    </template>
  </header-container>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import { ArrowDown } from "@element-plus/icons-vue";
import { useMenuStore } from "$zoloStore/menu.js";
import { useProjectStore } from "$zoloStore/project.js";
import { ZoloHeaderContainer as HeaderContainer } from "zolo-widgets";
import SubMenu from "./complex-view/sub-menu/sub-menu.vue";

const route = useRoute();
const menuStore = useMenuStore();
const projectStore = useProjectStore();

defineProps({
  projectName: {
    type: String,
    default: "",
  },
});
const emit = defineEmits(["menu-select", "project-select"]);
const activeKey = ref("");
watch(
  () => route.query.key,
  () => {
    setActiveKey();
  },
);
watch(
  () => menuStore.menuList,
  () => {
    setActiveKey();
  },
  {
    deep: true,
  },
);
onMounted(() => {
  setActiveKey();
});

function setActiveKey() {
  const { key } = route.query;

  // 如果是当时路由 key 值 不做处理
  if (activeKey.value === key) return; // ***

  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: key,
  });
  activeKey.value = menuItem?.key;
}
// 菜单选择回调
function onMenuSelect(event) {
  // 如果是当时路由 key 值 不做处理 ***
  if (activeKey.value === event) return;

  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: event,
  });
  emit("menu-select", menuItem);
}

function handleProjectCommand(proj_key) {
  // ***
  if (!proj_key) return;
  emit("project-select", proj_key);
}
</script>

<style lang="less" scoped>
.project-list {
  display: flex;
  align-items: center;
  margin-right: 20px;
  color: var(--el-color-primary);
  outline: none;
  cursor: pointer;
}

:deep(.el-menu--horizontal.el-menu) {
  border-bottom: 0;
}
</style>
