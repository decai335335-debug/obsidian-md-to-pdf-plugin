import { App, Plugin, PluginSettingTab, Setting, TFile, Notice } from 'obsidian';

interface MdToPdfSettings {
    outputFolder: string;
    autoOpen: boolean;
    preserveHierarchy: boolean;
    showRibbonIcon: boolean;
}

const DEFAULT_SETTINGS: MdToPdfSettings = {
    outputFolder: '',
    autoOpen: false,
    preserveHierarchy: true,
    showRibbonIcon: true
};

export default class MdToPdfPlugin extends Plugin {
    settings: MdToPdfSettings;

    async onload() {
        await this.loadSettings();

        // 添加左侧栏图标
        if (this.settings.showRibbonIcon) {
            this.addRibbonIcon('file-text', '转换为PDF', (evt: MouseEvent) => {
                this.convertCurrentFile();
            });
        }

        // 添加命令
        this.addCommand({
            id: 'convert-to-pdf',
            name: '将当前文件转换为PDF',
            callback: () => {
                this.convertCurrentFile();
            }
        });

        // 添加右键菜单
        this.registerEvent(
            this.app.workspace.on('file-menu', (menu, file) => {
                if (file instanceof TFile && file.extension === 'md') {
                    menu.addItem((item) => {
                        item
                            .setTitle('转换为PDF')
                            .setIcon('file-text')
                            .onClick(() => {
                                this.convertFile(file);
                            });
                    });
                }
            })
        );

        // 添加设置标签页
        this.addSettingTab(new MdToPdfSettingTab(this.app, this));

        console.log('Markdown to PDF Converter 插件已加载');
    }

    onunload() {
        console.log('Markdown to PDF Converter 插件已卸载');
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }

    async convertCurrentFile() {
        const activeFile = this.app.workspace.getActiveFile();
        if (!activeFile) {
            new Notice('请先打开一个Markdown文件');
            return;
        }

        if (activeFile.extension !== 'md') {
            new Notice('当前文件不是Markdown文件');
            return;
        }

        await this.convertFile(activeFile);
    }

    async convertFile(file: TFile) {
        try {
            new Notice('正在转换...', 3000);

            // 读取文件内容
            const content = await this.app.vault.read(file);
            
            // 确定输出路径
            let outputPath: string;
            if (this.settings.outputFolder) {
                // 使用固定输出文件夹
                const outputFolder = this.settings.outputFolder;
                if (this.settings.preserveHierarchy) {
                    // 保持原文件夹结构
                    const relativePath = file.path.replace(file.name, '');
                    outputPath = `${outputFolder}/${relativePath}${file.basename}.pdf`;
                } else {
                    // 直接放在输出文件夹
                    outputPath = `${outputFolder}/${file.basename}.pdf`;
                }
            } else {
                // 使用原文件所在目录
                outputPath = file.path.replace('.md', '.pdf');
            }

            // 转换为HTML
            const htmlContent = await this.markdownToHtml(content, file);
            
            // 保存为PDF
            await this.saveAsPdf(htmlContent, outputPath);

            new Notice(`PDF已生成: ${outputPath}`, 5000);

            if (this.settings.autoOpen) {
                // 尝试打开PDF
                window.open(`file://${outputPath}`, '_blank');
            }

        } catch (error) {
            console.error('转换失败:', error);
            new Notice(`转换失败: ${error.message}`, 5000);
        }
    }

