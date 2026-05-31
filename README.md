# 雅思拼写练习

一个手机端优先的雅思词汇拼写练习网页。打开后根据中文释义输入英文单词，系统会逐字母反馈，并记录今日完成、连续正确和正确率。

## 功能

- 中文释义显示/隐藏
- 音频自动播放/关闭
- 上一个/下一个
- 完整单词显示/隐藏
- 26 个首字母分类
- 每个首字母内按 20 个词分章节
- 手机键盘输入拼写
- 字母级正确/错误反馈
- 朗读当前单词
- 本地保存学习进度，不需要后端

## 词表

词表来自 VocabMap 的雅思词汇页面，原始数据 1,341 条，清理去重后保留 1,339 个可练习词，按 A-Z 排序并按首字母分组。

## 本地打开

直接双击 `index.html` 即可。

如果浏览器限制本地文件，可以在项目目录里启动一个静态服务：

```bash
python -m http.server 4173
```

然后访问：

```text
http://127.0.0.1:4173
```

## 发布到 GitHub Pages

1. 新建一个 GitHub 仓库。
2. 上传本项目里的所有文件到仓库根目录。
3. 进入仓库 `Settings` -> `Pages`。
4. `Build and deployment` 选择 `Deploy from a branch`。
5. `Branch` 选择 `main`，目录选择 `/(root)`。
6. 保存后等待 GitHub 生成访问地址。

## 修改词表

词表在 `vocab-english2.js`，格式如下：

```js
{ word: "achieve", meaning: "实现；达到", topic: "Academic" }
```

继续按这个格式追加即可。

## 文件结构

```text
.
├── index.html
├── styles.css
├── app.js
├── vocab-english2.js
├── 404.html
├── .nojekyll
└── README.md
```
