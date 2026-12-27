# Lucas Lab · 动手，想明白

独立中文学习站：**https://shawnq-msft.github.io/lucas-lab/**

- `courses/grade5/`：五年级上册英语。按课本 Unit 1–6 整理 120 个词条，默认练印刷粗体的 45 个新词，不以课标星号或手写标记判定。`everything` 根据字母索引第 64 页归入 Unit 6，`teeth` 是 `tooth` 的复数注释。点读、听写、逐字打字共用一份词表；`#typing` 直达打字模式。听写交卷后判分，打字看首次无误；错词本分开，重练不改原报告。答题进度和最近 30 次记录仅保存在本浏览器，清理站点数据会删除记录。
- `courses/pet/`：PET 语法课，12 课、每课 6 题，另有 12 题诊断和独立的 A/B 卷（各 24 题、25 分钟）。自编专项，不是完整模考；客观题按预设答案判分，不能换算官方成绩。限时卷离开页面仍计时；重新打开时若已到时，按保存的答案交卷。只在当前浏览器记录进度、待重练题和最近 40 次报告，可打印。清理站点数据会删除记录。
- `practice/`：已有星矿探险 Python 游戏模拟，六关、首次/复测两套题组、分级提示、行动回放、本机保存、JSON 导出。自制模拟，非官方赛事平台。
- `algorithms/`：数组、栈、队列、二分查找、冒泡排序、广度优先搜索。单步/自动演示、预测练习、正误反馈、提示、学习记录与导出。
- `tokamak/`：沿用已有中文交互剖面，六步导览、磁场切换、零件解释。教学示意，不是工程设计或真实运行模型。

建议电脑 Edge/Chrome。首次打开 Python 页面须下载本站约 14 MB 的 Pyodide 0.27.7 运行资源，不依赖第三方 CDN；不是离线应用。学生代码在浏览器 Worker 执行，无服务器提交。没有账号和云同步；localStorage 按浏览器、来源隔离。旧 Beijing Vibe Trip 记录不会自动迁移；请在旧页导出备份。

公开链接和公开源码，`noindex` 不提供访问控制。不要填入姓名、学校、账号或密码。首次摸底应关闭 AI/补全；提示后通过不等于独立掌握。

## 构建与验证

```sh
python3 build.py
python3 -m unittest discover -s tests -p test_build.py -v
python3 -m unittest discover -s sources/practice -p test_engine.py -v
node --test tests/model.test.mjs
node --test tests/pet.test.mjs
node --test tests/grade5.test.mjs
# 另一个终端：python3 -m http.server 8786 --bind 127.0.0.1
# Python 环境需安装 playwright，且 playwright install chromium
python3 tests/browser.py
python3 tests/practice_browser.py
python3 tests/pet_browser.py
python3 tests/grade5_browser.py
# 线上回归
LAB_URL=https://shawnq-msft.github.io/lucas-lab/ python3 tests/browser.py
LAB_URL=https://shawnq-msft.github.io/lucas-lab/ python3 tests/practice_browser.py
```

截图、浏览器报告、模拟测试导出的记录均写入忽略的 `verification/`，不发布成儿童的真实学习记录。`sources/practice/test_engine.py` 含家长参考解答，学生页面不展示。浏览器自动化使用独立 Chromium 测试上下文，不读取私人登录/学习记录。

`main` 推送后 GitHub Actions 构建、执行测试，仅将指定模块及公共资源作为 Pages artifact 上传；`courses/pet/` 随 `courses/` 发布。测试、源快照不在站点目录内。`build.py` 完全使用仓库内快照，原有两个站点不被修改。

## 来源与第三方

- 五上英语词条按提供的单元词汇表与字母索引交叉整理，未上传照片。`courses/grade5/audio/` 是使用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)（Apache-2.0，`bf_emma`，英式英语）本地生成的合成朗读，不是教材原声；数字文件名对应 `words.js` 的词条 ID。无在线语音 API 或麦克风权限要求。
- Python 练习快照来自 `projects/maodou-python-quest`；Tokamak 来自 `voice-anatomy/figures/tokamak/tokamak-light.html`，原演示的 ITER 等科学来源保留在页面底部。
- 新增算法工作台为 Lucas Lab 自编。
- `practice/runtime/` 为 [Pyodide 0.27.7](https://github.com/pyodide/pyodide/releases/tag/0.27.7) 官方发布资源镜像（CDN: https://cdn.jsdelivr.net/pyodide/v0.27.7/full/）。许可证见 `THIRD_PARTY.md` 与同目录 LICENSE。
