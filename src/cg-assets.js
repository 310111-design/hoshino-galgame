// Each memory contains real illustrations, not crops presented as variations.
// fromText/throughText constrain the illustration to its matching story moment;
// galleryOnly keeps an illustration out of the story when its details differ.
export const CG_ASSETS = {
  road: [{
    id: "familiar-slope",
    label: "走慣的路",
    src: "./assets/cg/road-familiar-slope.jpg",
    alt: "夕陽下的夕映坂上，星野和主角並肩朝下坡方向走回家",
    fromText: "放學後的夕映坂，我和星野總是走得比其他人慢一點。",
    throughText: "嗯。明天也一起走。"
  }],
  classroom: [{
    id: "first-five-minutes",
    label: "教室裡的五分鐘",
    src: "./assets/cg/classroom-first-meeting.webp",
    alt: "春日放學後，星野靠在教室課桌上休息，主角只以制服袖子和手入鏡",
    fromText: "其他人都回去了。她是睡著了，還是單純不想動？",
    throughText: "那只是句很隨意的話。我卻意外地不知道該怎麼接。"
  }],
  line: [{
    id: "first-sticker",
    label: "第一個貼圖",
    src: "./assets/cg/line-first-sticker.webp",
    alt: "晴朗黃昏的校門外，星野穿著制服回頭等主角一起走回家",
    fromText: "你看，我有準時起來。",
    throughText: "你回她哪一句？"
  }],
  habit: [{
    id: "shoulder-petal",
    label: "一起走成習慣・肩上花瓣",
    src: "./assets/cg/habit-shoulder-petal.webp",
    alt: "春日黃昏，星野坐在朝凪公園長椅上，主角伸手替她拂去肩頭的櫻花瓣",
    fromText: "她把書包放在長椅上，我替她把落在肩上的花瓣拿掉。",
    throughText: "五月的風很輕。我們在長椅上多待了一會兒，誰也沒有急著結束這個下午。"
  }],
  rain: [{
    id: "umbrella",
    label: "雨天共傘",
    src: "./assets/cg/rain-umbrella.webp",
    alt: "雨中的夕映坂，星野與主角共撐一把透明傘",
    fromText: "雨聲落在傘面上，隔出一小塊只聽得見彼此腳步的安靜。",
    throughText: "被你發現了。那下次也一起慢慢走吧。"
  }],
  sea: [{
    id: "shore",
    label: "海灣沙灘",
    src: "./assets/cg/sea-shore.webp",
    alt: "星野穿著白洋裝，在海灣沙灘提著涼鞋沿潮線行走",
    fromText: "海浪一層一層退回去。星野把鞋提在手上，沿著潮線慢慢走。",
    throughText: "你暑假有什麼計畫？"
  }],
  confession: [{
    id: "sunset-confession",
    label: "夕映坂的告白",
    src: "./assets/cg/confession-sunset.webp",
    alt: "日落的夕映坂上，穿深藍色浴衣的星野害羞地望向主角",
    fromText: "話說出口以後，周圍的聲音好像都遠了一點。",
    throughText: "嗯。那就說好了。"
  }],
  date: [{
    id: "first-date-cafe",
    label: "第一次正式約會",
    src: "./assets/cg/first-date-cafe.jpg",
    alt: "暮雨咖啡裡，星野穿著米色針織衫坐在桌旁，害羞地望向主角",
    fromText: "平常只要跟著你走就好。今天我有一點在意，你會不會覺得我很可愛。",
    throughText: "你想把哪份點心分給她？"
  }],
  festival: [{
    id: "reliable-festival",
    label: "星野今天很可靠",
    src: "./assets/cg/festival-reliable.webp",
    alt: "文化祭上午的二年 B 班教室，星野整理工作表並接過主角遞來的膠帶",
    fromText: "文化祭那天，二年 B 班的準備工作比預期多出不少。星野一早到校，默默把大家忘記收好的桌牌排整齊。",
    throughText: "只是剛好有看到。"
  }],
  birthday: [{
    id: "sunny-memory-book",
    label: "生日回憶冊・晴天",
    src: "./assets/cg/birthday-sunny-memory-book.webp",
    alt: "晴天的公園裡，星野打開貼著花瓣的生日回憶冊",
    fromText: "她打開禮物，是一本空白的回憶冊。第一頁貼著春天的花瓣，旁邊寫著初識那天的日期。",
    throughText: "謝謝你。這個禮物我會慢慢填滿。"
  }, {
    id: "memory-book",
    label: "生日回憶冊・雪夜",
    src: "./assets/cg/birthday-memory-book.webp",
    alt: "冬日公園裡，星野打開貼著花瓣的生日回憶冊",
    galleryOnly: true
  }]
};
