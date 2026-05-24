<template>
  <el-sub-menu :index="menuItem.key">
    <template #title>
      {{ menuItem.name ?? "" }}
    </template>
    <div v-for="item in menuItem.subMenu" :key="item.key">
      <sub-menu v-if="item.subMenu && item.subMenu?.length > 0" :menu-item="item"></sub-menu>
      <el-menu-item v-else :index="item.key">{{ item.name }}</el-menu-item>
    </div>
  </el-sub-menu>
</template>

<script setup>
// ??? 该组件与 sider-view 中的 subMenu 组件一致，可复用，这种情况该如何放置文件
defineProps({
  menuItem: {
    type: Object,
    required: true,
  },
});
</script>

<style lang="less" scoped></style>
