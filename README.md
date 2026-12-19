# 第 33 题 · Mark印时间胶囊

下载 index.html 后用 Chrome 打开。通过七个问题记录当下，整理成信、选择插画和印章，确认后在本地封存。请自行保存离线副本及口令。作品不提供定时投递或十年托管服务。NFC 写卡依赖设备与浏览器支持。

源码使用 Node 24，依次执行 npm install、npm run build、npm test。npm start 启动本机服务，访问 http://127.0.0.1:18333/s/33 。

访谈和信件由浏览器本地处理。独立的 SQLite 样例接口 /api/db/time-capsules 用于查看演示记录，不会自动接收私人信件。共享数据层依赖的类型与示例位于 apps/api/src/modules/m30。
