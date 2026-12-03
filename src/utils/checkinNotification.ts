import { ElNotification } from "element-plus";
import { getEnglishName, splitRemark } from "@/utils/member";

const categoryLabels: Record<number, string> = {
  1: "一般會員",
  2: "非會員",
  4: "MVP",
  5: "講者",
  6: "座長",
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// 備註清單（輸出為 HTML，內容需跳脫）
const formatRemarkList = (remark?: string | null) => {
  const items = splitRemark(remark);
  if (!items.length) return "";

  const listItems = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `備註:<ul style="list-style:disc;margin:4px 0;padding-left:20px;">${listItems}</ul>`;
};

// 簽到/簽退成功通知
export const showCheckinNotification = (attendeesVO: any, actionType: number) => {
  const { member, sequenceNo } = attendeesVO;
  const type = actionType == 1 ? "簽到成功" : "簽退成功";
  const englishName = getEnglishName(member);
  const nameLines = [
    member.chineseName ? `中文姓名: ${escapeHtml(member.chineseName)}<br/>` : "",
    englishName ? `英文姓名: ${escapeHtml(englishName)}<br/>` : "",
  ].join("");

  ElNotification({
    title: type,
    dangerouslyUseHTMLString: true,
    message: `
      ${nameLines}
      會員類別: ${categoryLabels[member.category] ?? ""}<br/>${formatRemarkList(member.remark)}`,
    duration: 10000,
    type: "success",
  });
};
