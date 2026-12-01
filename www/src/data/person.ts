// 代表（池森裕毅）の経歴と著書。**事実は旧サイトにあるものだけ。勝手に書き足さない。**
// ここ一か所を、公式の表紙（index.astro）・llms.txt・教科書（/startup）・ブログ（blog/src/data/site.ts）が読む。
export const person = {
  id: 'https://tsam.co.jp/#ikemori',
  name: '池森裕毅',
  latin: 'Yuki Ikemori',
  role: '株式会社tsam 代表取締役',
  url: 'https://tsam.co.jp/#background',
  bio: [
    '1980年生まれ、千葉県松戸市出身。東京理科大学中退後、起業家として活動開始。',
    '現在は、信州大学特任教授として教育現場に携わる傍ら、後進の起業家育成に従事。',
  ],
  // 構造化データの sameAs（「同じ人物だ」と機械に分からせる線）。本人を名指しで載せている公開ページだけ。
  // off-notes の tools_person.py と同じ顔ぶれ（オーナーが使ってよいとしたウィキペディアと、そこから辿れる各機関の頁）。
  // 2026-12-02 に全部 200 で開き、信州大学・iU・中小機構・国立国会図書館（著者名典拠）の頁に本人の名前があることを確かめた。
  sameAs: [
    'https://x.com/yuki_ikemori',
    'https://www.facebook.com/yuki.ikemori',
    'https://www.instagram.com/yuki.ikemori/',
    'https://ja.wikipedia.org/wiki/%E6%B1%A0%E6%A3%AE%E8%A3%95%E6%AF%85',
    'https://www.wikidata.org/wiki/Q121354745',
    'https://soar-rd.shinshu-u.ac.jp/search/detail.html?systemId=yCTpuFyC&lang=ja&st=researcher',
    'https://www.i-u.ac.jp/academics/faculty/yukiikemori/',
    'https://www.smrj.go.jp/venture/bace/reboot/',
    'https://id.ndl.go.jp/auth/ndlna/032974690',
    'https://off-notes.com/about/',
  ],
};

// 教科書の頁の author に書く形。Google の検証は @id をたどらないので、name・url・肩書き・sameAs をその場に持たせる。
export const personLd = {
  '@type': 'Person',
  '@id': person.id,
  name: person.name,
  alternateName: person.latin,
  url: person.url,
  jobTitle: ['株式会社tsam 代表取締役', '信州大学 特任教授'],
  affiliation: { '@type': 'CollegeOrUniversity', name: '信州大学' },
  sameAs: person.sameAs,
};

export const org = {
  id: 'https://tsam.co.jp/#org',
  name: '株式会社tsam',
  url: 'https://tsam.co.jp/',
  logo: 'https://tsam.co.jp/apple-touch-icon.png',
};

export const years = [
  ['2005', 'オンラインゲームデータオークションサイト運営の株式会社ポケットを設立。2014年に売却。'],
  ['2011', 'ソーシャル婚活サイト運営の株式会社フリッグを設立。2013年に売却。'],
  ['2019', 'スタートアップ支援を目的とした株式会社tsamを設立。行政・地方自治体・大学機関と連携し、スタートアップカリキュラムを提供。'],
  ['2020', '情報経営イノベーション専門職大学客員教授に就任。'],
  ['2022', 'ベンチャーキャピタルStoked Capitalを設立。'],
  ['2023', '独立行政法人中小企業基盤整備機構アドバイザーに就任。'],
  ['2026', '信州大学特任教授に就任。'],
];

// 著書。出版日と出版社は旧サイトの News（2023-07-05、2024-06-22）とブログの案内文から。
// isbn は Amazon の商品番号（書籍は ISBN-10 と同じ）。
export const books = [
  {
    title: 'デジタル人材のシン・キャリアガイド',
    sub: 'スタートアップの始め方',
    full: 'デジタル人材のシン・キャリアガイド―スタートアップの始め方',
    role: '著',
    date: '2023-07-05',
    publisher: 'ぱる出版',
    isbn: '482721378X',
    body: 'ITビジネスパーソンになるために知っておくこと、成功するためのキャリアガイド。経産省、自治体と連携し、デジタル人材の発掘、起業と成功率向上をサポートする著者がまとめた業界の最新必要情報が詰まった1冊。',
    href: 'https://www.amazon.co.jp/dp/482721378X',
  },
  {
    title: '図解・ビジネスモデルで学ぶスタートアップ',
    sub: '監修',
    full: '図解・ビジネスモデルで学ぶスタートアップ',
    role: '監修',
    date: '2024-06-22',
    publisher: '日本能率協会マネジメントセンター',
    isbn: '4800592364',
    body: 'スタートアップに興味のある若者へ、多様なビジネスモデルを、イラスト、図解、会話形式で解説。スタートアップの基本を学ぶ、理解を深める一冊。',
    href: 'https://www.amazon.co.jp/dp/4800592364',
  },
];
