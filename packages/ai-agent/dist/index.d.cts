interface DailyTheme {
    title: string;
    subtitle: string;
    description: string;
}
/**
 * 生成每日主题
 * @param date 日期，默认当前日期
 * @returns 每日主题
 */
declare const generateDailyTheme: ({ themeTitles }: {
    themeTitles: string[];
}) => Promise<DailyTheme>;
declare const validateThemeContent: (theme: DailyTheme, content: string) => Promise<{
    authenticity_score: number;
    message: string;
}>;

export { type DailyTheme, generateDailyTheme, validateThemeContent };
