import { nextTick, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { getAttendeeListByTagAndPaginationApi } from "@/api/attendee";

const PAGE_SIZE = 10;
// 距離底部多少 px 內視為觸底（縮放時 scrollTop 為小數，不能用相等判斷）
const SCROLL_BOTTOM_THRESHOLD = 50;

// 報到者清單的無限滾動，兩個簽到頁共用
export function useAttendeeList() {
  const showAttendeesList = reactive<any[]>([]);
  const total = ref(0);
  const queryText = ref("");
  const scrollRef = ref();

  let loadedPages = 0; // 畫面上已載入的頁數
  let targetPages = 0; // 含載入中的頁數
  let hasMoreData = true;
  let isLoading = false;
  let requestId = 0; // 搜尋或重新整理後，丟棄先前請求的回應
  let savedPosition = 0;

  const getScrollWrap = (): HTMLElement | null =>
    scrollRef.value?.$el?.querySelector(".el-scrollbar__wrap") ?? null;

  const fetchPage = async (page: number) => {
    try {
      const res = await getAttendeeListByTagAndPaginationApi(page, PAGE_SIZE, queryText.value);
      return res.data || null;
    } catch (error) {
      console.error("Error fetching attendee list:", error);
      return null; // 失敗回傳 null，避免被誤判為「沒有更多資料」
    }
  };

  // 內容高度不足以產生捲軸時，自動續載下一頁，避免無法觸發 scroll 事件
  const fillViewport = async () => {
    await nextTick();
    const wrap = getScrollWrap();
    if (!wrap || !wrap.clientHeight) return; // 清單未顯示時不續載
    if (wrap.scrollHeight <= wrap.clientHeight + SCROLL_BOTTOM_THRESHOLD) {
      await loadMore();
    }
  };

  const loadMore = async (): Promise<void> => {
    if (isLoading || !hasMoreData) return;

    const currentRequest = ++requestId;
    isLoading = true;
    targetPages = loadedPages + 1;

    const data = await fetchPage(targetPages);
    if (currentRequest !== requestId) return;
    isLoading = false;

    if (!data) {
      targetPages = loadedPages; // 請求失敗：保持原狀，下次滾動可重試
      return;
    }

    total.value = data.total;
    showAttendeesList.push(...data.records);
    loadedPages = targetPages;
    hasMoreData = data.records.length >= PAGE_SIZE;

    await fillViewport();
  };

  // 重新抓取已載入的頁數，全部成功才整批替換，捲動位置維持不變
  const refreshList = async () => {
    const currentRequest = ++requestId;
    const pageCount = Math.max(targetPages, 1);
    isLoading = true;
    targetPages = pageCount;

    const pages = await Promise.all(
      Array.from({ length: pageCount }, (_, index) => fetchPage(index + 1))
    );
    if (currentRequest !== requestId) return;
    isLoading = false;

    if (pages.some((data) => !data)) {
      targetPages = loadedPages;
      return;
    }

    const lastPage = pages[pages.length - 1];
    total.value = lastPage.total;
    showAttendeesList.splice(0, showAttendeesList.length, ...pages.flatMap((data) => data.records));
    loadedPages = pageCount;
    hasMoreData = lastPage.records.length >= PAGE_SIZE;

    await fillViewport();
  };

  // 清空後從第一頁重新載入（搜尋條件改變時）
  const handleInput = async () => {
    requestId++;
    isLoading = false;
    hasMoreData = true;
    loadedPages = 0;
    targetPages = 0;
    showAttendeesList.length = 0;
    getScrollWrap()?.scrollTo({ top: 0 });
    await loadMore();
  };

  const handleScroll = () => {
    const wrap = getScrollWrap();
    if (!wrap) return;
    const distanceToBottom = wrap.scrollHeight - wrap.clientHeight - wrap.scrollTop;
    if (distanceToBottom > SCROLL_BOTTOM_THRESHOLD) return;

    if (hasMoreData) {
      loadMore();
    } else {
      ElMessage({ message: "沒有更多資料了", type: "warning", grouping: true });
    }
  };

  // 清單會從畫面移除時（例如開啟相機掃描），用來記住並還原捲動位置
  const saveScrollPosition = () => {
    savedPosition = getScrollWrap()?.scrollTop ?? 0;
  };

  const restoreScrollPosition = async () => {
    await nextTick();
    getScrollWrap()?.scrollTo({ top: savedPosition });
  };

  return {
    showAttendeesList,
    total,
    queryText,
    scrollRef,
    loadMore,
    refreshList,
    handleInput,
    handleScroll,
    saveScrollPosition,
    restoreScrollPosition,
  };
}
