/* =========================================
   星語之境 Starry Tarot - 塔羅資料與互動邏輯
   純原生 JavaScript，無需任何外部套件或 API
   ========================================= */

(function () {
  "use strict";

  // 占卜主題對照
  const THEMES = {
    love: {
      label: "愛情",
      focus: "情感互動與內心連結",
      closingTip: "在關係中保留真誠溝通與溫柔界線，讓彼此的步調有空間自然靠近。"
    },
    study: {
      label: "學業",
      focus: "學習節奏與知識累積",
      closingTip: "將大目標拆解為每天可完成的小步驟，維持穩定節奏比一時衝刺更能看見成果。"
    },
    career: {
      label: "事業",
      focus: "職涯方向與行動策略",
      closingTip: "盤點自身優勢並善用身邊資源，在穩健推進的同時為新機會保留彈性。"
    },
    general: {
      label: "綜合",
      focus: "整體運勢與生活平衡",
      closingTip: "傾聽內在直覺並照顧日常身心狀態，小小的覺察往往能帶來最踏實的轉變。"
    }
  };

  // 三張牌陣位置定義
  const POSITIONS = [
    {
      key: "past",
      zh: "過去",
      en: "PAST",
      desc: "反映影響目前局面的過往經驗、伏筆或能量基礎。"
    },
    {
      key: "present",
      zh: "現在",
      en: "PRESENT",
      desc: "呈現你當下所處的核心狀態、主要課題與正在發生的變化。"
    },
    {
      key: "future",
      zh: "未來",
      en: "FUTURE",
      desc: "象徵若順著現有脈絡發展，接下來最可能迎來的趨勢與方向。"
    }
  ];

  // 統一且精緻的塔羅牌背面 SVG
  const CARD_BACK_SVG = `
    <svg viewBox="0 0 140 228" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="8" y="8" width="124" height="212" rx="8" stroke="#e6c88e" stroke-opacity="0.72" stroke-width="1.2"/>
      <rect x="14" y="14" width="112" height="200" rx="5" stroke="#e6c88e" stroke-opacity="0.35" stroke-width="0.9"/>
      <path d="M22 26L26 22L30 26L26 30Z" fill="#e6c88e" fill-opacity="0.75"/>
      <path d="M110 26L114 22L118 26L114 30Z" fill="#e6c88e" fill-opacity="0.75"/>
      <path d="M22 202L26 198L30 202L26 206Z" fill="#e6c88e" fill-opacity="0.75"/>
      <path d="M110 202L114 198L118 202L114 206Z" fill="#e6c88e" fill-opacity="0.75"/>
      <circle cx="70" cy="114" r="36" stroke="#e6c88e" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="3 3"/>
      <circle cx="70" cy="114" r="24" stroke="#f3bdd4" stroke-opacity="0.45" stroke-width="0.9"/>
      <path d="M70 68L73.5 103.5L102 114L73.5 124.5L70 160L66.5 124.5L38 114L66.5 103.5Z" fill="#e6c88e" fill-opacity="0.18" stroke="#e6c88e" stroke-width="1.1"/>
      <path d="M77 101C69 102 64 108 65 116C66 123 72 128 79 127C74 132 66 132 60 127C53 121 53 110 60 103C65 98 72 97 77 101Z" fill="#f6e3ba" fill-opacity="0.9"/>
      <circle cx="79" cy="114" r="2.2" fill="#f3bdd4"/>
      <path d="M70 30L71.8 36.2L78 38L71.8 39.8L70 46L68.2 39.8L62 38L68.2 36.2Z" fill="#f3bdd4" fill-opacity="0.8"/>
      <path d="M70 182L71.8 188.2L78 190L71.8 191.8L70 198L68.2 191.8L62 190L68.2 188.2Z" fill="#f3bdd4" fill-opacity="0.8"/>
    </svg>
  `;

  // 22 張大阿爾克那塔羅牌本地資料庫
  const MAJOR_ARCANA = [
    {
      id: 0,
      numeral: "0",
      nameZh: "愚者",
      nameEn: "The Fool",
      keywordsUpright: "新開始、純真、勇於冒險",
      keywordsReversed: "猶豫不前、過於衝動、忽略細節",
      upright: "象徵嶄新的旅程與無限可能，提醒你放下過度設限，懷抱好奇心邁出第一步。",
      reversed: "顯示你可能對未知感到不安，或在行動前缺少周全評估，需要多一點踏實準備。",
      advice: {
        love: "以輕鬆真誠的態度認識新可能，不必急著為關係貼標籤，享受相處本身的自然流動。",
        study: "適合嘗試新的學習方法或跨領域主題，保持好奇心能讓你更快進入狀態。",
        career: "面對新專案或轉變時可大膽探索，但同時要確認基本條件與可行性。",
        general: "給自己一次重新出發的機會，勇敢踏出舒適圈的同時，也記得留意腳下的每一步。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="30" r="11" stroke="#e6c88e" stroke-width="1.8"/><path d="M50 12V16M50 44V48M32 30H36M64 30H68M37 17L40 20M60 40L63 43M63 17L60 20M40 40L37 43" stroke="#f3bdd4" stroke-width="1.5" stroke-linecap="round"/><path d="M22 78L48 56L62 68L78 52" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 56L54 68L46 68Z" fill="#f3bdd4" fill-opacity="0.7"/></svg>`
    },
    {
      id: 1,
      numeral: "I",
      nameZh: "魔術師",
      nameEn: "The Magician",
      keywordsUpright: "創造力、行動力、資源齊備",
      keywordsReversed: "能量分散、自我懷疑、執行受阻",
      upright: "代表你已具備實現想法的能力與工具，現在正是將靈感化為具體行動的時刻。",
      reversed: "提醒你可能因缺乏自信或目標分散而停滯，需要重新聚焦在最核心的一件事。",
      advice: {
        love: "主動展現你的真誠與魅力，清楚表達心意會比默默猜測更能拉近距離。",
        study: "善用筆記、工具與同儕討論，把零散知識整合成自己的系統會事半功倍。",
        career: "你的專業能力正待發揮，適合主動提案或展現主導力，讓別人看見你的實力。",
        general: "把注意力收回到當下可控的事情上，一步步落實計畫就能看見明顯進展。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M32 28C32 22 42 22 50 28C58 34 68 34 68 28C68 22 58 22 50 28C42 34 32 34 32 28Z" stroke="#f3bdd4" stroke-width="1.8"/><line x1="50" y1="42" x2="50" y2="82" stroke="#e6c88e" stroke-width="2" stroke-linecap="round"/><path d="M50 38L53 45L60 48L53 51L50 58L47 51L40 48L47 45Z" fill="#e6c88e"/><circle cx="30" cy="68" r="3" fill="#f3bdd4"/><circle cx="70" cy="68" r="3" fill="#f3bdd4"/></svg>`
    },
    {
      id: 2,
      numeral: "II",
      nameZh: "女祭司",
      nameEn: "The High Priestess",
      keywordsUpright: "直覺、靜心洞察、內在智慧",
      keywordsReversed: "忽略直覺、資訊不明、心緒浮躁",
      upright: "象徵沉靜的智慧與敏銳的直覺，答案往往不在外界喧囂裡，而在你靜下心後的察覺。",
      reversed: "指出你可能過度依賴外界意見或急於表態，導致忽略了內心真正的聲音。",
      advice: {
        love: "先觀察彼此的互動細節與內心感受，不必急著逼問答案，時間會顯露真心。",
        study: "適合安靜獨處、深度閱讀與反思整理，靜心理解比盲目刷題更有幫助。",
        career: "重要決定前請先蒐集完整資訊，保留低調觀察的空間能避免踩入盲點。",
        general: "替自己安排一段不被打擾的獨處時光，傾聽內在直覺會讓你更看清方向。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><line x1="26" y1="22" x2="26" y2="80" stroke="#e6c88e" stroke-width="2"/><line x1="74" y1="22" x2="74" y2="80" stroke="#e6c88e" stroke-width="2"/><path d="M56 32C46 34 40 43 42 53C44 62 52 68 61 66C55 72 44 73 37 66C29 59 29 45 37 37C42 32 50 30 56 32Z" fill="#f6e3ba" fill-opacity="0.88"/><circle cx="57" cy="49" r="3" fill="#f3bdd4"/></svg>`
    },
    {
      id: 3,
      numeral: "III",
      nameZh: "皇后",
      nameEn: "The Empress",
      keywordsUpright: "豐盛、滋養、溫柔創造",
      keywordsReversed: "過度付出、自我忽略、靈感卡關",
      upright: "代表豐沛的生命力、美感與照顧他人的溫柔能量，適合細心耕耘並享受生活的美好。",
      reversed: "提醒你可能把重心全放在他人身上而忽略自己，需要先補足內在的能量與安全感。",
      advice: {
        love: "用溫暖的陪伴與欣賞滋養關係，同時也別忘了好好寵愛與肯定自己。",
        study: "在舒適的環境中穩定累積成果，創作、企劃或表達類的學習特別容易有亮眼發揮。",
        career: "重視品質、美感與人際合作，你的細心與親和力將為團隊帶來穩定成長。",
        general: "放慢腳步感受生活中的小確幸，照顧好睡眠與飲食，豐盛感會自然隨之而來。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="42" r="16" stroke="#e6c88e" stroke-width="1.8"/><line x1="50" y1="58" x2="50" y2="82" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><line x1="39" y1="70" x2="61" y2="70" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><path d="M38 22L44 16L50 21L56 16L62 22" stroke="#f3bdd4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    {
      id: 4,
      numeral: "IV",
      nameZh: "皇帝",
      nameEn: "The Emperor",
      keywordsUpright: "秩序、責任、穩固結構",
      keywordsReversed: "過度僵化、控制欲強、缺乏紀律",
      upright: "象徵穩定的架構、理性決策與承擔責任的力量，適合建立明確規則並落實執行。",
      reversed: "顯示你可能過於執著掌控而顯得緊繃，或是在生活與計畫中缺乏清楚的界線。",
      advice: {
        love: "給予彼此安全感與承諾很重要，但也別忘了保持柔軟，避免用說教取代傾聽。",
        study: "訂立清楚的讀書課表與階段目標，按部就班的紀律會帶來扎實的成績進步。",
        career: "展現條理、專業與承擔力，適合整理流程、制定計畫或爭取更具責任的位置。",
        general: "先將生活裡混亂的事項排序整理，建立穩定節奏後，內心自然會更有底氣。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M24 64L30 34L44 48L50 28L56 48L70 34L76 64Z" stroke="#e6c88e" stroke-width="1.8" stroke-linejoin="round"/><line x1="24" y1="72" x2="76" y2="72" stroke="#f3bdd4" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="22" r="2.8" fill="#f3bdd4"/></svg>`
    },
    {
      id: 5,
      numeral: "V",
      nameZh: "教皇",
      nameEn: "The Hierophant",
      keywordsUpright: "學習傳承、信念、良師指引",
      keywordsReversed: "打破成規、獨立思考、觀念衝突",
      upright: "代表正統方法、值得信賴的建議與共同價值觀，向有經驗的人請教會帶來啟發。",
      reversed: "鼓勵你重新檢視習以為常的規範，尋找更符合自身特質與信念的做法。",
      advice: {
        love: "重視雙方價值觀的磨合與真誠承諾，坦誠交流彼此對未來的期待會更安心。",
        study: "虛心向師長或前輩請教，打穩基礎概念與經典架構能幫助你快速突破。",
        career: "遵守團隊默契並學習成熟的工作方法，建立良好口碑會帶來長遠助力。",
        general: "不妨尋求信任的導師、朋友意見，再結合自己的判斷走出踏實的道路。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="38" cy="36" r="9" stroke="#e6c88e" stroke-width="1.8"/><circle cx="62" cy="36" r="9" stroke="#f3bdd4" stroke-width="1.8"/><line x1="44" y1="43" x2="68" y2="76" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><line x1="56" y1="43" x2="32" y2="76" stroke="#f3bdd4" stroke-width="1.8" stroke-linecap="round"/><path d="M62 68L68 64M38 68L32 64" stroke="#e6c88e" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    {
      id: 6,
      numeral: "VI",
      nameZh: "戀人",
      nameEn: "The Lovers",
      keywordsUpright: "和諧共振、真心選擇、情感連結",
      keywordsReversed: "猶豫搖擺、步調不一、內心拉扯",
      upright: "象徵彼此吸引的契合感與忠於內心的選擇，當思想與情感一致時將展現強大力量。",
      reversed: "指出你可能正面臨兩難或價值觀落差，需要先釐清自己真正在乎的是什麼。",
      advice: {
        love: "敞開心扉表達真實情感，彼此尊重與雙向奔赴能讓關係進入更溫暖的階段。",
        study: "選擇自己真正有熱情的方向投入，或與合拍的夥伴組隊學習會更有動力。",
        career: "合作夥伴的默契是關鍵，面對重要選項時請忠於自己的核心價值做出決定。",
        general: "與其勉強迎合他人期待，不如傾聽內心最真誠的渴望，做出無愧於心的選擇。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="24" r="8" stroke="#e6c88e" stroke-width="1.6"/><path d="M50 76C50 76 26 60 26 44C26 36 32 31 39 31C44 31 48 34 50 38C52 34 56 31 61 31C68 31 74 36 74 44C74 60 50 76 50 76Z" stroke="#f3bdd4" stroke-width="1.8" fill="#f3bdd4" fill-opacity="0.12"/></svg>`
    },
    {
      id: 7,
      numeral: "VII",
      nameZh: "戰車",
      nameEn: "The Chariot",
      keywordsUpright: "意志力、突破前進、掌控方向",
      keywordsReversed: "方向失焦、急躁受挫、力不從心",
      upright: "代表明確的目標與堅定意志，只要收斂分心並全力推進，就能跨越眼前的障礙。",
      reversed: "提醒你目前可能太急於求成，或同時拉扯太多方向，先穩住節奏才能重新加速。",
      advice: {
        love: "主動為關係創造共同目標與進展，同時留意避免因過度強勢而忽略對方感受。",
        study: "非常適合衝刺考試或完成大型報告，鎖定優先事項並專注執行就能取得佳績。",
        career: "拿出果斷與執行力迎接挑戰，主導節奏會讓你從競爭中脫穎而出。",
        general: "明確寫下最想達成的一件事，集中精力往前推進，行動本身就能驅散迷惘。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><polygon points="50,18 68,46 50,82 32,46" stroke="#e6c88e" stroke-width="1.8" fill="#e6c88e" fill-opacity="0.08"/><circle cx="50" cy="48" r="7" stroke="#f3bdd4" stroke-width="1.6"/><path d="M22 46H32M68 46H78" stroke="#f3bdd4" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    {
      id: 8,
      numeral: "VIII",
      nameZh: "力量",
      nameEn: "Strength",
      keywordsUpright: "溫柔堅韌、內在勇氣、自我接納",
      keywordsReversed: "自信低落、情緒內耗、過度逞強",
      upright: "象徵以柔克剛的真正力量，透過耐心、同理與穩定情緒，你能溫和地化解難題。",
      reversed: "提醒你最近可能對自己太嚴苛或壓抑疲憊，請允許自己適度休息並重新肯定自我。",
      advice: {
        love: "溫柔與耐心是最動人的魅力，用理解代替指責能讓彼此的心靠得更近。",
        study: "面對困難科目不要氣餒，保持穩定心態與持續練習，你比自己想像得更有韌性。",
        career: "遇到棘手溝通或壓力時，沉著與高情商會是你最有力的武器。",
        general: "善待自己的情緒起伏，相信溫柔而堅定的步伐終會帶你走過考驗。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M34 26C34 21 43 21 50 26C57 31 66 31 66 26C66 21 57 21 50 26C43 31 34 31 34 26Z" stroke="#e6c88e" stroke-width="1.6"/><path d="M50 38C59 48 66 57 66 66C66 75 59 82 50 82C41 82 34 75 34 66C34 57 41 48 50 38Z" stroke="#f3bdd4" stroke-width="1.8" fill="#f3bdd4" fill-opacity="0.12"/><path d="M50 54C54 59 56 63 56 67C56 71 53 74 50 74C47 74 44 71 44 67C44 63 46 59 50 54Z" fill="#e6c88e" fill-opacity="0.7"/></svg>`
    },
    {
      id: 9,
      numeral: "IX",
      nameZh: "隱者",
      nameEn: "The Hermit",
      keywordsUpright: "內省沉澱、獨立思考、智慧微光",
      keywordsReversed: "過度孤立、逃避現實、思慮過多",
      upright: "鼓勵你暫時遠離外界雜音，在安靜沉澱中整理思緒，找到屬於自己的核心答案。",
      reversed: "提醒你別把自己關在過於封閉的小世界裡，適時向信任的人傾訴能解開死結。",
      advice: {
        love: "給彼此適當的個人空間與沉澱時間，先了解自己的需求，才能經營更成熟的關係。",
        study: "非常利於獨立研究、深入複習與專題撰寫，專注投入將帶來深刻的收穫。",
        career: "適合停下來檢視長期職涯定位，不盲從他人腳步，累積獨特而深厚的專業。",
        general: "放慢社交與比較的速度，留一點時間寫下想法或散步，微光會為你照亮下一步。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M50 20V30" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><polygon points="36,34 64,34 59,74 41,74" stroke="#e6c88e" stroke-width="1.8" fill="#e6c88e" fill-opacity="0.08"/><path d="M50 43L52.8 51.2L61 54L52.8 56.8L50 65L47.2 56.8L39 54L47.2 51.2Z" fill="#f3bdd4"/><line x1="34" y1="80" x2="66" y2="80" stroke="#e6c88e" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    {
      id: 10,
      numeral: "X",
      nameZh: "命運之輪",
      nameEn: "Wheel of Fortune",
      keywordsUpright: "轉機來臨、順勢而為、週期變化",
      keywordsReversed: "抗拒改變、節奏延遲、反覆課題",
      upright: "象徵局勢正迎來新的轉折與契機，保持開放彈性、順應時機行動會帶來好運。",
      reversed: "顯示外在變動讓你感到措手不及，或同樣的習慣再次出現，是時候調整應對方式。",
      advice: {
        love: "關係可能出現意想不到的轉折或新緣分，以開放心態迎接變化而非緊抓過去。",
        study: "學習表現正處於轉折點，調整複習策略或把握新資源，有機會扭轉原本的瓶頸。",
        career: "環境與機會正在流動，保持警覺與彈性，隨時準備接住突然出現的好契機。",
        general: "世事本有高低起伏，順境時珍惜累積、低潮時安穩等待，轉機正悄悄醞釀。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="28" stroke="#e6c88e" stroke-width="1.8"/><circle cx="50" cy="50" r="14" stroke="#f3bdd4" stroke-width="1.4"/><line x1="50" y1="22" x2="50" y2="78" stroke="#e6c88e" stroke-width="1.4"/><line x1="22" y1="50" x2="78" y2="50" stroke="#e6c88e" stroke-width="1.4"/><line x1="30" y1="30" x2="70" y2="70" stroke="#e6c88e" stroke-opacity="0.65" stroke-width="1.2"/><line x1="70" y1="30" x2="30" y2="70" stroke="#e6c88e" stroke-opacity="0.65" stroke-width="1.2"/><circle cx="50" cy="50" r="4" fill="#f3bdd4"/></svg>`
    },
    {
      id: 11,
      numeral: "XI",
      nameZh: "正義",
      nameEn: "Justice",
      keywordsUpright: "客觀平衡、因果回饋、誠實面對",
      keywordsReversed: "失衡偏頗、逃避責任、判斷猶豫",
      upright: "代表公平、理性與對等的回報，過去的努力將獲得相應結果，也提醒你保持客觀公正。",
      reversed: "指出你可能因情緒影響判斷，或在付出與收穫之間感到失衡，需要重新檢視現況。",
      advice: {
        love: "檢視關係中的付出是否對等，用坦誠且理性的對話讓彼此回到平衡狀態。",
        study: "一分耕耘一分收穫，誠實面對弱項並針對性補強，成果會如實反映你的努力。",
        career: "處理合約、分工或評價時務必清楚透明，保持專業與公正能贏得長久信任。",
        general: "做決定前先寫下利弊清單，以客觀誠實的態度看待自己與現況，答案便會清晰。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><line x1="50" y1="20" x2="50" y2="78" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><line x1="24" y1="34" x2="76" y2="34" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><path d="M24 34L17 54H31L24 34Z" stroke="#f3bdd4" stroke-width="1.4"/><path d="M76 34L69 54H83L76 34Z" stroke="#f3bdd4" stroke-width="1.4"/><line x1="36" y1="78" x2="64" y2="78" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    {
      id: 12,
      numeral: "XII",
      nameZh: "倒吊人",
      nameEn: "The Hanged Man",
      keywordsUpright: "換位思考、暫停沉澱、新視角",
      keywordsReversed: "白費力氣、僵持不下、不願放手",
      upright: "提醒你暫時放慢腳步，換個角度看待眼前的瓶頸，短暫停頓反而能看見隱藏的解答。",
      reversed: "顯示你可能正陷入無謂的內耗或執著於行不通的做法，該是調整策略的時候了。",
      advice: {
        love: "試著站在對方的立場理解彼此的顧慮，不必急著推進，給情感一點自然呼吸的空間。",
        study: "遇到解不開的題目先暫停轉換思維，用不同角度切入或重新理解原理會有驚喜。",
        career: "短期內若推進緩慢，不妨趁機盤點流程與技能，為下一個階段做好準備。",
        general: "暫停並不代表退步，放下對立即結果的執著，反而能讓新的靈感悄悄浮現。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><line x1="22" y1="24" x2="78" y2="24" stroke="#e6c88e" stroke-width="2" stroke-linecap="round"/><line x1="50" y1="24" x2="50" y2="54" stroke="#e6c88e" stroke-width="1.8"/><circle cx="50" cy="66" r="11" stroke="#f3bdd4" stroke-width="1.8"/><circle cx="50" cy="66" r="17" stroke="#e6c88e" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 3"/></svg>`
    },
    {
      id: 13,
      numeral: "XIII",
      nameZh: "死神",
      nameEn: "Death",
      keywordsUpright: "蛻變更新、告別舊章、重新啟程",
      keywordsReversed: "抗拒結束、留戀過往、轉型緩慢",
      upright: "並非負面結局，而是象徵一個階段自然落幕，清理不再適合的舊事物後將迎來新生。",
      reversed: "反映你對改變仍有不捨，抓住已經消耗能量的習慣反而延緩了新開始的到來。",
      advice: {
        love: "放下過往的心結或舊有相處模式，才能讓關係徹底更新，或為真正合適的人騰出空間。",
        study: "果斷淘汰低效的讀書方式，重新調整作息與策略，你將迎來截然不同的進步。",
        career: "某項任務或階段即將完成，優雅收尾並迎接新角色，將開啟更具潛力的篇章。",
        general: "練習溫柔地向過去告別，每一次斷捨離都是在為更輕盈的未來騰出位置。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="44" r="18" stroke="#e6c88e" stroke-width="1.8"/><path d="M56 27C47 30 43 40 46 50C49 57 55 61 62 60C54 64 43 62 37 54C30 45 33 32 43 27C47 25 52 25 56 27Z" fill="#e6c88e" fill-opacity="0.45"/><path d="M50 66V84M50 76C44 73 41 69 41 69M50 76C56 73 59 69 59 69" stroke="#f3bdd4" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    {
      id: 14,
      numeral: "XIV",
      nameZh: "節制",
      nameEn: "Temperance",
      keywordsUpright: "調和平衡、療癒耐心、循序漸進",
      keywordsReversed: "作息失衡、缺乏耐心、情緒失調",
      upright: "象徵溫和的融合與內在平衡，提醒你避免走極端，在穩定調和中自然醞釀成果。",
      reversed: "指出近期節奏可能過度緊繃或失衡，需要先調整身心步調、找回從容感。",
      advice: {
        love: "細水長流的陪伴最能建立深厚信任，用溫和溝通慢慢磨合出舒服的相處節奏。",
        study: "兼顧讀書與休息，保持規律進度能讓記憶更穩固，避免考前過度透支。",
        career: "善於協調不同立場與資源，穩健合作與耐心溝通將為你贏得良好進展。",
        general: "在忙碌與放鬆之間找到剛剛好的平衡點，讓身心回到柔和穩定的狀態。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M24 28H42L38 42H28L24 28Z" stroke="#e6c88e" stroke-width="1.7" stroke-linejoin="round"/><path d="M58 60H76L72 74H62L58 60Z" stroke="#e6c88e" stroke-width="1.7" stroke-linejoin="round"/><path d="M37 42C44 48 56 50 64 60" stroke="#f3bdd4" stroke-width="2" stroke-linecap="round"/><path d="M33 46C42 54 52 56 60 64" stroke="#f3bdd4" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/></svg>`
    },
    {
      id: 15,
      numeral: "XV",
      nameZh: "惡魔",
      nameEn: "The Devil",
      keywordsUpright: "執念誘惑、自我束縛、覺察慾望",
      keywordsReversed: "掙脫束縛、清醒釋放、重拾自主",
      upright: "提醒你留意是否被焦慮、慣性依賴或短暫誘惑牽著走，其實解開束縛的鑰匙就在手中。",
      reversed: "是相當正向的覺醒訊號，代表你正準備看清限制並逐步拿回生活的主導權。",
      advice: {
        love: "檢視關係中是否有過度依賴、不安或猜忌，建立健康界線才能擁有輕鬆的愛。",
        study: "留意分心誘惑與拖延習慣，減少無意識滑手機的時間，就能迅速找回專注力。",
        career: "避免只為了外在壓力或短期利益勉強自己，評估長期價值並守住自身底線。",
        general: "誠實面對讓自己消耗能量的習慣，從今天開始做一個微小但清醒的改變。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="38" cy="54" r="14" stroke="#e6c88e" stroke-width="1.8"/><circle cx="62" cy="54" r="14" stroke="#f3bdd4" stroke-width="1.8"/><path d="M50 20L54 30L64 30L56 36L59 46L50 40L41 46L44 36L36 30L46 30Z" stroke="#e6c88e" stroke-width="1.4"/></svg>`
    },
    {
      id: 16,
      numeral: "XVI",
      nameZh: "高塔",
      nameEn: "The Tower",
      keywordsUpright: "打破假象、突發轉變、重新築基",
      keywordsReversed: "延後改變、內在震盪、避開危機",
      upright: "象徵舊有不穩固的結構被迅速打破，雖然過程突如其來，卻能讓你看見真相並重新站穩。",
      reversed: "顯示你可能已察覺問題卻還在硬撐，提早主動微調，就能大幅減輕後續衝擊。",
      advice: {
        love: "與其掩飾累積已久的誤會，不如趁機攤開真心溝通，真相反而能帶來釋放。",
        study: "若發現原本的讀書方向或理解有偏差，立即修正基礎觀念會比硬背更有效。",
        career: "面對計畫變動時保持冷靜，快速應變與備案思維能幫你把危機轉化為契機。",
        general: "當舊框架不再適用時，勇敢拆掉重建，反而能在更踏實的地基上重新出發。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M38 80V40H62V80" stroke="#e6c88e" stroke-width="1.8"/><path d="M35 40L41 32L50 37L59 32L65 40" stroke="#e6c88e" stroke-width="1.8" stroke-linejoin="round"/><path d="M62 18L48 36H57L44 54" stroke="#f3bdd4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="30" y1="80" x2="70" y2="80" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    {
      id: 17,
      numeral: "XVII",
      nameZh: "星星",
      nameEn: "The Star",
      keywordsUpright: "希望療癒、靈感閃耀、真誠信任",
      keywordsReversed: "信心動搖、感到疲憊、忘記初衷",
      upright: "如夜空中溫柔閃耀的星光，帶來療癒、希望與清晰願景，提醒你相信美好的未來。",
      reversed: "顯示你可能因短暫低潮而對自己失去信心，別忘了回頭看看自己已經走了多遠。",
      advice: {
        love: "以真誠、清澈的心意相處，這是一段適合療癒過往、建立深層信任的好時機。",
        study: "靈感與理解力正在回升，保持對目標的憧憬並穩定前行，努力不會白費。",
        career: "適合發展創意、理想與長期願景，真誠展現個人特色會吸引志同道合的助力。",
        general: "對未來保持溫柔的期待，每天給自己一句肯定，希望正安靜地為你引路。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M50 18L55 41L78 46L55 51L50 74L45 51L22 46L45 41Z" fill="#e6c88e" fill-opacity="0.2" stroke="#e6c88e" stroke-width="1.7"/><circle cx="30" cy="26" r="2.2" fill="#f3bdd4"/><circle cx="72" cy="28" r="2.2" fill="#f3bdd4"/><path d="M28 80C36 76 44 84 52 80C60 76 66 84 74 80" stroke="#f3bdd4" stroke-width="1.5" stroke-linecap="round"/></svg>`
    },
    {
      id: 18,
      numeral: "XVIII",
      nameZh: "月亮",
      nameEn: "The Moon",
      keywordsUpright: "潛意識、敏銳感受、迷霧探索",
      keywordsReversed: "迷霧漸散、真相浮現、走出不安",
      upright: "代表朦朧的直覺與豐富情感，局勢尚未完全明朗前，請避免因過度腦補而放大擔憂。",
      reversed: "象徵原本的困惑與不安正在逐漸消散，隱藏的細節會慢慢變得清楚。",
      advice: {
        love: "別讓未經證實的猜測影響心情，溫柔確認對方的想法比獨自胡思亂想更安心。",
        study: "對尚未明朗的範圍保持耐心，一步步釐清疑問就能驅散考前的焦慮感。",
        career: "資訊未明時先按兵不動並多方查證，同時善用你的直覺與創意觀察細節。",
        general: "接納偶爾出現的不確定感，不必急著在黑夜裡看清整條路，先走好眼前一步即可。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M58 24C45 27 38 39 41 52C44 64 55 71 67 68C58 76 44 76 35 67C25 57 26 40 36 30C42 24 50 22 58 24Z" fill="#f6e3ba" fill-opacity="0.88"/><path d="M24 78C34 74 42 82 52 78C62 74 68 82 78 78" stroke="#f3bdd4" stroke-width="1.6" stroke-linecap="round"/><circle cx="67" cy="36" r="2.5" fill="#f3bdd4"/></svg>`
    },
    {
      id: 19,
      numeral: "XIX",
      nameZh: "太陽",
      nameEn: "The Sun",
      keywordsUpright: "喜悅明朗、成功自信、正向活力",
      keywordsReversed: "短暫陰霾、過度樂觀、光芒受阻",
      upright: "象徵溫暖、坦率與明朗的成果，陰霾散去後，你的努力與真誠將獲得清晰可見的回報。",
      reversed: "依然保有正向潛力，只是成果可能稍微延後，提醒你保持謙遜並別忽略小細節。",
      advice: {
        love: "關係洋溢溫暖與坦誠，適合一起創造開心回憶，大方分享喜悅能讓感情升溫。",
        study: "心態開朗且學習效率提升，勇於發問與分享所學能讓你收穫滿滿成就感。",
        career: "你的表現容易獲得肯定，適合公開展示成果、積極合作並大方迎接新舞台。",
        general: "多走向陽光與令你開心的人事物，保持單純熱忱，好運會自然被你的笑容吸引。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="17" fill="#e6c88e" fill-opacity="0.22" stroke="#e6c88e" stroke-width="1.8"/><path d="M50 18V27M50 73V82M18 50H27M73 50H82M27 27L34 34M66 66L73 73M73 27L66 34M34 66L27 73" stroke="#f3bdd4" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    {
      id: 20,
      numeral: "XX",
      nameZh: "審判",
      nameEn: "Judgement",
      keywordsUpright: "覺醒呼喚、自我更新、重要決斷",
      keywordsReversed: "自我苛責、猶豫拖延、錯失回顧",
      upright: "代表一次清醒的自我回顧與內在喚醒，過去累積的經驗將幫助你做出邁向新階段的決定。",
      reversed: "提醒你別因過去的遺憾過度責怪自己，放下自責才能真正聽見內心的召喚。",
      advice: {
        love: "適合誠實回顧彼此的相處歷程，無論是深化承諾或重新定義關係，都能迎來釋然。",
        study: "整理過去的錯題與回饋是最棒的成長養分，你正準備迎來顯著的實力躍升。",
        career: "評估過往成績並回應真正吸引你的目標，現在很適合做出關鍵的職涯升級決定。",
        general: "原諒曾經不夠完美的自己，把過往經驗化作力量，勇敢回應內心新的方向。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><path d="M50 22V76" stroke="#e6c88e" stroke-width="1.8" stroke-linecap="round"/><path d="M50 38C38 28 24 30 22 44C30 46 40 48 50 54" stroke="#f3bdd4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 38C62 28 76 30 78 44C70 46 60 48 50 54" stroke="#f3bdd4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="20" r="3" fill="#e6c88e"/></svg>`
    },
    {
      id: 21,
      numeral: "XXI",
      nameZh: "世界",
      nameEn: "The World",
      keywordsUpright: "圓滿完成、整合升華、開闊視野",
      keywordsReversed: "差最後一步、收尾未竟、尚待整合",
      upright: "象徵一個重要週期的圓滿達成與豐碩收穫，你的努力終將匯聚成完整而踏實的成就。",
      reversed: "表示距離目標已非常接近，只需補齊最後一塊拼圖、妥善收尾就能迎來圓滿。",
      advice: {
        love: "彼此在理解與信任中達到更成熟的平衡，適合一起規劃更長遠的生活藍圖。",
        study: "階段性學習即將開花結果，做好最後複習與統整，迎接屬於你的亮眼表現。",
        career: "專案或階段目標有望順利收官，也能開始放眼更寬廣的跨領域或國際舞台。",
        general: "為自己一路以來的堅持喝采，妥善完成手邊之事，你已準備好邁向下一個更高階段。"
      },
      symbol: `<svg viewBox="0 0 100 100" fill="none"><ellipse cx="50" cy="50" rx="22" ry="30" stroke="#e6c88e" stroke-width="1.8"/><ellipse cx="50" cy="50" rx="14" ry="22" stroke="#f3bdd4" stroke-opacity="0.6" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M50 40L52.4 47.6L60 50L52.4 52.4L50 60L47.6 52.4L40 50L47.6 47.6Z" fill="#e6c88e"/><circle cx="24" cy="24" r="2.2" fill="#f3bdd4"/><circle cx="76" cy="24" r="2.2" fill="#f3bdd4"/><circle cx="24" cy="76" r="2.2" fill="#f3bdd4"/><circle cx="76" cy="76" r="2.2" fill="#f3bdd4"/></svg>`
    }
  ];

  // 應用程式狀態
  const state = {
    theme: "general",
    deck: [],
    drawn: [] // [{ card, isReversed, deckIndex }]
  };

  // DOM 參考
  const starfieldEl = document.getElementById("starfield");
  const themeButtons = Array.from(document.querySelectorAll(".theme-btn"));
  const questionInput = document.getElementById("questionInput");
  const questionHint = document.getElementById("questionHint");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const cardDeckEl = document.getElementById("cardDeck");
  const drawStatusEl = document.getElementById("drawStatus");
  const deckSection = document.getElementById("deckSection");
  const setupSection = document.getElementById("setupSection");
  const resultSection = document.getElementById("resultSection");
  const resultThemeEl = document.getElementById("resultTheme");
  const resultQuestionEl = document.getElementById("resultQuestion");
  const resultCardsSummaryEl = document.getElementById("resultCardsSummary");
  const resultDetailsEl = document.getElementById("resultDetails");
  const resultSynthesisEl = document.getElementById("resultSynthesis");
  const resetBtn = document.getElementById("resetBtn");

  // 初始化星空點綴
  function initStarfield() {
    const fragment = document.createDocumentFragment();
    const starCount = 54;

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");
      star.className = "star";
      if (i % 5 === 0) {
        star.classList.add("is-pink");
      } else if (i % 3 === 0) {
        star.classList.add("is-gold");
      }

      const size = (Math.random() * 2 + 1.2).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.setProperty("--duration", `${(Math.random() * 3.5 + 2.6).toFixed(2)}s`);
      star.style.setProperty("--delay", `${(Math.random() * 4).toFixed(2)}s`);
      fragment.appendChild(star);
    }

    starfieldEl.appendChild(fragment);
  }

  // Fisher-Yates 洗牌演算法，確保隨機且不重複
  function shuffleCards(cards) {
    const copy = cards.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  // 渲染 22 張背面朝上的塔羅牌
  function renderDeck() {
    cardDeckEl.innerHTML = "";
    const fragment = document.createDocumentFragment();

    state.deck.forEach((card, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "deck-card";
      btn.dataset.deckIndex = String(index);
      btn.setAttribute("aria-label", `選擇第 ${index + 1} 張塔羅牌`);
      btn.innerHTML = `<div class="tarot-back-design">${CARD_BACK_SVG}</div>`;
      btn.addEventListener("click", () => handleSelectCard(index, btn));
      fragment.appendChild(btn);
    });

    cardDeckEl.appendChild(fragment);
  }

  // 重置三個牌陣位置
  function resetSpreadSlots() {
    const icons = ["☾", "✦", "✧"];
    for (let i = 0; i < 3; i++) {
      const stage = document.getElementById(`slotStage${i}`);
      const caption = document.getElementById(`slotCaption${i}`);
      stage.innerHTML = `
        <div class="slot-placeholder">
          <span class="placeholder-icon" aria-hidden="true">${icons[i]}</span>
          <span>等待抽牌</span>
        </div>
      `;
      caption.innerHTML = "";
    }
  }

  // 更新抽牌進度提示
  function updateDrawStatus() {
    const count = state.drawn.length;
    if (count === 0) {
      drawStatusEl.innerHTML = "已選擇 <strong>0 / 3</strong> 張牌（依序放入：過去、現在、未來）";
    } else if (count === 1) {
      drawStatusEl.innerHTML = "已選擇 <strong>1 / 3</strong> 張牌（下一張將放入：<strong>現在</strong>）";
    } else if (count === 2) {
      drawStatusEl.innerHTML = "已選擇 <strong>2 / 3</strong> 張牌（下一張將放入：<strong>未來</strong>）";
    } else {
      drawStatusEl.innerHTML = "已完成選擇 <strong>3 / 3</strong> 張牌，請見下方星語占卜解讀！";
    }
  }

  // 開始新一輪洗牌（重置抽牌與結果）
  function startNewDeck(playAnimation) {
    state.drawn = [];
    state.deck = shuffleCards(MAJOR_ARCANA);

    resetSpreadSlots();
    renderDeck();
    updateDrawStatus();

    resultSection.classList.remove("is-visible");
    resultSection.classList.add("is-hidden");

    if (playAnimation) {
      cardDeckEl.classList.remove("is-shuffling");
      void cardDeckEl.offsetWidth; // 觸發重繪以重播動畫
      cardDeckEl.classList.add("is-shuffling");
      setTimeout(() => {
        cardDeckEl.classList.remove("is-shuffling");
      }, 480);
    }
  }

  // 抽牌並放入對應牌陣位置（過去 / 現在 / 未來）
  function handleSelectCard(deckIndex, buttonEl) {
    if (state.drawn.length >= 3) {
      return;
    }

    // 防止重複抽取同一張牌
    const alreadyPicked = state.drawn.some(
      (item) => item.deckIndex === deckIndex || item.card.id === state.deck[deckIndex].id
    );
    if (alreadyPicked) {
      return;
    }

    const card = state.deck[deckIndex];
    const isReversed = Math.random() < 0.5;
    const slotIndex = state.drawn.length;

    state.drawn.push({ card, isReversed, deckIndex });

    buttonEl.classList.add("is-picked");
    buttonEl.disabled = true;

    renderFlippedCardInSlot(slotIndex, card, isReversed);
    updateDrawStatus();

    if (state.drawn.length === 3) {
      // 鎖定其餘未選卡牌
      const remainingCards = cardDeckEl.querySelectorAll(".deck-card");
      remainingCards.forEach((btn) => {
        btn.disabled = true;
        btn.classList.add("is-locked");
      });

      // 待第三張翻牌動畫完成後顯示占卜結果
      setTimeout(() => {
        renderResult();
        resultSection.classList.remove("is-hidden");
        resultSection.classList.add("is-visible");
        resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 650);
    }
  }

  // 在指定牌陣欄位建立卡牌並播放翻牌動畫
  function renderFlippedCardInSlot(slotIndex, card, isReversed) {
    const stage = document.getElementById(`slotStage${slotIndex}`);
    const caption = document.getElementById(`slotCaption${slotIndex}`);

    const flipCard = document.createElement("div");
    flipCard.className = `flip-card${isReversed ? " is-reversed" : ""}`;
    flipCard.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-face flip-card-back">
          <div class="tarot-back-design">${CARD_BACK_SVG}</div>
        </div>
        <div class="flip-card-face flip-card-front" aria-label="${card.nameZh} ${isReversed ? "逆位" : "正位"}">
          <div class="card-front-content">
            <span class="card-numeral">${card.numeral}</span>
            <div class="card-emblem">${card.symbol}</div>
            <div class="card-name-group">
              <span class="card-name-zh">${card.nameZh}</span>
              <span class="card-name-en">${card.nameEn}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    stage.innerHTML = "";
    stage.appendChild(flipCard);

    // 觸發 CSS 3D 翻牌動畫
    requestAnimationFrame(() => {
      setTimeout(() => {
        flipCard.classList.add("is-flipped");
      }, 60);
    });

    const orientText = isReversed ? "逆位" : "正位";
    const orientClass = isReversed ? "is-reversed" : "is-upright";
    caption.innerHTML = `
      <span class="caption-title">${card.numeral}. ${card.nameZh}</span>
      <span class="orientation-badge ${orientClass}">${orientText}</span>
    `;
  }

  // 依牌陣位置、正逆位與主題組合個別解讀
  function buildPositionReading(position, item, themeKey) {
    const { card, isReversed } = item;
    const themeInfo = THEMES[themeKey];
    const orientationLabel = isReversed ? "逆位" : "正位";
    const baseMeaning = isReversed ? card.reversed : card.upright;
    const themeAdvice = card.advice[themeKey];

    let positionContext = "";
    if (position.key === "past") {
      positionContext = isReversed
        ? `在「過去」位置出現「${card.nameZh}（逆位）」，表示先前在${themeInfo.focus}上曾累積了一些尚未完全消化的阻礙或內耗。`
        : `在「過去」位置出現「${card.nameZh}（正位）」，說明你先前在${themeInfo.focus}上所累積的基礎與態度，正持續成為此刻的重要支撐。`;
    } else if (position.key === "present") {
      positionContext = isReversed
        ? `在「現在」位置抽到「${card.nameZh}（逆位）」，提醒你目前面對的課題需要先向內調整節奏，避免被急躁或慣性思維牽動。`
        : `在「現在」位置抽到「${card.nameZh}（正位）」，呈現你當下正處於清晰且具能量的階段，適合順著這股特質穩健展開行動。`;
    } else {
      positionContext = isReversed
        ? `在「未來」位置呈現「${card.nameZh}（逆位）」，代表接下來可能會遇到需要慢下來檢視的提醒；只要提早留意細節，就能化解潛在卡關。`
        : `在「未來」位置呈現「${card.nameZh}（正位）」，預示若延續目前的正向調整，接下來在${themeInfo.focus}上將有機會迎來明朗與進展。`;
    }

    return {
      orientationLabel,
      baseMeaning,
      positionContext,
      themeAdvice
    };
  }

  // 產生綜合指引與生活建議（本地規則組合）
  function buildSynthesis(drawn, themeKey) {
    const themeInfo = THEMES[themeKey];
    const [past, present, future] = drawn;
    const uprightCount = drawn.filter((item) => !item.isReversed).length;

    let energySummary = "";
    if (uprightCount === 3) {
      energySummary = "三張牌皆為正位，整體能量流動順暢而明朗，代表你對現況保有良好的掌握度，適合勇敢落實心中想法。";
    } else if (uprightCount === 2) {
      energySummary = "牌陣以正位為主、搭配一張逆位提醒，顯示大方向穩定向前，只要針對逆位指出的細節稍作微調，就能走得更加順心。";
    } else if (uprightCount === 1) {
      energySummary = "牌陣中出現兩張逆位與一張正位，提醒你此刻不必急著向外衝刺，先整理內在步調並善用正位牌的力量，反而能穩中求進。";
    } else {
      energySummary = "三張牌皆為逆位，代表目前正處於深度自我覺察與重整期；請放慢腳步、減輕過度壓力，把焦點拉回自身狀態的修復與調整。";
    }

    const flowNarrative = `從時間之流來看，這組牌由過去的「${past.card.nameZh}（${past.isReversed ? "逆位" : "正位"}）」過渡到現在的「${present.card.nameZh}（${present.isReversed ? "逆位" : "正位"}）」，再指向未來的「${future.card.nameZh}（${future.isReversed ? "逆位" : "正位"}）」。這意味著你正在從過往的經驗中提煉新領悟，並一步步形塑接下來在「${themeInfo.label}」上的新局勢。`;

    const tips = [
      `回顧根源（過去・${past.card.nameZh}）：${past.card.advice[themeKey]}`,
      `把握當下（現在・${present.card.nameZh}）：${present.card.advice[themeKey]}`,
      `迎向趨勢（未來・${future.card.nameZh}）：${future.card.advice[themeKey]}`,
      `生活小提醒：${themeInfo.closingTip}`
    ];

    return {
      energySummary,
      flowNarrative,
      tips
    };
  }

  // 渲染完整占卜結果
  function renderResult() {
    if (state.drawn.length !== 3) {
      return;
    }

    const themeKey = state.theme;
    const themeInfo = THEMES[themeKey];
    const rawQuestion = questionInput.value.trim();

    resultThemeEl.textContent = themeInfo.label;
    resultQuestionEl.textContent =
      rawQuestion || `未輸入特定問題（以「${themeInfo.label}」主題探索近期指引）`;

    // 三張牌摘要標籤
    resultCardsSummaryEl.innerHTML = "";
    state.drawn.forEach((item, idx) => {
      const pos = POSITIONS[idx];
      const chip = document.createElement("span");
      chip.className = "summary-chip";
      const orientText = item.isReversed ? "逆位" : "正位";
      const orientCls = item.isReversed ? "chip-orient-rev" : "chip-orient-up";
      chip.innerHTML = `
        <span class="chip-pos">${pos.zh}</span>
        <span>${item.card.nameZh}</span>
        <span class="${orientCls}">（${orientText}）</span>
      `;
      resultCardsSummaryEl.appendChild(chip);
    });

    // 過去、現在、未來個別解讀卡片
    resultDetailsEl.innerHTML = "";
    state.drawn.forEach((item, idx) => {
      const pos = POSITIONS[idx];
      const reading = buildPositionReading(pos, item, themeKey);
      const orientCls = item.isReversed ? "is-reversed" : "is-upright";
      const keywords = item.isReversed ? item.card.keywordsReversed : item.card.keywordsUpright;

      const cardEl = document.createElement("article");
      cardEl.className = "reading-card";
      cardEl.innerHTML = `
        <div class="reading-card-top">
          <span class="reading-position-tag">${pos.zh} · ${pos.en}</span>
          <span class="orientation-badge ${orientCls}">${reading.orientationLabel}</span>
        </div>
        <h3 class="reading-card-title">${item.card.numeral}. ${item.card.nameZh}</h3>
        <span class="reading-card-en">${item.card.nameEn}</span>
        <div class="reading-section-label">✦ 關鍵詞</div>
        <p class="reading-text">${keywords}</p>
        <div class="reading-section-label">✦ 牌面含義</div>
        <p class="reading-text">${reading.baseMeaning}</p>
        <div class="reading-section-label">✦ ${pos.zh}位置與${themeInfo.label}解讀</div>
        <p class="reading-text">${reading.positionContext}</p>
        <div class="reading-section-label">✦ ${themeInfo.label}主題建議</div>
        <p class="reading-text">${reading.themeAdvice}</p>
      `;
      resultDetailsEl.appendChild(cardEl);
    });

    // 綜合指引與生活建議
    const synthesis = buildSynthesis(state.drawn, themeKey);
    resultSynthesisEl.innerHTML = `
      <h3 class="synthesis-title">✦ 綜合指引與生活建議</h3>
      <p class="synthesis-body">${synthesis.flowNarrative}</p>
      <p class="synthesis-body">${synthesis.energySummary}</p>
      <ul class="synthesis-tips">
        ${synthesis.tips.map((tip) => `<li>${tip}</li>`).join("")}
      </ul>
    `;
  }

  // 綁定事件
  function bindEvents() {
    // 占卜主題切換
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTheme = btn.dataset.theme;
        if (!THEMES[nextTheme]) {
          return;
        }
        state.theme = nextTheme;
        themeButtons.forEach((b) => {
          const active = b.dataset.theme === nextTheme;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        // 若已完成抽牌，即時更新該主題對應的本地解讀
        if (state.drawn.length === 3) {
          renderResult();
        }
      });
    });

    // 若使用者修改問題且結果已開啟，即時同步問題顯示
    questionInput.addEventListener("input", () => {
      if (state.drawn.length === 3) {
        const rawQuestion = questionInput.value.trim();
        const themeLabel = THEMES[state.theme].label;
        resultQuestionEl.textContent =
          rawQuestion || `未輸入特定問題（以「${themeLabel}」主題探索近期指引）`;
      }
    });

    // 靜心洗牌按鈕
    shuffleBtn.addEventListener("click", () => {
      const hasQuestion = questionInput.value.trim().length > 0;
      questionHint.textContent = hasQuestion
        ? "已為你的問題重新洗牌，請在下方憑直覺點選三張塔羅牌。"
        : "已完成重新洗牌！若想針對特定事項占卜，也可以隨時補上問題。";

      startNewDeck(true);
      deckSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // 重新占卜按鈕
    resetBtn.addEventListener("click", () => {
      questionInput.value = "";
      questionHint.textContent =
        "輸入完成後，可點擊下方洗牌按鈕，或直接在牌陣中憑直覺點選三張塔羅牌。";
      startNewDeck(true);
      setupSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // 初始化
  initStarfield();
  bindEvents();
  startNewDeck(false);
})();
