<template>
  <sider-container>
    <template #menu-content>
      <el-menu
        :ellipsis="false"
        :default-active="activeKey"
        @select="onSelectMenu"
      >
        <template v-for="menuItem in menuList" :key="menuItem.key">
          <sub-menu
            v-if="menuItem.subMenu?.length > 0"
            :menu-item="menuItem"
          ></sub-menu>
          <el-menu-item v-else :index="menuItem.key">
            {{ menuItem.name }}
          </el-menu-item>
        </template>
      </el-menu>
    </template>
    <template #main-content>
      <router-view />
    </template>
  </sider-container>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMenuStore } from "$zoloStore/menu.js";
import { ZoloSiderContainer as SiderContainer } from "zolo-widgets";
import SubMenu from "./complex-view/sub-menu/sub-menu.vue";

const route = useRoute();
const router = useRouter();

const menuStore = useMenuStore();

const menuList = ref([]);
function setMenuList() {
  const { key } = route.query;

  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: key,
  });
  menuList.value = menuItem?.siderConfig?.menu ?? []; // ***
}

const activeKey = ref("");
function setActiveKey() {
  const { sider_key: siderKey } = route.query;

  // 如果 key 值相同，不做处理
  if (siderKey === activeKey.value) {
    return;
  }

  let siderMenuItem = menuStore.findMenuItem({
    key: "key",
    value: siderKey,
  });

  // 如果找不到 默认选中左侧菜单第一个（首次加载 | sider_key 错误）
  if (!siderMenuItem) {
    const hMenuItem = menuStore.findMenuItem({
      key: "key",
      value: route.query.key,
    });

    // *** 防止 sider 的 menuList 是个空数组
    if (hMenuItem?.siderConfig?.menu?.length > 0) {
      const { menu } = hMenuItem.siderConfig;
      siderMenuItem = menuStore.findFirstMenuItem(menu); // 找出左侧菜单的第一项

      if (siderMenuItem) {
        handleSelectMenu(siderMenuItem.key); // 触发菜单项选中逻辑
      }
    }
  }

  activeKey.value = siderMenuItem?.key;
}

watch(
  () => route.query.key,
  () => {
    setMenuList();
    setActiveKey();
  },
);
watch(
  () => menuStore.menuList,
  () => {
    setMenuList();
    setActiveKey();
  },
);
onMounted(() => {
  setMenuList();
  setActiveKey();
});

// 点击菜单项回调
function onSelectMenu(menuKey) {
  handleSelectMenu(menuKey);
}

// 菜单项选择处理
function handleSelectMenu(menuKey) {
  // !! 即使已知菜单项 item 也再查找，方便后续路由鉴权
  const siderMenuItem = menuStore.findMenuItem({
    key: "key",
    value: menuKey,
  });

  // 查找不到 | 同一菜单项 不做处理
  if (!siderMenuItem || siderMenuItem.key === route.query.key) {
    return;
  }

  const { key, moduleType, customConfig } = siderMenuItem;
  const routePathMap = {
    schema: "/schema",
    iframe: "/iframe",
    custom: customConfig?.path,
  };

  router.push({
    path: `/view/dashboard/sider${routePathMap[moduleType]}`,
    query: {
      key: route.query.key,
      proj_key: route.query.proj_key,
      sider_key: key,
    },
  });
}
</script>

<style lang="less" scoped></style>
