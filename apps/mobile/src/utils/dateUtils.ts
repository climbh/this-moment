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
