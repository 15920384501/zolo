const assert = require("assert");
const supertest = require("supertest");
const md5 = require("md5");
const eplisCore = require("../../zolo-core");

const signKey = "mo2az28cwnos8z118428u2w4j424ff";
const s_t = Date.now();

// 校验 menu 菜单
function checkMenuItem(menuItem) {
  console.log(
    `-------- GET /api/project with proj_key - menuKey: `,
    menuItem.key,
  );
  assert(menuItem.key);
  assert(menuItem.name);
  const { menuType } = menuItem;
  assert(menuType);

  if (menuType === "group") {
    const { subMenu } = menuItem;
    assert(subMenu);
    subMenu.forEach((item) => {
      checkMenuItem(item);
    });
  } else if (menuType === "module") {
    checkModule(menuItem);
  }
}

// 检查 module 菜单配置
function checkModule(menuItem) {
  assert(menuItem.moduleType);

  if (menuItem.moduleType === "sider") {
    assert(menuItem.siderConfig);

    const { siderConfig } = menuItem;
    assert(Array.isArray(siderConfig.menu));
    siderConfig.menu.forEach((item) => {
      checkMenuItem(item);
    });
  } else if (menuItem.moduleType === "iframe") {
    const { iframeConfig } = menuItem;
    assert(iframeConfig);
    assert(iframeConfig.path !== undefined);
  } else if (menuItem.moduleType === "custom") {
    const { customConfig } = menuItem;
    assert(customConfig);
    assert(customConfig.path !== undefined);
  } else if (menuItem.moduleType === "schema") {
    const { schemaConfig } = menuItem;
    assert(schemaConfig);
    assert(schemaConfig.api);
    assert(schemaConfig.schema);
  }
}

describe("测试 project 相关接口", function () {
  this.timeout(60000);
  let request;
  let modelList;
  let projectList = [];

  it("启动服务", async () => {
    const app = await eplisCore.start();
    modelList = require("../../model/index.js")(app);
    projectList = modelList.reduce((preList, modelItem) => {
      const { project } = modelItem;
      for (let key in project) {
        preList.push(project[key]);
      }
      return preList;
    }, []);

    request = supertest(app.callback());
  });

  it("GET /api/project without proj_key", async () => {
    const tmpRequest = request.get("/api/project");
    tmpRequest.set("s_t", s_t);
    tmpRequest.set("s_sign", md5(`${signKey}_${s_t}`));

    const res = await tmpRequest;
    assert(res.body.success === false);
    assert(res.body.code === 442);
    assert(res.body.message.includes("request validate fail"));
  });

  it("GET /api/project fail", async () => {
    const tmpRequest = request.get("/api/project");
    tmpRequest.set("s_t", s_t);
    tmpRequest.set("s_sign", md5(`${signKey}_${s_t}`));
    tmpRequest.query({
      proj_key: "xxxxxx",
    });

    const res = await tmpRequest;
    assert(res.body.success === false);
    assert(res.body.code === 50000);
    assert(res.body.message.includes("获取项目失败"));
  });

  it(`GET /api/project with proj_key`, async () => {
    for (let i = 0; i < projectList.length; i++) {
      const projectItem = projectList[i];

      const { key: projectKey } = projectItem;
      let tmpRequest = request.get("/api/project");
      tmpRequest.set("s_t", s_t);
      tmpRequest.set("s_sign", md5(`${signKey}_${s_t}`));
      tmpRequest.query({
        proj_key: projectKey,
      });

      const res = await tmpRequest;
      assert(res.body.success === true);

      const resData = res.body.data;
      assert(resData.modelKey);
      assert(resData.key === projectKey);
      assert(resData.name);
      assert(resData.desc !== undefined);
      assert(resData.homePage !== undefined);

      const { menu } = resData;
      assert(Array.isArray(menu));

      menu.forEach((menuItem) => {
        checkMenuItem(menuItem);
      });
    }
  });

  it("GET /api/proejct/list without proj_key", async () => {
    let tmpRequest = request.get("/api/project/list");
    tmpRequest.set("s_t", s_t);
    tmpRequest.set("s_sign", md5(`${signKey}_${s_t}`));

    const res = await tmpRequest;
    assert(res.body.success === true);
    assert(Array.isArray(res.body.data));

    const resData = res.body.data;
    assert(resData.length === projectList.length);

    resData.forEach((item) => {
      assert(item.modelKey);
      assert(item.key);
      assert(item.name);
      assert(item.desc !== undefined);
      assert(item.homePage !== undefined);
    });
  });

  it("GET /api/proejct/list with proj_key", async () => {
    const projectItem =
      projectList[Math.floor(Math.random(projectList.length))];

    const { key, modelKey } = projectItem;
    let temRequest = request.get("/api/project/list");
    temRequest.set("s_t", s_t);
    temRequest.set("s_sign", md5(`${signKey}_${s_t}`));
    temRequest.query({
      proj_key: key,
    });

    const res = await temRequest;
    assert(res.body.success === true);

    const resData = res.body.data;
    assert(Array.isArray(resData));

    assert(
      projectList.filter((item) => item.modelKey === modelKey).length ===
        resData.length,
    );
    resData.forEach((item) => {
      assert(item.modelKey);
      assert(item.key);
      assert(item.name);
      assert(item.desc !== undefined);
      assert(item.homePage !== undefined);
    });
  });

  it("GET /api/project/model_list", async () => {
    let tmpRequest = request.get("/api/project/model_list");
    tmpRequest = tmpRequest.set("s_t", s_t);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${s_t}`));

    const res = await tmpRequest;
    assert(res.body.success === true);

    const resData = res.body.data;
    assert(resData.length > 0);

    for (let i = 0; i < resData.length; i++) {
      const item = resData[i];
      assert(item.model);
      assert(item.model.name);
      assert(item.model.key);
      assert(item.project);

      for (let projKey in item["project"]) {
        assert(item.project[projKey].name);
        assert(item.project[projKey].key);
        assert(item.project[projKey].homePage);
      }
    }
  });
});
