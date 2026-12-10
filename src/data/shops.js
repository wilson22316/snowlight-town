// 市中心可以走進去的 7 間店：店裡的顏色、貨品、店員和店員說的話
// key：和戶外的店（zones/downtown）對應　wall／low／floor：牆、牆裙、地板的顏色　signBg：店裡招牌的底色
// goods：貨架上擺什麼（toys 玩具、cafe 咖啡館、flowers 花、chocolate 巧克力、books 書、bread 麵包、post 郵件）
// colors：貨品的顏色　clerk：店員的打扮（makePerson 的參數）
// lines：和店員聊天時輪流說的話　look：看貨架時的說明　counter：櫃檯能做的事（沒有就是跟店員聊天）
export const SHOP_ROOMS = [
  {
    key: 'toy', name: '玩具店', wall: '#f3e2bf', low: '#3f6f8f', floor: '#9a6a44', signBg: '#a33a46', goods: 'toys',
    colors: ['#d63a4c', '#2f8a5c', '#ffd257', '#3f6fb0', '#f4ecdc', '#8a4fb0'],
    clerk: { coat: '#d63a4c', hatColor: '#2f8a5c', scarf: '#ffd257' },
    lines: ['歡迎光臨！發條火車今天跑了一百圈。', '這隻泰迪熊最受歡迎喔。', '錫兵一排站好，等著被帶回家。'],
    look: ['架上有泰迪熊、彈跳球和錫兵。', '每個禮物盒都綁好了緞帶。', '桌上的小火車嘟嘟嘟繞著圈。'],
  },
  {
    key: 'cafe', name: '暖爐咖啡館', wall: '#efd9bd', low: '#a9785a', floor: '#7a4f33', signBg: '#4a5b86', goods: 'cafe',
    colors: ['#f4ecdc', '#d63a4c', '#2f8a5c', '#4a5b86', '#e0912f'],
    clerk: { coat: '#6b3a24', hat: 'none', hair: '#3a2418', scarf: '#e0912f' },
    lines: ['熱可可上面加了三顆棉花糖。', '靠窗的位子最暖和了。', '今天的薑餅拿鐵很香喔。'],
    look: ['架上排滿了馬克杯和咖啡豆罐。', '桌上的熱可可還在冒煙。'],
  },
  {
    key: 'florist', name: '冬青花店', wall: '#eef0dc', low: '#7a8f6a', floor: '#a07850', signBg: '#6b3a58', goods: 'flowers',
    colors: ['#d63a4c', '#c92f40', '#f4ecdc', '#e86a8a'],
    clerk: { coat: '#2f8a5c', hatColor: '#d63a4c', scarf: '#f4ecdc' },
    lines: ['聖誕紅今天開得特別好。', '槲寄生要掛在門口喔。', '冬青的紅果子是小鳥最愛的。'],
    look: ['一盆盆聖誕紅排得整整齊齊。', '白色的聖誕紅也很漂亮。'],
  },
  {
    key: 'chocolate', name: '巧克力工坊', wall: '#f2dcc8', low: '#7c4a46', floor: '#6b4430', signBg: '#335f55', goods: 'chocolate',
    colors: ['#6b3a24', '#a8683a', '#f3d9a8', '#c92f40', '#2f8a5c'],
    clerk: { coat: '#5a2f1c', hatColor: '#f3d9a8', scarf: '#d63a4c' },
    lines: ['整條街都是可可香吧？', '這盒松露巧克力是今天剛做好的。', '要試吃一顆嗎？'],
    look: ['一盒盒巧克力綁著金色緞帶。', '松露巧克力撒了滿滿的可可粉。'],
  },
  {
    key: 'books', name: '雪夜書店', wall: '#e9e2cf', low: '#5b5a93', floor: '#7f5234', signBg: '#8a3d3d', goods: 'books',
    colors: ['#8a3d3d', '#2f6a58', '#3f5f8f', '#c98a45', '#5b5a93', '#d8c7a8'],
    clerk: { coat: '#5b5a93', hatColor: '#ffd257', scarf: '#8a3d3d' },
    lines: ['睡前讀一本聖誕故事最棒了。', '這本講的是馴鹿學飛的故事。', '今年的新書在中間的桌上。'],
    look: ['書架上都是聖誕故事書。', '有一本講小雪人去旅行的繪本。'],
  },
  {
    key: 'bakery', name: '百種麵包店', wall: '#f6e6c6', low: '#c98a55', floor: '#966442', signBg: '#6d3b2c', goods: 'bread',
    colors: ['#e0a047', '#cd8a38', '#b4662a', '#f0c27a'],
    clerk: { coat: '#f4ecdc', hatColor: '#ffffff', scarf: '#e0912f' },
    lines: ['一百種麵包，今天全部出爐！', '史多倫要切薄片慢慢吃。', '想知道麵包的名字，櫃檯有目錄。'],
    look: ['架上是剛出爐的麵包，香得不得了。', '史多倫、潘娜朵妮、薑餅都有。'],
    counter: { label: '打開麵包目錄', cmd: 'openBakery' },
  },
  {
    key: 'post', name: '聖誕老人郵局', wall: '#f2e7d2', low: '#b23a48', floor: '#8a5a3a', signBg: '#2c6b56', goods: 'post',
    colors: ['#f8f4ea', '#c98a45', '#d63a4c', '#2f8a5c'],
    clerk: { coat: '#2f8a5c', pants: '#a8303f', hat: 'elf', hatColor: '#d63a4c', scarf: '#f2c14e', elf: true },
    lines: ['寄給聖誕老人的信，今天就會送到北極。', '小精靈們正在蓋郵戳。', '想寫信的話，櫃檯有信紙。'],
    look: ['一格一格的信，等著送到北極。', '包裹都綁好了麻繩。'],
    counter: { label: '寫信給聖誕老人', cmd: 'openLetter' },
  },
]
