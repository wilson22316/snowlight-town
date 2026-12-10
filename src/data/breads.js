// 百種麵包的品種資料（名字、分類、外形、顏色）

/* ---- 百種麵包店 ---- */
export const BREAD_DATA = [
  ['台式', '菠蘿麵包:melon,奶酥麵包:bun,紅豆麵包:bun,蔥花麵包:loaf,肉鬆麵包:swirl,芋泥麵包:braid,克林姆麵包:bun,熱狗麵包:hotdog,玉米火腿麵包:flat,椰子奶油麵包:bun,墨西哥麵包:dome,花生夾心麵包:loaf,草莓夾心麵包:loaf,蒜香麵包:stick,起酥肉鬆麵包:cube,沙拉麵包:hotdog,營養三明治:hotdog,台式甜甜圈:donut,羅宋麵包:loaf,奶油餐包:bun'],
  ['日式', '哈密瓜麵包:melon,咖哩麵包:loaf,鹽可頌:croissant,明太子法國麵包:baguette,炒麵麵包:hotdog,巧克力螺旋麵包:cone,日式紅豆奶油麵包:bun,抹茶紅豆麵包:bun,黑糖麻糬麵包:ball,黃豆粉炸麵包:hotdog,米麵包:loaf,奶油卷:swirl,玉米美乃滋麵包:flat,可樂餅麵包:hotdog,豬排三明治:sandwich,水果三明治:sandwich'],
  ['歐式', '法國長棍:baguette,巴塔麵包:baguette,麥穗麵包:braid,原味可頌:croissant,巧克力可頌:cube,杏仁可頌:croissant,布里歐許:dome,法式鄉村麵包:boule,酸種麵包:boule,佛卡夏:flat,巧巴達:loaf,德國扭結餅:pretzel,德式黑麥麵包:boule,核桃裸麥麵包:boule,凱薩麵包:bun,丹麥麵包:flat,肉桂捲:swirl,葡萄乾蝸牛捲:swirl,愛爾蘭蘇打麵包:boule,英式馬芬:flat,司康:cube,義式麵包棒:stick'],
  ['世界', '原味貝果:bagel,藍莓貝果:bagel,起司貝果:bagel,口袋餅:flat,印度烤餅:flat,印度恰巴提:flat,墨西哥薄餅:flat,土耳其芝麻圈:bagel,巴西起司麵包球:ball,葡萄牙甜麵包:boule,墨西哥亡靈麵包:dome,美式玉米麵包:cube,哈拉麵包:braid,亞美尼亞薄餅:flat,喬治亞起司船麵包:boat,菲律賓鹽麵包:bun,港式菠蘿油:melon,花捲:swirl,白饅頭:bun,刈包:sandwich'],
  ['吐司', '白吐司:toast,全麥吐司:toast,北海道牛奶吐司:toast,湯種生吐司:toast,葡萄乾吐司:toast,黑芝麻吐司:toast,紅豆吐司:toast,巧克力大理石吐司:toast,起司火腿吐司:toast,雜糧吐司:toast,南瓜吐司:toast,蜂蜜吐司:toast'],
  ['聖誕限定', '德式史多倫:stollen,義式潘娜朵妮:dome,黃金麵包潘多酪:star,瑞典番紅花麵包:swirl,薑餅麵包:loaf,聖誕樹手撕麵包:tree,蔓越莓核桃麵包:boule,肉桂星星麵包:star,挪威聖誕麵包:boule,聖誕花圈麵包:donut']
];
export const BREADS = BREAD_DATA.flatMap(([cat, s]) => s.split(',').map(item => { const [name, shape] = item.split(':'); return { cat, name, shape }; }));
export const BREAD_TINT = { 紅豆麵包: '#b9783e', 抹茶紅豆麵包: '#8fa65a', 全麥吐司: '#b9834c', 黑芝麻吐司: '#a59a92', 巧克力可頌: '#8a5530', 巧克力大理石吐司: '#a9734d', 德式黑麥麵包: '#7a4e30', 核桃裸麥麵包: '#8a5c38', 薑餅麵包: '#9c5a2a', 藍莓貝果: '#8d79a8', 南瓜吐司: '#eaa545', 白吐司: '#f1d29a', 白饅頭: '#f6f0de', 花捲: '#f1e8cc', 刈包: '#f6f0de', 黑糖麻糬麵包: '#9a653a', 巴西起司麵包球: '#eab860', 美式玉米麵包: '#efbd45' };
export const SHAPE_TINT = { bun: '#d89a52', melon: '#ecc267', braid: '#cf8f45', loaf: '#c88c4c', swirl: '#d79c5a', baguette: '#c98844', boule: '#a96f3c', croissant: '#da9540', flat: '#ddb276', hotdog: '#d99a50', donut: '#bd7a3c', bagel: '#c4894a', pretzel: '#98582a', dome: '#c78a45', toast: '#e6bb78', sandwich: '#f5e8c8', cube: '#d9a255', stick: '#d8a45e', star: '#e5b45e', tree: '#cf9248', ball: '#e2ad55', cone: '#d19250', boat: '#c98d49', stollen: '#caa06a' };
