import { defineStore } from "pinia";
import { ref } from "vue";

export const useMenuStore = defineStore("menu", () => {
  // 菜单列表
  const menuList = ref([]);

  // 设置菜单列表
  function setMenuList(list) {
    menuList.value = list;
  }

  /**
   * 根据键、值查询与之匹配的菜单项
   * @params {string} key 需要用作匹配的键名
   * @params {string} value 需要用作匹配的值
   * @params {array} list 查找所需菜单列表
   */
  function findMenuItem({ key, value }, list = menuList.value) {
    if (!key || !value || !Array.isArray(list)) {
      return;
    }

    for (let i = 0; i < list.length; i++) {
      const menuItem = list[i];
      if (!menuItem) {
        continue;
      }

      if (menuItem[key] === value) {
        return menuItem;
      }

      if (menuItem.menuType === "group" && menuItem.subMenu) {
        const mItem = findMenuItem({ key, value }, menuItem.subMenu);
        if (mItem) {
          return mItem;
        }
      }

      if (menuItem.moduleType === "sider" && menuItem.siderConfig?.menu) {
        const mItem = findMenuItem({ key, value }, menuItem.siderConfig.menu);
        if (mItem) {
          return mItem;
        }
      }
    }
  }

  /**
   * 查找菜单列表的第一项
   * @params {string} mList 需要查找的数组范围
   * @return {object} menuItem 返回菜单集中的第一项
   */
  function findFirstMenuItem(mList = menuList.value) {
    if (!mList?.[0]) {
      return;
    }

    let firstItem = mList[0];

    // 如果第一项是 group，返回 subMenu 的第一项
    if (firstItem.menuType === "group" && firstItem.subMenu) {
      return findFirstMenuItem(firstItem.subMenu);
    }

    return firstItem;
  }

  return { menuList, setMenuList, findMenuItem, findFirstMenuItem };
});
