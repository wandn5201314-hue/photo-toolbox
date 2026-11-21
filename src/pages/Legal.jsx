import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { APP } from '@/config';

const PRIVACY = [
  ['我們不收集你的照片', '有點意思照片工具箱的壓縮、縮放、格式轉換、九宮格切圖與 LINE 貼圖輸出，全部在你的裝置上完成。照片不會上傳到任何伺服器，我們也看不到。'],
  ['我們不收集個人資料', '本 App 不需要註冊帳號，不收集姓名、電子郵件、通訊錄、位置或廣告識別碼，也沒有追蹤或廣告。'],
  ['存在裝置上的資料', '你的偏好設定、自訂預設集和處理紀錄（張數與容量，不含照片）只存在這台裝置上。刪除 App 就會一併清除。'],
  ['照片的 Metadata', '一般壓縮與縮放會移除照片內的 Metadata（包含 GPS 位置）；「真正無損」模式則原封不動保留。'],
  ['兒童', '本 App 適合所有年齡使用，且不收集任何人的個人資料。'],
  ['聯絡我們', `有任何問題，請寫信到 ${APP.supportEmail}。`],
];
const TERMS = [
  ['服務內容', '本 App 提供照片壓縮、尺寸調整、格式轉換、切圖與 LINE 貼圖規格輸出等工具，全部在裝置上執行。'],
  ['你的內容', '你處理的照片所有權屬於你。請確認你有權處理與發布這些照片。'],
  ['原圖保護', '本 App 不會覆蓋或刪除你相簿中的原始照片。輸出檔在離開頁面前請記得儲存。'],
  ['責任限制', '在法律允許範圍內，我們不對因使用本 App 造成的間接損失負責。'],
  ['準據法', '本條款以中華民國法律為準據法。'],
];

export default function Legal({ kind = 'privacy' }) {
  const navigate = useNavigate();
  const isPrivacy = kind === 'privacy';
  return (
    <div className="min-h-screen bg-[#F7F3EA] text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-2xl px-5 pb-12 pt-[max(24px,env(safe-area-inset-top))]">
        <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))} aria-label="返回" className="-ml-2 mb-2 flex h-11 w-11 items-center justify-center">
          <ChevronLeft size={22} />
        </button>
        <h1 className="font-serif text-2xl font-bold">{isPrivacy ? '隱私權政策' : '使用條款'}</h1>
        <p className="mb-6 mt-1 text-xs text-zinc-500">{APP.name}・最後更新：{APP.legalUpdated}</p>
        <div className="space-y-5">
          {(isPrivacy ? PRIVACY : TERMS).map(([h, b]) => (
            <section key={h}><h2 className="mb-1 text-sm font-semibold">{h}</h2><p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{b}</p></section>
          ))}
        </div>
      </div>
    </div>
  );
}
