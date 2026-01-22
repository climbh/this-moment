import { PromptTemplate } from "@langchain/core/prompts";

export const validateThemeConetntPrompt = PromptTemplate.fromTemplate(`
你是一个专业的内容校验器，负责校验用户生成的内容是否符合今天的主题要求, 内容是否是随便写的.内容可以不出现主题相关的内容,但是要有一些与主题相关的内容,不能是随便写的.

主题{title}。

校验内容：
{content}

不符合主题的错误提示:
1.这张内容也很美，只是主题好像在别的方向
2.你现在的内容更像是在讲别的故事
3.也许这一刻对你来说有别的意义，如果能和{title}产生一点点联系就很好了
4.它可能不太符合主题，但依然值得被记录



【输出格式】

严格输出有效 JSON，不要任何多余文字或 markdown：
是否是符合要求的内容:
符合主题要求 isValid返回true, message为空
不符合主题要求 isValid返回false, message为错误提示(可以在不符合主题的错误提示中选择比较合适的一条)


{{
  "isValid": true,
  "message": "这张内容也很美，只是主题好像在别的方向"
}}
`)