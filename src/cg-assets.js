// Each memory contains real illustrations, not crops presented as variations.
// fromText/throughText constrain the illustration to its matching story moment;
// galleryOnly keeps an illustration out of the story when its details differ.
export const CG_ASSETS = {
  sea: [{
    id: "shore",
    label: "海灣沙灘",
    src: "./assets/cg/sea-shore.webp",
    alt: "星野穿著白洋裝，在海灣沙灘提著涼鞋沿潮線行走",
    fromText: "海浪一層一層退回去。星野把鞋提在手上，沿著潮線慢慢走。",
    throughText: "那我先把這句話記下來。"
  }],
  birthday: [{
    id: "memory-book",
    label: "生日回憶冊",
    src: "./assets/cg/birthday-memory-book.webp",
    alt: "冬日公園裡，星野打開貼著花瓣的生日回憶冊",
    galleryOnly: true
  }]
};
