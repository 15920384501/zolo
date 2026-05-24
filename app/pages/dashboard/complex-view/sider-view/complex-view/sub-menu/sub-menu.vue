<template>
  <el-sub-menu :index="menuItem.key">
    <template #title>
      {{ menuItem.name }}
    </template>
    <template v-for="item in menuItem.subMenu" :key="item.key">
      <sub-menu
        v-if="item.subMenu?.length > 0"
        :menuItem="item"
      ></sub-menu>
      <el-menu-item v-else :index="item.key">
        {{ item.name }}
      </el-menu-item>
    </template>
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
