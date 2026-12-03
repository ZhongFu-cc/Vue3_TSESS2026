type MemberName = {
  chineseName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

// 組裝英文姓名
export const getEnglishName = (member?: MemberName | null) =>
  [member?.firstName, member?.lastName].filter(Boolean).join(" ");

// 顯示姓名：優先中文姓名，沒有則用英文姓名
export const getDisplayName = (member?: MemberName | null) =>
  member?.chineseName || getEnglishName(member);

// 備註依「、」切分成清單
export const splitRemark = (remark?: string | null) =>
  (remark ?? "")
    .split("、")
    .map((item) => item.trim())
    .filter(Boolean);
