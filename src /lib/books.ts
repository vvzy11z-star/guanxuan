export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  sourceType: "external" | "uploaded";
  sourceUrl?: string;
  description: string;
};

export const seedBooks: Book[] = [
  { id: "wuxing-jingji", title: "五行精纪", author: "廖中", category: "命理", sourceType: "external", sourceUrl: "https://vr-d.com/", description: "五行、干支与命理相关典籍。请从原站确认具体版本与阅读权限。" },
  { id: "san-ming-tong-hui", title: "三命通会", author: "万民英", category: "命理", sourceType: "external", sourceUrl: "https://vr-d.com/", description: "传统命理文献。此处为目录入口示例，并非已取得原站全文。" },
  { id: "qimen-yingyong", title: "奇门遁甲应用学", author: "版本待核", category: "奇门遁甲", sourceType: "external", sourceUrl: "https://vr-d.com/", description: "奇门遁甲相关书目示例，版本信息需进一步核验。" },
  { id: "ziwei-quanshu", title: "紫微斗数全书", author: "版本待核", category: "紫微斗数", sourceType: "external", sourceUrl: "https://vr-d.com/", description: "紫微斗数相关书目示例，版本信息需进一步核验。" },
  { id: "dili-wujue", title: "地理五诀", author: "赵九峰", category: "风水", sourceType: "external", sourceUrl: "https://vr-d.com/", description: "阳宅与地理风水研究相关典籍示例。" }
];