    async markdownToHtml(markdown: string, file: TFile): Promise<string> {
        // 简单的Markdown转HTML（Obsidian有内置的渲染器）
        // 这里使用基本的转换，实际可以使用更复杂的逻辑
        
        const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${file.basename}</title>
    <style>
        @page {
            size: A4;
            margin: 2.5cm;
        }
        
        * {
            box-sizing: border-box;
        }
        
        body {
            font-family: "Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "PingFang SC", sans-serif;
            font-size: 11pt;
            line-height: 1.8;
            color: #333;
            max-width: 100%;
            margin: 0;
            padding: 20px;
        }
        
        h1, h2, h3, h4, h5, h6 {
            color: #2c3e50;
            margin-top: 24pt;
            margin-bottom: 12pt;
            font-weight: bold;
            page-break-after: avoid;
        }
        
        h1 {
            font-size: 22pt;
            border-bottom: 2px solid #3498db;
            padding-bottom: 8pt;
        }
        
        h2 {
            font-size: 18pt;
            border-bottom: 1px solid #bdc3c7;
            padding-bottom: 6pt;
        }
        
        h3 {
            font-size: 14pt;
            color: #34495e;
        }
        
        p {
            margin: 8pt 0;
            text-align: justify;
        }
        
        code {
            background-color: #f8f9fa;
            padding: 2pt 4pt;
            border-radius: 3pt;
            font-family: "Consolas", "Monaco", "Courier New", monospace;
            font-size: 10pt;
            color: #e83e8c;
        }
        
        pre {
            background-color: #f8f9fa;
            padding: 12pt;
            border-radius: 6pt;
            overflow-x: auto;
            border: 1px solid #e9ecef;
            page-break-inside: avoid;
        }
        
        pre code {
            background: none;
            padding: 0;
            color: #333;
        }
        
        blockquote {
            border-left: 4px solid #3498db;
            padding-left: 16pt;
            margin-left: 0;
            margin-right: 0;
            color: #555;
            font-style: italic;
            background-color: #f8f9fa;
            padding: 12pt 12pt 12pt 20pt;
            border-radius: 0 6pt 6pt 0;
        }
        
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 12pt 0;
            page-break-inside: avoid;
        }
        
        th, td {
            border: 1px solid #dee2e6;
            padding: 8pt 12pt;
            text-align: left;
        }
        
        th {
            background-color: #f8f9fa;
            font-weight: bold;
            color: #495057;
        }
        
        tr:nth-child(even) {
            background-color: #f8f9fa;
        }
        
        ul, ol {
            margin: 8pt 0;
            padding-left: 24pt;
        }
        
        li {
            margin: 4pt 0;
        }
        
        a {
            color: #3498db;
            text-decoration: none;
        }
        
        img {
            max-width: 100%;
            height: auto;
            display: block;
            margin: 12pt auto;
        }
        
        hr {
            border: none;
            border-top: 1px solid #dee2e6;
            margin: 16pt 0;
        }
        
        strong {
            color: #2c3e50;
        }
        
        em {
            color: #555;
        }
    </style>
</head>
<body>
    ${this.simpleMarkdownToHtml(markdown)}
</body>
</html>`;
        
        return htmlContent;
    }

    simpleMarkdownToHtml(markdown: string): string {
        let html = markdown;
        
        // 转义HTML特殊字符
        html = html.replace(/&/g, '&amp;')
                   .replace(/</g, '&lt;')
                   .replace(/>/g, '&gt;');
        
        // 标题
        html = html.replace(/^###### (.*$)/gim, '<h6>$1</h6>');
        html = html.replace(/^##### (.*$)/gim, '<h5>$1</h5>');
        html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        
        // 粗体和斜体
        html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');
        
        // 代码块
        html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        // 引用
        html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');
        
        // 链接
        html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
        
        // 图片
        html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2" />');
        
        // 水平线
        html = html.replace(/^---$/gim, '<hr />');
        html = html.replace(/^\*\*\*$/gim, '<hr />');
        html = html.replace(/^___$/gim, '<hr />');
        
        // 无序列表
        html = html.replace(/^\* (.*$)/gim, '<ul><li>$1</li></ul>');
        html = html.replace(/^- (.*$)/gim, '<ul><li>$1</li></ul>');
        html = html.replace(/^\+ (.*$)/gim, '<ul><li>$1</li></ul>');
        
        // 有序列表
        html = html.replace(/^\d+\. (.*$)/gim, '<ol><li>$1</li></ol>');
        
        // 合并相邻的列表
        html = html.replace(/<\/ul>\s*<ul>/g, '');
        html = html.replace(/<\/ol>\s*<ol>/g, '');
        
        // 段落
        html = html.replace(/\n\n/g, '</p><p>');
        html = html.replace(/\n/g, '<br />');
        
        // 包裹在段落中
        if (!html.startsWith('<')) {
            html = '<p>' + html + '</p>';
        }
        
        return html;
    }

    async saveAsPdf(htmlContent: string, outputPath: string): Promise<void> {
        // 使用Obsidian的API保存文件
        // 注意：Obsidian本身不直接支持PDF生成，这里使用打印功能
        
        // 创建临时HTML文件
        const tempHtmlPath = outputPath.replace('.pdf', '.html');
        
        // 使用Node.js的fs模块保存文件
        const fs = require('fs');
        const path = require('path');
        
        // 确保输出目录存在
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        // 保存HTML文件
        fs.writeFileSync(tempHtmlPath, htmlContent, 'utf8');
        
        // 使用系统打印功能转换为PDF
        // 这里使用PowerShell或系统命令
        await this.convertHtmlToPdf(tempHtmlPath, outputPath);
        
        // 删除临时HTML文件
        fs.unlinkSync(tempHtmlPath);
    }

    async convertHtmlToPdf(htmlPath: string, pdfPath: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const { exec } = require('child_process');
            
            // 使用wkhtmltopdf或其他工具
            // 这里使用系统默认的打印方式
            const command = `powershell -Command "& { 
                $html = Get-Content -Path '${htmlPath}' -Raw;
                $pdf = '${pdfPath}';
                // 使用.NET的打印功能
                Add-Type -AssemblyName System.Drawing;
                // 这里简化处理，实际可以使用更复杂的PDF生成逻辑
            }"`;
            
            // 简化版本：直接保存HTML，让用户用浏览器打开打印
            // 或者使用pandoc等工具
            
            // 使用pandoc（如果已安装）
            const pandocCmd = `pandoc "${htmlPath}" -o "${pdfPath}"`;
            
            exec(pandocCmd, (error: any, stdout: any, stderr: any) => {
                if (error) {
                    // 如果pandoc失败，尝试其他方法
                    console.log('pandoc不可用，尝试其他方法...');
                    
                    // 使用Chrome headless模式
                    const chromeCmd = `start chrome --headless --disable-gpu --print-to-pdf="${pdfPath}" "${htmlPath}"`;
                    
                    exec(chromeCmd, (chromeError: any) => {
                        if (chromeError) {
                            // 如果都失败了，保留HTML文件
                            console.log('Chrome headless不可用，保留HTML文件');
                            fs.renameSync(htmlPath, pdfPath.replace('.pdf', '.html'));
                            reject(new Error('PDF生成失败，已保存为HTML文件'));
                        } else {
                            resolve();
                        }
                    });
                } else {
                    resolve();
                }
            });
        });
    }
}

