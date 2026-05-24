<!DOCTYPE html>
<html class="dark">
  <head>
    <title>{{ name }}</title>
  </head>
  <body>
    <div id="root"></div>
    <input id="projectKey" value="{{ projectKey }}" style="display:none;">

    <script>
      // 设置全局属性
      window._projectKey = document.getElementById("projectKey").value;
    </script>
  </body>
</html>
