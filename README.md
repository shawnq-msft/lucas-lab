# Lucas Lab · 动手，想明白

独立中文学习站：**https://shawnq-msft.github.io/lucas-lab/**

- `courses/grade5/`：五年级上册英语。`#learn` 进入双语词汇课，`#story` 进入单元动画。每个词条提供英文解释、中译、双语例句和分块拼写提示（不是音节划分）。首页和课内的单元行均提供听写和复习入口。`#story-1` 至 `#story-6` 直达动画；`#listen-1` 至 `#listen-6` 打开对应单元听写设置；`#review-1` 至 `#review-6` 只复习指定单元。`#review` 可查看全册，`#listen` 直接选择全册听写，不带锚点则保留上次选择。首页只读本机记录，最多预览 3 个待复习词及下次复习时间，不显示原始输入；有未交卷的练习时隐藏预览。课内错题本默认展开到期与等待复习的词，已完成的词单独归档。6 段原创动画共 120 幕，每个词条有独立画面、例句和英式旁白，支持中英对照、隐藏中文、逐幕回看、连续播放和暂停。连续播放到末尾转入全单元词汇卡，最后一张可开始同组听写。按课本 Unit 1–6 整理 120 个词条，默认练印刷粗体的 45 个新词，不以课标星号或手写标记判定。`everything` 根据字母索引第 64 页归入 Unit 6，`teeth` 是 `tooth` 的复数注释。点读、听写、逐字打字共用一份词表；`#typing` 直达打字模式。听写交卷后判分，打字看首次无误；错词本分开，重练不改原报告。`#review` 汇集听写错词及漏答，保留旧版待订正词。第一次间隔 10 分钟，之后每次到期听写正确（含大小写），从答对当天起分别间隔 1、3、7、14、30 个本地日历日；最后一轮通过后归档。早练不跳级，错了重新从 10 分钟开始。间隔是教学安排，并非对个人记忆力的预测；无后台通知或跨设备同步。答题进度和最近 30 次记录仅保存在本浏览器，清理站点数据会删除记录。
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
node --test tests/grade5.test.mjs tests/grade5_lessons.test.mjs tests/grade5_review.test.mjs
# 另一个终端：python3 -m http.server 8786 --bind 127.0.0.1
# Python 环境需安装 playwright，且 playwright install chromium
python3 tests/browser.py
python3 tests/practice_browser.py
python3 tests/pet_browser.py
python3 tests/grade5_browser.py
LAB_URL=http://127.0.0.1:8786/ python3 tests/grade5_lessons_browser.py
LAB_URL=http://127.0.0.1:8786/ python3 tests/grade5_journey.py
LAB_URL=http://127.0.0.1:8786/ python3 tests/grade5_shortcuts.py
# 线上回归
LAB_URL=https://shawnq-msft.github.io/lucas-lab/ python3 tests/browser.py
LAB_URL=https://shawnq-msft.github.io/lucas-lab/ python3 tests/practice_browser.py
```

截图、浏览器报告、模拟测试导出的记录均写入忽略的 `verification/`，不发布成儿童的真实学习记录。`sources/practice/test_engine.py` 含家长参考解答，学生页面不展示。浏览器自动化使用独立 Chromium 测试上下文，不读取私人登录/学习记录。

`main` 推送后 GitHub Actions 构建、执行测试，仅将指定模块及公共资源作为 Pages artifact 上传；`courses/pet/` 随 `courses/` 发布。测试、源快照不在站点目录内。`build.py` 完全使用仓库内快照，原有两个站点不被修改。

## 五上英语 · 英式配音

当前版使用 Edge TTS 预生成英式英语音频，课堂不调用语音服务，不需要 Azure 登录。听写、打字和点读用独立的单词录音，英文词义与例句只在词汇课中朗读。动画可以连续播放或只听当前一句。仅制作音频时需要网络，输入是固定英文讲稿，不读取学生作答。

用 Python 3.11、`edge-tts==7.4.3`、`numpy`、`soundfile` 和 FFmpeg 制作或校验：

```sh
python3 tools/grade5_edge.py             # 预览计划，不联网
python3 tools/grade5_edge.py --render    # 联网合成并缓存，完整性检查通过后写入站点
python3 tools/grade5_edge.py --verify    # 离线解码、时长、非静音和重复检查
```

另保留可选的 Azure Speech 工具，不参与当前发布。`python3 tools/grade5_speech.py` 只检查静态英文讲稿与 SSML，不发起合成。若要切换，先完成 `az login --use-device-code`，确认订阅、资源权限、用量和计费，在有 `azure-identity`、`numpy` 和 `soundfile` 的 Python 环境运行，发布前同步更新音源标注：

```sh
python3 tools/grade5_speech.py --render --name "$SPEECH_NAME" --group "$RESOURCE_GROUP"
```

此命令会调用 Azure Speech、产生用量，使用 `AzureCliCredential` 和 Microsoft Entra 身份；不创建云资源。它只发送固定的英文词条、释义、例句和分镜英文，不读答题记录。请勿把账户配置、令牌或密钥提交到仓库。全部录音通过解码校验后，工具才将音频复制到 `audio/` 和 `lesson-audio/` 并开启 `voice.js`。重新运行浏览器测试和人工试听后再部署。工具本身、验证目录和本地缓存不进入 Pages。

## 来源与第三方

- 五上英语词条按提供的单元词汇表与字母索引交叉整理，未上传照片。`courses/grade5/audio/` 与 `lesson-audio/` 使用 [edge-tts](https://github.com/rany2/edge-tts) 和 `en-GB-HollieNeural` 合成，不是教材原声；词条编号对应 `words.js` 的 ID，分镜按单元和幕编号。无需麦克风权限。
- Python 练习快照来自 `projects/maodou-python-quest`；Tokamak 来自 `voice-anatomy/figures/tokamak/tokamak-light.html`，原演示的 ITER 等科学来源保留在页面底部。
- 新增算法工作台为 Lucas Lab 自编。
- `practice/runtime/` 为 [Pyodide 0.27.7](https://github.com/pyodide/pyodide/releases/tag/0.27.7) 官方发布资源镜像（CDN: https://cdn.jsdelivr.net/pyodide/v0.27.7/full/）。许可证见 `THIRD_PARTY.md` 与同目录 LICENSE。
