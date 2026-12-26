import path from "node:path";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { STORY } from "../src/story.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const productionPath = path.join(root, "assets/fish-audio-production.json");
const sourceChapters = new Map([
  ["quiz-afternoon", {
    source: "Gemini",
    h: [
      "ふぅ……やっと終わった。頭も休みたがってるし、五分だけ休もうかな。",
      "全部覚えるのは無理だよ。よくつまずくところだけ見ておけば十分。",
      "それより、テスト前から眉間にしわ寄せてたよね。今はちゃんと息できてる？",
      "今日は予定表がないの、いいね。風が吹くと、単語まで軽くなるみたい。",
      "さっきの問題、最後まで確認できなくても大丈夫。もう提出したんだし。",
      "ねえ、ちょっと歩くのゆっくりにして。この坂道くらい、のんびり行こうよ。",
      "次も、よく間違えるところだけ見るよ。力を入れる場所を選ぶのも大事だし。",
      "うん……今日はもう帰ろう。自分で自分にテストしなくていいよ。"
    ],
    choices: [
      "えっ、先に聞いてくれるんだ。じゃあ三問だけね。それ以上はあくびが出ちゃうよ。",
      "五分休憩？わかってるねぇ。チャイムの余韻が消えるまで、静かにしてよっか。"
    ]
  }],
  ["after-class-duty", {
    source: "Gemini",
    h: [
      "ふぅ……日直表が作戦計画みたい。見ただけで横になりたくなっちゃう。",
      "じゃあ黒板消しにするよ。粉が落ちきる前に拭けば、あとで掃き直さなくていいしね。",
      "サボりじゃないよ。必要なところに力を残してるだけ。肩、ずいぶん固くなってるよ。",
      "今日は仕事を割り振られなかったから、歩くのもちょっと軽いね。",
      "さっき肩の力を抜いた顔、いいと思うよ。眉間にしわ寄せてるよりずっとね。",
      "放課後はまだたくさんあるし、ゆっくり歩幅を合わせていこ。",
      "行こっか。坂の下から、ちょうどいい風が来てるよ。"
    ],
    choices: [
      "五分か……わかってるねぇ。窓辺でひと息ついて、粉が落ち着いてからにしよ。",
      "えっ、選ぶのこっちに任せてくれるの？じゃあ私は机の角を揃えようかな。"
    ]
  }],
  ["club-open-day", {
    source: "Gemini",
    h: [
      "体験日は終わり……一周したけど、一番落ち着いたのは教室に戻る前の静かな時間かな。",
      "うん、保留にしとこ。今入部届を出したら、夏の予定がいっぱいになりそう。",
      "キミは？紙をあんなにきれいに並べてるし、楽しみにしてることもあるんでしょ。",
      "さっきはドアを押さえただけだけど、意外と楽だったね。たまには動くのも悪くないかも。",
      "私のために席を空けなくていいよ。決めたら自分からちゃんと伝えるから。",
      "今日の夕日、ちょっとまぶしいね。決めつけないでって言われてるみたい。",
      "まあ、本当に入りたいところが見つかったら、一番にキミに話すね。"
    ],
    choices: [
      "朝凪公園か……いいね。五分だけ風に当たってから、部活の話をするか決めよ。",
      "えっ、キミも空けておいたんだ。じゃあ安心してゆっくり考えようっと。"
    ]
  }],
  ["tanabata", {
    source: "Gemini",
    h: [
      "うわ、それもう年間報告書じゃん？一行読んだだけであくびが出ちゃうよ。",
      "一言でいいよ。お昼寝できて、目覚ましに追いかけられなければ、それで十分だもん。",
      "願い事を詰め込まなくていいよ。余白があれば、思いがけない嬉しいことも入るでしょ。",
      "紙を折ってしまったら、夏までちょっと急がなくなった気がするね。",
      "今日取っておいた時間、何に使いたい？",
      "坂の光がゆっくり暗くなってきたね。願い事は急がないで、この道を歩ききろう。",
      "話したくなった時に話せばいいよ。私はその余白を埋めたりしないから。"
    ],
    choices: [
      "えっ、本当に一つだけ？じゃあ私が証人ね。夏が終わったら答え合わせしよ。",
      "うん、それいいね。計画はしまって、今はこの五分の静けさを楽しも。"
    ]
  }],
  ["newly-dating", {
    source: "Gemini",
    h: [
      "ん……画面を見ながらぼーっとするの、日なたを半周歩くより疲れるね。",
      "えっ、急にそんなまじめなこと聞くの？枕で顔を隠したくなっちゃうよ。",
      "まあ、呼び方は何でもいいよ。急に窓口みたいにならなければね。",
      "ほら、このくらいの方が自然でしょ？呼び出されるみたいな感じもしないし。",
      "キミがいつペンを止めるか、私けっこう見てるよ。思ったより起きてるでしょ。",
      "夕風が吹いてきたね。答えがまだなくても、一緒にこの道を歩ければ十分だよ。",
      "いつか呼び方を変えたくなったら、私から言うね。"
    ],
    choices: [
      "うん、それが一番気楽。無理にハートをつけなくてもいいし、ゆっくりで大丈夫。",
      "五分？いいところに気づくねぇ。少し風に当たって、頭が起きてからにしよ。"
    ]
  }],
  ["cultural-helper", {
    source: "Gemini",
    h: [
      "ふぅ……段ボールが山みたい。見ただけで腰が重くなっちゃう。",
      "じゃあ備品チェックにしよ。テープやハサミが足りないと、明日みんな困るからね。",
      "心配しないで。私はちょっと怠け者だけど、見るところはちゃんと見てるよ。",
      "さっきの分担、ちょうどよかったでしょ？誰も息苦しくならなかったし。",
      "今日みたいに先に聞いてくれる方が、いきなり仕事を振られるよりずっと嬉しいよ。",
      "今は当日の段取りのことは置いといて、風に当たりながら帰ろう。",
      "また予定を詰め込みたくなったら、その前に私に聞いてね。"
    ],
    choices: [
      "五分ね……ちょうどいい。リストを置いて、お水を飲んでから続けよ。",
      "うん、明日に少し残しておくのもいいよ。一気にやると、かえって抜けちゃうし。"
    ]
  }],
  ["quiet-after-school", {
    source: "Gemini",
    h: [
      "今日はなんだか頭がいっぱい……少し、話すことを考えなくてもいい？",
      "ここに座ってたいな。機嫌が悪いわけじゃなくて、音を少し減らしたいだけ。",
      "急いで理由を探さなくていいよ。疲れた時は、疲れたってだけだもん。",
      "これでいいの。誰かが隣にいても、話題を探し続けなくていいから。",
      "話したくなったら私から言うね。キミも当てようとしなくていいよ。",
      "頭の中がほとんど空っぽになった。あとでまた、ゆっくり詰めればいいか。",
      "行こっか。今日の沈黙も、二人で過ごした時間だよ。"
    ],
    choices: [
      "うん、五分だけね。キミがここにいてくれたら、無理に話さなくていいから。",
      "座り足りるまでここにいよう。私の静かな時間に付き合ってくれる？"
    ]
  }],
  ["winter-study", {
    source: "Gemini",
    h: [
      "ねえねえ、その表、息するのまで記録しそうだよ？いったん止まろ。",
      "よく間違える三種類だけに絞ろう。他は置いといて、詰め込むと全部忘れちゃうよ。",
      "それに目が閉じそうだよ。これ以上頑張ったら、私より先に着地しちゃうって。",
      "こうやって交代で息抜きした方が、問題をにらむより気が楽でしょ？",
      "残りは明日に任せよ。今日はこの範囲を押さえられたら十分だよ。",
      "冷たい空気って意外と目が覚めるね。ゆっくり帰ろうか。",
      "帰ったら温かいもの飲も。問題は明日も逃げないから。"
    ],
    choices: [
      "五分で決まり。時間になったら、次は私が解きやすい問題を一つ選ぶね。",
      "うん、行こう。暖かいうちに少し動いて、戻ってから本を開くか決めよ。"
    ]
  }],
  ["valentines-chocolate", {
    source: "local fallback after Gemini returned no response",
    h: [
      "これ、キミに。量は少しだけだから、感想レポートはすぐじゃなくていいよ。",
      "えっ、そこから聞くんだ……味のことを先に聞くと思った。",
      "甘くなりすぎないように、何度か試したんだ。こういうの話すの、ちょっと照れるね。",
      "今すぐ開けなくてもいいよ。食べたくなった時にどうぞ。",
      "試してる間、甘すぎたやつもあってね。最後には水を探してたよ。",
      "長い感想をすぐ聞かなくて済んで、逆にほっとしたかも。",
      "じゃあ行こ。チョコは帰ってからでもいいし、道の風は待ってくれないよ。"
    ],
    choices: [
      "甘すぎて二口で飽きないようにしたかったの。キミは飲み物も、あっさりしたのを選ぶでしょ？",
      "最後の試作品が一番よかったよ。形は少しくらい不揃いでも、食べたらちょうどいいから。"
    ]
  }],
  ["memory-book-blank", {
    source: "local fallback after Gemini returned no response",
    h: [
      "全部のページを埋めるつもり？期末の復習より疲れそうだね。",
      "何行かは、私が覚えていればいいよ。紙に写さなくてもね。",
      "一緒に歩いた道も、私が目を覚ますのをキミが待ってくれたことも、ちゃんと覚えてるよ。",
      "書かなくても、心に残る思い出ってあるんだね。",
      "さっきの言葉を覚えていてもいいし、今日の風が気持ちよかったことだけでもいいよ。",
      "今は埋めなくていいよ。帰り道にも新しい余白があるから。",
      "行こ。記録しなくても、この道のことはきっと覚えてるよ。"
    ],
    choices: [
      "それでいいね。本当に書きたくなった時のために、ここを空けておこう。",
      "うん、余白もひとつの印だよ。今日一緒に座ったことを思い出せるから。"
    ]
  }]
]);

