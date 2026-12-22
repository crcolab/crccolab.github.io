---
title: 主機落地，萬事OK？海纜受損時，有機會讓數位服務還能通嗎？
date: 2026-12-04
last_modified_at: 2026-12-23
category: SLIDES
summary: 彭宬十二月 4 日在「公民社會如何參與數位韌性」對話的英文投影片：主機放在台灣還不夠，網域名稱、憑證、時鐘與嵌入檔案仍要向海外查詢，斷線一小時後 86.6% 的位址紀錄已過期。附投影片全文與 PDF 下載。
og_description: 主機架在台灣，海纜一斷，服務還打得開嗎？300 個知名台灣服務中，23 個的名稱伺服器全在境外；287 張憑證若無法更新，90 天後 57.5% 過期。彭宬十二月 4 日投影片，附可以下週就做的封鎖境外流量演練。
image: /assets/2026-DEC-04-hosting-in-taiwan-deck.jpg
image_width: 1600
image_height: 900
image_alt: 投影片封面。左側黑色大字「Is Hosting in Taiwan Enough?」，副標「Can Digital Services Stay Up When the Internet Disrupt?」。左下是程式碼視窗圖示，標示「Your service hosted in Taiwan」，拉出藍、綠、橘、萊姆綠、桃紅五條線，越過虛線進入右側淡藍色的「Abroad」區，分別連到「Names：DNS resolution」「Certificates：TLS/PKI and trust」「Clocks：time and validity windows」「Embedded files：CDN and third-party embeds」「Map tiles, licences：geo and media licensing」。底部為 CRC 標誌與「Cyborg Resilience Co-lab · Taiwan Network Resilience Report · Dec 4, 2026」。
author: 彭宬
author_slug: cheng
fulltext: fulltext/hosting-in-taiwan-deck.md
fulltext_kind: slides
fulltext_lang: en
download_url: /ideas/2026-12-04-hosting-in-taiwan-deck/is-hosting-in-taiwan-enough.pdf
download_name: CRC-Is-Hosting-in-Taiwan-Enough.pdf
download_size: 6.1 MB
tags:
  - 數位韌性
  - 斷網
  - 斷網演練
  - 海纜
  - 海底電纜
  - 數位關鍵基礎設施
  - 主機落地
  - DNS
  - TLS 憑證
  - 營運持續計畫
  - 災難復原演練
  - 台灣
about:
  - 斷網時的數位服務可用性
  - 營運持續與災難復原演練
  - 台灣網路基礎設施
mentions:
  - name: 開放文化基金會（OCF）
    url: https://ocf.tw/
  - name: ARTICLE 19
    url: https://www.article19.org/
  - name: DSET
    url: https://dset.tw/
  - name: 財團法人聯合信用卡處理中心（NCCC）
    url: https://www.nccc.com.tw/
  - name: 財金資訊股份有限公司（FISC）
    url: https://www.fisc.com.tw/
  - name: Atlassian
    url: https://www.atlassian.com/
  - name: Cloudflare
    url: https://www.cloudflare.com/
  - name: GitHub
    url: https://github.com/
  - name: GitLab
    url: https://about.gitlab.com/
citations:
  - name: "RFC 2308: Negative Caching of DNS Queries (DNS NCACHE)"
    url: https://www.rfc-editor.org/rfc/rfc2308
    publisher: IETF
  - name: "RFC 2181: Clarifications to the DNS Specification"
    url: https://www.rfc-editor.org/rfc/rfc2181
    publisher: IETF
---

[彭宬](/team/cheng/)十二月 4 日在[「公民社會如何參與數位韌性：台灣與印太對話」](/events/2026-11-25-civil-society-indo-pacific-dialogue/)第一場分享〈主機落地，萬事OK？海纜受損時，有機會讓數位服務還能通嗎？〉，以下是當天的英文投影片，共 48 頁。活動由開放文化基金會（OCF）、ARTICLE 19 與 DSET 合辦。

投影片取材自 [CRC](/) 正在撰寫的 Taiwan Network Resilience Report，問的是：主機放在台灣，就夠了嗎？投影片的回答是「伺服器在台灣只是入場券，不是解答」。就算主機架在島內，服務仍要向海外查詢網域名稱（DNS）、驗證憑證（TLS/PKI）、校正時間，並載入 CDN 與第三方嵌入檔、地圖圖磚與授權。

## 投影片重點

- **三種斷網層級，依影響而非成因定義**：50% 降載（50% Degradation）、與國際斷纜（Global Cutoff）、島內彼此斷聯（Island Partition），並以十個各有前例的情境模擬，例如 2006 年恆春地震與 2022 年東加海纜全斷。
- **共用依賴會讓服務一起倒**：300 個知名台灣服務中，有 23 個的名稱伺服器全部在境外，涵蓋銀行、新聞媒體與交通。
- **快取撐不了多久**：斷線 5 分鐘後，一半的位址紀錄已過期，一小時後 86.6% 過期；實驗中 259 個頁面只有 138 個（53%）正常顯示，61 個連自己的網域名稱都解析不到。
- **日曆會繼續弄壞東西**：量測的 287 張台灣服務憑證若無法更新，30 天後 5.9%、47 天後 18.5%、90 天後 57.5% 過期；第 13 天根區對 .tw 的簽章到期，每個 .tw 名稱在驗證型解析器上都會失敗。
- **推播、刷卡與人**：推播在每種情境下都會失效，要自建拉取路徑；臨櫃刷卡走國內的 NCCC／FISC 樞紐，搭配措施還能運作，線上結帳則要經過常由境外營運的金流閘道、3-D Secure 與發卡行伺服器。人也是依賴：城市斷線時，得有人在伺服器旁接上鍵盤。
- **用演練量出答案**：建議下週就做「封鎖境外流量演練」（egress-blocked drill），再把服務在島內的備援站拉起來，量測復原時間與資料時差，然後切回。台灣公布了演練義務，報告卻找不到任何一份台灣切換演練過程的公開紀錄。

投影片中的互動工具是 CRC 的[數位服務網路韌性依賴地圖](/pub/net-resil-report-2026/)，可以逐一查看每項依賴在三種斷網層級下會發生什麼，以及每項整備措施犧牲了什麼、可能被如何濫用。演練宣導卡片則取自[你的 30 分鐘網路生存指南](/ideas/2026-07-28-30-minute-network-survival-guide/)。

完整報告完成時想收到通知，請填寫[報告通知表單](https://forms.gle/QnRJyzhagcoKR9JS9){: target="_blank" rel="noopener"}。
