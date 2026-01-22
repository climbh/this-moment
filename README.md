# This Moment

> I want to see what you’re doing, what you’re thinking. If you don’t feel like speaking, that’s okay. In this moment, we’re simply the best strangers.

**This Moment** 是一款专注于记录当下、连接共鸣的主题式创作社区 App。在这里，我们通过每日主题引导，鼓励用户放下社交压力，真实地记录生活瞬间与内心感悟。

## ✨ 产品特色

*   **每日主题 (Daily Themes)**: 结合 AI 智能生成的每日创作灵感，打破“不知道写什么”的空白恐惧，让记录变得简单而富有仪式感。
*   **此刻记录 (Capture the Moment)**: 支持图文创作，用最纯粹的方式定格当下的所见、所思、所感。
*   **时光轨迹 (Time Capsule)**: 精心设计的个人主页，支持按年、月维度的日历筛选与时间轴回顾，将碎片化的记忆串联成珍贵的时光档案。
*   **极简美学 (Aesthetic Design)**: 采用清新文艺的视觉风格（鼠尾草绿 #8FB4A0 主色调），配合优雅的衬线字体排版，提供沉浸式的阅读与写作体验。
*   **纯粹连接 (Pure Connection)**: 在这里，我们关注内容本身。你可以在陌生人的故事中寻找共鸣，保持恰到好处的社交距离，做彼此“最好的陌生人”。

## 🛠 技术栈

本项目采用 Monorepo 架构进行全栈开发：

*   **移动端 (Mobile)**: React Native, TypeScript, React Navigation
*   **后端 (Backend)**: NestJS, Prisma, PostgreSQL
*   **AI 引擎 (AI Agent)**: 集成 LLM 能力，负责每日灵感主题的智能生成与内容校验

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# 启动后端
cd apps/backend
pnpm start:dev

# 启动移动端 (iOS)
cd apps/mobile
pnpm ios

# 启动移动端 (Android)
cd apps/mobile
pnpm android
```
