import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const cards = [
  { topic: "職場簡報", mandarinTerm: "簡報開場", naturalMixedSay: "今晡日𠊎想同大家分享這隻專案个進度。", sixianText: "今晡日𠊎想摎大家分享這隻專案个進度。", sixianPinyin: "gimˊ buˊ ngidˋ ngaiˇ xiongˋ lauˇ taiˊ gaˊ fongˊ hiangˇ liaˋ ziiˋ zongˊ ngonˋ eˋ jinˋ duˋ", hailuText: "今晡日𠊎想摎大家分享這隻專案个進度。", hailuPinyin: "gimˋ buˋ ngit ngaiˇ siongˊ lau tai gaˋ fongˋ hiongˇ liaˋ zhiˋ zongˋ ngonˋ eˋ jinˋ duˋ", dialectDiffNote: "四縣腔與海陸腔在「今晡日、想、進度」等字的調值與部分韻母不同；「摎」可用來表達『和、跟』。實際職場說法依家庭用語微調。", elderCheckPrompt: "週末請問長輩：四縣腔介紹工作內容時，您會怎麼自然地說「今天想跟大家分享專案進度」？哪些字會換？" },
  { topic: "職場簡報", mandarinTerm: "重點整理", naturalMixedSay: "最後𠊎整理三項重點，歡迎大家補充。", sixianText: "尾下𠊎整理三項重點，歡迎大家補充。", sixianPinyin: "miˇ haˊ ngaiˇ zungˊ liˊ samˊ hongˊ cungˊ diamˊ, fanˊ ngiamˊ taiˊ gaˊ buˊ cungˊ", hailuText: "尾下𠊎整理三項重點，歡迎大家補充。", hailuPinyin: "muiˇ haˊ ngaiˇ zungˋ liˊ samˋ hongˊ cungˊ diamˊ, fanˊ ngiamˊ taiˊ gaˋ buˊ cungˊ", dialectDiffNote: "「尾下」常用於四縣腔的『最後』，海陸腔也聽得到但聲調讀法不同；整理、重點屬現代書面詞。", elderCheckPrompt: "週末問長輩：做完一段說明後，您會怎麼說「最後整理幾個重點」？會用『尾下』還是別的講法？" },
  { topic: "職場簡報", mandarinTerm: "數據圖表", naturalMixedSay: "這張圖表看得出來，客戶需求有增加。", sixianText: "這張圖表看得出來，客戶个需求有增加。", sixianPinyin: "liaˋ zongˊ tuˊ biauˊ konˊ dedˋ chutˋ loiˇ, kabˋ huˊ eˋ suˊ kiuˇ iuˊ zenˊ gaˊ", hailuText: "這張圖表看得出來，客戶个需求有增加。", hailuPinyin: "liaˋ zhongˋ tuˋ biauˋ konˋ ded loiˇ, kabˋ fuˊ eˋ suˊ kiuˇ rhiuˇ zenˋ gaˋ", dialectDiffNote: "「客戶、需求、圖表」是現代工作詞彙，各腔多借用華語詞；四縣與海陸的入聲、聲調有差異。", elderCheckPrompt: "週末請長輩幫忙確認：若用客語介紹圖表或生意變好，您會怎麼說『需求增加』？" },
  { topic: "科技新知", mandarinTerm: "同步進度", naturalMixedSay: "下晝開會，𠊎摎你同步一下進度。", sixianText: "下晝開會，𠊎摎你對一下進度。", sixianPinyin: "haˊ ziuˋ koiˊ fi, ngaiˇ lauˇ ngiˇ duiˋ idˋ haˊ jinˋ duˋ", hailuText: "下晝開會，𠊎摎你對一下進度。", hailuPinyin: "haˊ zhiuˊ koiˋ fi, ngaiˇ lau ngiˇ duiˊ rhid haˊ jinˋ duˋ", dialectDiffNote: "『同步』是辦公室常見外來概念，口語可說『對一下』；兩腔「下晝」和「對」的調值不同。", elderCheckPrompt: "週末問長輩：要跟同事確認事情、對一下目前進度，您會用哪個客語動詞？" },
  { topic: "科技新知", mandarinTerm: "遠距開會", naturalMixedSay: "今晡日𠊎在屋下用線上會議開會。", sixianText: "今晡日𠊎在屋下用線上會議開會。", sixianPinyin: "gimˊ buˊ ngidˋ ngaiˇ caiˊ vugˋ haˊ yungˋ xienˊ songˊ fiˊ ngiˊ koiˊ fiˊ", hailuText: "今晡日𠊎在屋下用線上會議開會。", hailuPinyin: "gimˋ buˋ ngit ngaiˇ caiˇ vugˋ haˊ rhungˊ sienˋ shongˋ fiˊ ngiˊ koiˋ fiˊ", dialectDiffNote: "『線上會議、遠距』屬新式說法，可以保留科技詞再用客語說明；「在、用」等字兩腔讀音不同。", elderCheckPrompt: "週末問長輩：以前要說人在家裡透過電話跟遠方的人開會，您會怎麼描述？" },
  { topic: "科技新知", mandarinTerm: "AI 工具", naturalMixedSay: "𠊎用 AI 工具整理會議重點，還愛自家檢查。", sixianText: "𠊎用 AI 工具整理會議重點，還愛自家檢查。", sixianPinyin: "ngaiˇ yungˋ AIˊ gungˊ guˋ zungˊ liˊ fiˊ ngiˊ cungˊ diamˊ, hanˇ oiˋ qiˊ gaˊ giamˊ chaˊ", hailuText: "𠊎用 AI 工具整理會議重點，還愛自家檢查。", hailuPinyin: "ngaiˇ rhungˊ AIˊ gungˋ guˊ zungˋ liˊ fiˊ ngiˊ cungˊ diamˊ, hanˇ oiˋ qiˊ gaˊ giamˋ caˋ", dialectDiffNote: "AI 可直接唸字母或說人工智慧；工具與檢查可用現代借詞。四縣『自家』與海陸常見『自家』，音調略異。", elderCheckPrompt: "週末問長輩：『工具幫忙整理資料，但自己還要檢查』用客語怎麼講最順？" },
  { topic: "科技新知", mandarinTerm: "雲端檔案", naturalMixedSay: "檔案放在雲端，大家就做得著。", sixianText: "檔案放在雲端，大家就做得著。", sixianPinyin: "tamˊ onˇ fongˋ caiˊ yunˇ tonˇ, taiˊ gaˊ qiuˊ zoˋ dedˋ doˋ", hailuText: "檔案放在雲端，大家就做得著。", hailuPinyin: "tamˋ onˇ fongˋ caiˇ rhunˇ tonˇ, taiˋ gaˋ ciuˋ zoˋ ded doˋ", dialectDiffNote: "『雲端』是科技新詞；『做得著』表示能取得或找得到。兩腔雲、在、就等字的讀音有別。", elderCheckPrompt: "週末問長輩：若東西放好、大家都找得到，客語會怎麼說？『做得著』用得自然嗎？" },
  { topic: "辦公室社交", mandarinTerm: "加班", naturalMixedSay: "今晡日事情較多，可能愛加班。", sixianText: "今晡日事情較多，可能愛加班。", sixianPinyin: "gimˊ buˊ ngidˋ siiˊ qingˇ kaˋ doˊ, koˊ nenˇ oiˋ gaˊ banˊ", hailuText: "今晡日事情較多，可能愛加班。", hailuPinyin: "gimˋ buˋ ngit siiˇ cinˇ kaˊ doˋ, koˊ nenˇ oiˋ gaˋ banˋ", dialectDiffNote: "加班是現代職場借詞，通常直接沿用；『較多、可能、愛』兩腔調值各有差異。", elderCheckPrompt: "週末問長輩：工作做毋忒、需要留下來繼續做，您以前會怎麼說？" },
  { topic: "辦公室社交", mandarinTerm: "點外送", naturalMixedSay: "暗晡頭大家共下點外送，想食麼个？", sixianText: "暗晡頭大家共下訂外送，想食麼个？", sixianPinyin: "amˋ buˊ teuˇ taiˊ gaˊ kiungˊ haˊ dinˋ ngoiˊ sungˋ, xiongˋ siidˋ maˊ geˊ", hailuText: "暗晡頭大家共下訂外送，想食麼个？", hailuPinyin: "amˋ buˋ teuˇ taiˋ gaˋ kiungˊ haˊ dinˋ ngoiˇ sungˋ, siongˊ shid maˊ gaiˇ", dialectDiffNote: "『外送』是現代用語；日常口語也可能用『訂食个』或直接說外送平台名稱。『麼个』在兩腔聲韻不同。", elderCheckPrompt: "週末問長輩：大家一起訂餐、叫東西來食，您習慣怎麼說？家鄉有沒有特別講法？" },
  { topic: "辦公室社交", mandarinTerm: "午休聊天", naturalMixedSay: "食飽後歇睏一下，𠊎兜來聊聊。", sixianText: "食飽後歇睏一下，𠊎兜來講話。", sixianPinyin: "siidˋ bauˋ heuˊ hiedˋ kunˋ idˋ haˊ, ngaiˇ deuˊ loiˇ gongˊ faˋ", hailuText: "食飽後歇睏一下，𠊎兜來講話。", hailuPinyin: "shid bauˊ heuˊ hied kunˇ rhid haˊ, ngaiˇ deuˋ loiˇ gongˋ faˊ", dialectDiffNote: "『歇睏』是休息的自然說法；『午休』可拆解成食飽後歇一下。兩腔『食、後、話』音值不同。", elderCheckPrompt: "週末問長輩：吃飽後休息一會兒，您會怎麼邀人一起歇睏、聊天？" },
  { topic: "辦公室社交", mandarinTerm: "同事協作", naturalMixedSay: "這件事情愛摎同事共下做，正較遽。", sixianText: "這件事情愛摎同事共下做，正較遽。", sixianPinyin: "liaˋ kienˋ siiˊ qingˇ oiˋ lauˇ tungˇ siiˊ kiungˊ haˊ zoˋ, zangˋ kaˋ kiugˋ", hailuText: "這件事情愛摎同事共下做，正較遽。", hailuPinyin: "liaˋ kienˋ siiˇ cinˇ oiˋ lau tungˇ siiˊ kiungˊ haˊ zoˋ, zhangˊ kaˊ kiugˋ", dialectDiffNote: "『共下』有一起之意，『正較遽』是這樣比較快。『同事、協作』為現代職場詞，可按語境混合使用。", elderCheckPrompt: "週末問長輩：幾個人一起做事情比較快，您會怎麼講？『共下做』在家中常用嗎？" },
  { topic: "科技新知", mandarinTerm: "截止期限", naturalMixedSay: "這份資料愛拜五下晝以前交。", sixianText: "這份資料愛拜五下晝以前交。", sixianPinyin: "liaˋ funˋ ziˊ liauˇ oiˋ baiˋ ngˊ haˊ ziuˋ yiˊ qienˇ gauˊ", hailuText: "這份資料愛拜五下晝以前交。", hailuPinyin: "liaˋ funˋ zˋ liauˇ oiˋ baiˇ ngˋ haˊ zhiuˊ rhˋ cienˇ gauˋ", dialectDiffNote: "『截止期限』可以換成具體日期時間，口語說『以前交』直接清楚；星期與下晝的腔調需留意。", elderCheckPrompt: "週末問長輩：要提醒別人星期五下午前交東西，您會怎麼自然地講？" },
  { topic: "職場簡報", mandarinTerm: "回覆郵件", naturalMixedSay: "𠊎下晝回覆 email 分你。", sixianText: "𠊎下晝回覆 email 分你。", sixianPinyin: "ngaiˇ haˊ ziuˋ fuiˊ fuˋ emailˊ bunˊ ngiˇ", hailuText: "𠊎下晝回覆 email 分你。", hailuPinyin: "ngaiˇ haˊ zhiuˊ fuiˋ fuˊ emailˊ bunˊ ngiˇ", dialectDiffNote: "Email 可保留英文，『分你』常表達給你；正式場合也可用回覆郵件。『下晝』兩腔調值不同。", elderCheckPrompt: "週末問長輩：『晚一點我再寄信給你』可以怎麼說？英文詞混在客語裡會怎麼唸？" }
];

async function main() {
  await prisma.userProfile.upsert({
    where: { id: "00000000-0000-4000-8000-000000000001" },
    update: {},
    create: { id: "00000000-0000-4000-8000-000000000001", displayName: "客語學習者" }
  });
  for (const card of cards) {
    await prisma.workplaceCard.upsert({
      where: { topic_mandarinTerm: { topic: card.topic, mandarinTerm: card.mandarinTerm } },
      update: card,
      create: card
    });
  }
  console.log(`Seeded 1 demo profile and ${cards.length} workplace cards.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
