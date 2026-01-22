import dayjs from 'dayjs'
import "dotenv/config";


interface HolidayResponse {
    reason: string
    result: {
        data: {
            animalsYear: string
            weekday: string
            lunarYear: string
            lunar: string
            'year-month': string
            date: string
            avoid: string
            desc: string
            holiday: string
            suit: string
        }
    }
    error_code: number
}

/**
 * 获取节假日信息
 * @param date 日期，默认当前日期
 * @returns 节假日信息，无则返回'无'
 */
export const getHoliday = async (date?: string) => {
    const params = new URLSearchParams({
        key: process.env.CALENDAR_API_KEY || '',
        date: dayjs(date || Date.now()).format('YYYY-M-D'),
        detail: ''
    }).toString();
    const res = await fetch('http://v.juhe.cn/calendar/day?' + params)
    const data: HolidayResponse = await res.json()
    if (data.error_code !== 0) {
        return '无'
    }
    return data.result.data
        .holiday
}