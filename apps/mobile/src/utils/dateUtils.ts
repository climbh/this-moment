export const getChineseDate = (date: Date): string => {
  const chineseNums = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  
  const year = date.getFullYear();
  const yearStr = year.toString().split('').map(digit => chineseNums[parseInt(digit)]).join('');
  
  const month = date.getMonth() + 1;
  const chineseMonths = [
    '一月', '二月', '三月', '四月', '五月', '六月', 
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ];
  const monthStr = chineseMonths[month - 1];
  
  return `${yearStr}年 ${monthStr}`;
};

export const getEnglishDate = (date: Date): string => {
  const day = date.getDate();
  const monthNames = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];
  const monthStr = monthNames[date.getMonth()];
  
  let suffix = 'th';
  if (day % 10 === 1 && day !== 11) suffix = 'st';
  else if (day % 10 === 2 && day !== 12) suffix = 'nd';
  else if (day % 10 === 3 && day !== 13) suffix = 'rd';
  
  return `${day}${suffix} ${monthStr}`;
};

export const formatTimeAgo = (dateInput: string | Date): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  // Convert to seconds
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (minutes <= 1) {
    return '刚刚';
  }
  
  if (minutes < 60) {
    return `${minutes}分钟前`;
  }
  
  if (hours < 24) {
    return `${hours}小时前`;
  }
  
  if (hours >= 24 && hours < 48) {
    return '昨天';
  }
  
  if (days <= 7) {
    return `${days}天前`;
  }
  
  // Over a week: show specific date YYYY/MM/DD
  return date.toLocaleDateString(); // Or any specific format you prefer, e.g. `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
};
