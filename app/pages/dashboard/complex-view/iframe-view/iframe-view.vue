<template>
  <iframe :src="path" class="iframe"></iframe>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useMenuStore } from "$zoloStore/menu";

const route = useRoute();
const menuStore = useMenuStore();

watch(
  [
    () => route.query.key,
    () => route.query.sider_key,
    () => menuStore.menuList,
  ],
  () => {
    setPath();
  },
  {
    deep: true,
  },
);

onMounted(() => {
  setPath();
});

const path = ref("");
function setPath() {
  const { key, sider_key: siderKey } = route.query;
  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: siderKey ? siderKey : key
  });

  path.value = menuItem?.iframeConfig?.path ?? ""
}
</script>

<style lang="less" scoped>
.iframe {
  border: 0;
  width: 100%;
  height: 100%;
}
</style>
