import { ChatDeepSeek } from "@langchain/deepseek";
import dayjs from "dayjs";
import "dotenv/config";
import { getHoliday } from "./tools/holiday";

import { themePrompt } from "./prompt/themePrompt";
import { validateThemeConetntPrompt } from "./prompt/validatePrompt";

const model = new ChatDeepSeek({
  model: 'deepseek-chat',
  apiKey: process.env.DEEPSEEK_API_KEY,
  temperature: 1.0, // Increase temperature for more variety
});


export interface DailyTheme {
  title: string;
  subtitle: string;
  description: string;
}

/**
 * 生成每日主题
 * @param date 日期，默认当前日期
 * @returns 每日主题  
 */
export const generateDailyTheme = async ({ themeTitles }: {
  themeTitles: string[]
}): Promise<DailyTheme> => {
  const date = dayjs().format('YYYY-MM-DD')

  const holiday = await getHoliday()

  const prompt = await themePrompt.format({
    date,
    holiday,
    themeTitle: themeTitles.join(',')
  })

  const result = await model.invoke(prompt);
  return JSON.parse(result.content);
};


// 校验内容是否符合要求
export const validateThemeContent = async (theme: DailyTheme, content: string): Promise<{ authenticity_score: number, message: string }> => {
  const prompt = await validateThemeConetntPrompt.format({
    ...theme,
    content
  })
  const result = await model.invoke(prompt);
  return JSON.parse(result.content)
}