const production = JSON.parse(await readFile(productionPath, "utf8"));
const existing = new Set(production.entries.map((entry) => entry.key));
const preset = production.entries.find((entry) => entry.voice_preset)?.voice_preset || "Fish Audio 當前所選音色";
const model = production.model || production.entries.find((entry) => entry.model)?.model || "Fish Audio Drama 3";
let added = 0;

for (const chapterData of STORY) {
  const script = sourceChapters.get(chapterData.id);
  if (!script) continue;
  let lineNumber = 0;
  let choiceNumber = 0;
  for (const [nodeIndex, node] of chapterData.nodes.entries()) {
    if (node.type === "line" && node.speaker === "星野") {
      lineNumber += 1;
      const stableId = `H${String(lineNumber).padStart(2, "0")}`;
      addEntry(chapterData, script, nodeIndex, stableId, node.text, script.h[lineNumber - 1], `${chapterData.id}:${nodeIndex}`);
    } else if (node.type === "choice") {
      choiceNumber += 1;
      for (const [optionIndex, option] of node.options.entries()) {
        const stableId = `C${String(choiceNumber).padStart(2, "0")}${String.fromCharCode(65 + optionIndex)}`;
        addEntry(chapterData, script, nodeIndex, stableId, option.text, script.choices[optionIndex], `${chapterData.id}:${nodeIndex}:${optionIndex}`);
      }
    }
  }
}

if (added) await writeFile(productionPath, JSON.stringify(production, null, 2) + "\n", "utf8");
process.stdout.write(`Prepared ${added} planned Japanese voice lines. No audio files or runtime manifest entries were created.\n`);

function addEntry(chapterData, script, nodeIndex, stableId, sourceText, spokenText, key) {
  if (!spokenText) throw new Error(`${chapterData.id}:${stableId} is missing a Japanese line.`);
  if (existing.has(key)) return;
  existing.add(key);
  const slug = key.replaceAll(":", "-");
  production.entries.push({
    key,
    stable_id: stableId,
    chapter_id: chapterData.id,
    chapter_title: chapterData.title,
    date: chapterData.date,
    source_text: sourceText,
    text: spokenText,
    provider: "Fish Audio",
    model,
    voice_preset: preset,
    spoken_language: "ja-JP",
    source: script.source,
    target_file: `./assets/audio/vo/${slug}.mp3`,
    status: "planned",
    license_status: "unverified",
    notes: "待生成：使用 Fish Audio 畫面目前選取的日文音色；逐句生成並聽檢。記錄實際模型、音色及帳戶方案；授權未核實前不發布。"
  });
  added += 1;
}