class MdToPdfSettingTab extends PluginSettingTab {
    plugin: MdToPdfPlugin;

    constructor(app: App, plugin: MdToPdfPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;

        containerEl.empty();

        containerEl.createEl('h2', { text: 'Markdown to PDF 设置' });

        // 输出文件夹设置
        new Setting(containerEl)
            .setName('PDF输出文件夹')
            .setDesc('指定PDF文件的输出位置（留空则使用原文件所在目录）')
            .addText(text => text
                .setPlaceholder('例如: D:\\PDF输出')
                .setValue(this.plugin.settings.outputFolder)
                .onChange(async (value) => {
                    this.plugin.settings.outputFolder = value;
                    await this.plugin.saveSettings();
                }));

        // 保持文件夹结构
        new Setting(containerEl)
            .setName('保持文件夹结构')
            .setDesc('在输出文件夹中保持与原笔记相同的文件夹结构')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.preserveHierarchy)
                .onChange(async (value) => {
                    this.plugin.settings.preserveHierarchy = value;
                    await this.plugin.saveSettings();
                }));

        // 自动打开
        new Setting(containerEl)
            .setName('自动打开PDF')
            .setDesc('转换完成后自动打开生成的PDF文件')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.autoOpen)
                .onChange(async (value) => {
                    this.plugin.settings.autoOpen = value;
                    await this.plugin.saveSettings();
                }));

        // 显示图标
        new Setting(containerEl)
            .setName('显示左侧栏图标')
            .setDesc('在左侧栏显示快速转换图标')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showRibbonIcon)
                .onChange(async (value) => {
                    this.plugin.settings.showRibbonIcon = value;
                    await this.plugin.saveSettings();
                }));

        // 使用说明
        containerEl.createEl('h3', { text: '使用说明' });
        const usageEl = containerEl.createEl('div');
        usageEl.innerHTML = `
            <ul>
                <li><strong>快捷键:</strong> 使用命令面板 (Ctrl+P) 搜索 "转换为PDF"</li>
                <li><strong>右键菜单:</strong> 在文件列表中右键点击Markdown文件</li>
                <li><strong>左侧栏:</strong> 点击文档图标快速转换当前文件</li>
            </ul>
            <p><strong>注意:</strong> 生成PDF需要安装pandoc或Chrome浏览器。</p>
        `;
    }
}