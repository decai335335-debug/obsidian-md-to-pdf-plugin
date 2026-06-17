# Obsidian Markdown to PDF Converter

一键将Obsidian中的Markdown文件转换为PDF格式。

## 功能特点

- ✅ **一键转换**: 点击按钮即可将当前Markdown文件转为PDF
- 📁 **自定义输出**: 支持设置固定输出文件夹
- 📝 **自动命名**: PDF文件名与MD文件一致
- 🎨 **美观样式**: 内置精美的PDF样式
- 🇨🇳 **中文支持**: 完美支持中文内容
- 📂 **保持结构**: 可选择保持原文件夹结构

## 安装方法

### 方法一：通过Obsidian社区插件市场（推荐）

1. 打开Obsidian设置
2. 进入 `第三方插件`
3. 关闭 `安全模式`
4. 点击 `浏览社区插件`
5. 搜索 "Markdown to PDF Converter"
6. 点击安装并启用

### 方法二：手动安装

1. 下载最新版本的 [release](https://github.com/yourusername/obsidian-md-to-pdf/releases)
2. 解压到Obsidian插件文件夹：`VaultFolder/.obsidian/plugins/md-to-pdf-converter/`
3. 重启Obsidian
4. 在设置中启用插件

### 方法三：使用BRAT插件

1. 安装 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 插件
2. 添加Beta插件：`yourusername/obsidian-md-to-pdf`
3. 启用插件

## 使用方法

### 方式1：快捷键
- 打开命令面板：`Ctrl+P` (Windows) / `Cmd+P` (Mac)
- 输入 "转换为PDF"
- 按回车执行

### 方式2：左侧栏图标
- 点击左侧栏的文档图标
- 一键转换当前文件

### 方式3：右键菜单
- 在文件列表中右键点击Markdown文件
- 选择 "转换为PDF"

## 配置说明

### 插件设置

| 设置项 | 说明 | 默认值 |
|--------|------|--------|
| PDF输出文件夹 | 指定PDF保存位置（留空则使用原文件目录） | 空 |
| 保持文件夹结构 | 在输出文件夹中保持原文件夹结构 | 开启 |
| 自动打开PDF | 转换后自动打开生成的PDF | 关闭 |
| 显示左侧栏图标 | 在左侧栏显示快速转换图标 | 开启 |

### 设置示例

**使用固定输出文件夹：**
```
PDF输出文件夹: D:\PDF输出
保持文件夹结构: 开启
```

结果：`D:\PDF输出\笔记\2024\我的笔记.pdf`

**不使用固定文件夹：**
```
PDF输出文件夹: （留空）
```

结果：`VaultFolder/笔记/2024/我的笔记.pdf`

## 依赖要求

- Obsidian v0.15.0 或更高版本
- 以下工具之一（用于PDF生成）：
  - [Pandoc](https://pandoc.org/)（推荐）
  - Chrome浏览器（使用headless模式）

### 安装Pandoc

**Windows:**
```powershell
winget install JohnMacFarlane.Pandoc
```

**Mac:**
```bash
brew install pandoc
```

**Linux:**
```bash
sudo apt-get install pandoc
```

## 常见问题

### Q: 转换失败怎么办？

**检查清单：**
1. ✅ 已安装Pandoc或Chrome浏览器
2. ✅ 输出文件夹有写入权限
3. ✅ 文件路径不包含特殊字符

### Q: 中文显示乱码？

**解决方案：**
- 确保系统安装了中文字体（微软雅黑、黑体等）
- 插件已内置中文字体支持

### Q: 如何批量转换？

目前支持单文件转换。批量转换功能将在后续版本添加。

### Q: 支持哪些Markdown语法？

支持标准Markdown语法：
- 标题（H1-H6）
- 粗体、斜体
- 代码块和行内代码
- 引用块
- 有序/无序列表
- 表格
- 链接和图片
- 水平分割线

## 更新日志

### v1.0.0
- ✨ 初始版本发布
- 📝 Markdown转PDF核心功能
- 🎨 内置美观PDF样式
- 🇨🇳 完整中文支持
- 📦 多种安装方式
- 🎯 多种转换方式（快捷键、图标、右键菜单）

## 开发计划

- [ ] 批量转换功能
- [ ] 自定义PDF样式模板
- [ ] 导出设置（页面大小、边距等）
- [ ] 支持YAML frontmatter
- [ ] 支持Obsidian特有的语法（[[链接]]、!嵌入等）

## 贡献

欢迎提交Issue和Pull Request！

## 许可证

MIT License