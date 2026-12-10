// 地點資料：地點列、地名標籤、情境卡、地圖上的地名、傳送都讀這一份，程式一律用 key 指地點
// chip：地點列上的短名（沒有就不出現在地點列）　label：3D 地名標籤的位置　pin：大地圖上地名的位置
// target、dist、phi、theta：飛過去時鏡頭看的位置、距離、俯角、方位　r：鏡頭注視點離 target 多近算「在這一區」
// minor：小地點（鏡頭要夠近才偵測、標籤比較小）
// actions：情境卡上的按鈕 { label, cmd（world/control/commands.js 的指令）, args, gold（主要按鈕） }

export const PLACES = [
  { key: 'town', chip: '全鎮', name: '全鎮鳥瞰', target: [6, 0, 2], dist: 165, phi: 0.82, theta: 0, r: 0, title: '歡迎來到雪光聖誕小鎮', desc: '拖曳旋轉，滾輪或雙指縮放，點地名飛過去看看。金色標記是你：按「回到我」或直接走路，鏡頭就回到你身邊；點遠處的地面，聖誕老人送你過去。', actions: [{ label: '聖誕老人送禮', cmd: 'startMission', gold: true }, { label: '回我的家', cmd: 'enterHome' }] },
  { key: 'downtown', chip: '市中心', name: '市中心', target: [0, 6, -2], dist: 52, phi: 1.05, theta: 0, r: 22, label: [0, 25, 0], pin: [0, 3], desc: '巨大聖誕樹廣場和商店街。路上的行人可以打招呼。', actions: [{ label: '換聖誕樹燈色', cmd: 'cycleTreeLights', gold: true }, { label: '看 100 種麵包', cmd: 'openBakery' }, { label: '寫信給聖誕老人', cmd: 'openLetter' }] },
  { key: 'gingerbread', chip: '薑餅屋', name: '超巨大薑餅屋', target: [40, 7, -42], dist: 46, phi: 1.15, theta: -0.15, r: 14, label: [40.5, 20, -45], pin: [40, -45], desc: '糖霜屋頂、拐杖糖門柱，門口還有一群薑餅人。', actions: [{ label: '讓薑餅人跳舞', cmd: 'danceGingerMen', gold: true }] },
  { key: 'bakery', name: '百種麵包店', minor: true, target: [-13.4, 3.4, -10.4], dist: 16, phi: 0.77, theta: 0.85, r: 7, label: [-16.2, 10.6, -14.2], desc: '門口階梯上擺了整整一百種麵包，點任何一個看名字。', actions: [{ label: '打開麵包目錄', cmd: 'openBakery', gold: true }] },
  { key: 'post', name: '聖誕老人郵局', minor: true, target: [11.9, 3.2, -12.5], dist: 17.5, phi: 0.8, theta: -0.85, r: 7, label: [16.2, 10.8, -14.2], desc: '小精靈們忙著分信、蓋章、打包。紅色郵筒可以寄信。', actions: [{ label: '寫信給聖誕老人', cmd: 'openLetter', gold: true }, { label: '讀回信', cmd: 'openLetterHistory' }] },
  { key: 'residential', chip: '住宅區', name: '住宅區', target: [-55, 3, -6], dist: 42, phi: 0.98, theta: 1.45, r: 20, label: [-50, 17, 1], pin: [-56, -5], desc: '曼哈頓風格的褐石公寓、門階、防火梯和屋頂水塔。', actions: [{ label: '進我家', cmd: 'enterHome', gold: true }] },
  { key: 'home', name: '我的家', minor: true, target: [-58, 3.5, -10], dist: 25, phi: 0.74, theta: 0.62, r: 6, label: [-58.2, 14.6, -13.2], desc: '屋裡有聖誕樹、壁爐、聖誕大餐，還有一貓一狗。', actions: [{ label: '進我家', cmd: 'enterHome', gold: true }] },
  { key: 'lake', chip: '湖邊小屋', name: '湖邊小屋', target: [-37, 2, 49], dist: 42, phi: 1.0, theta: 0.5, r: 19, label: [-48.5, 11, 44.5], pin: [-40, 50], desc: '結冰的湖面有人溜冰，岸邊營火正旺。', actions: [{ label: '駕哈士奇雪橇', cmd: 'startDrive', args: ['sled'], gold: true }] },
  { key: 'farm', chip: '樹農場', name: '聖誕樹農場', target: [42, 2, 46], dist: 36, phi: 0.9, theta: -0.35, r: 15, label: [42, 9.5, 46], pin: [42, 46], desc: '六個品種任你挑。點一棵樹看介紹，選好就送回家。', actions: [{ label: '挑一棵聖誕樹', cmd: 'suggestTree', gold: true }] },
  { key: 'ski', chip: '滑雪場', name: '聖誕滑雪場', target: [-4, 8, -55], dist: 66, phi: 1.15, theta: 0.25, r: 24, label: [-12, 31.5, -66], pin: [-8, -63], desc: '雪道、纜椅和暖呼呼的滑雪旅館。', actions: [{ label: '跟著滑雪者下山', cmd: 'startRide', args: ['ski'], gold: true }] },
  { key: 'park', chip: '遊樂園', name: '聖誕遊樂園', target: [59, 7, 3], dist: 48, phi: 1.12, theta: -0.4, r: 18, label: [62, 26, -5], pin: [59, 3], desc: '摩天輪、旋轉木馬、雲霄飛車和賣氣球的小販。', actions: [{ label: '搭摩天輪', cmd: 'startRide', args: ['ferris'], gold: true }, { label: '搭雲霄飛車', cmd: 'startRide', args: ['coaster'] }] },
  { key: 'island', chip: '小島', name: '企鵝燈塔島', target: [118, 4, 56], dist: 42, phi: 1.05, theta: -0.3, r: 16, label: [121.5, 18.5, 50], pin: [115, 56], desc: '燈塔、冰屋和一群企鵝。只有飛天雪橇到得了。', actions: [{ label: '讓企鵝滑一下', cmd: 'slidePenguins', gold: true }, { label: '飛雪橇過去', cmd: 'flyToIsland' }] },
]

export const placeByKey = key => PLACES.find(p => p.key === key)

/* 大地圖涵蓋的世界範圍（x0、z0 是左上角，w、h 是寬高，單位公尺） */
export const MAP = { x0: -100, w: 236, z0: -102, h: 194 };
