// 人物造型：衣櫥模型（assets/models/character_wardrobe.glb）的部位、預設造型、色票
// 模型裡每個配件是一個節點，換裝＝決定每個部位顯示哪個節點；改色＝改材質名稱對應的顏色（'#rrggbb'，sRGB）

/** 一直顯示的節點（臉、手套、褲子） */
export const BASE_NODES = ['Base_Head', 'Glove_Mitten_L', 'Glove_Mitten_R', 'Pants_Winter_L', 'Pants_Winter_R'];

/** 可以換的部位；paired 的節點左右各一個（名稱加 _L／_R）；有 none 的部位可以不戴。
    帽子一定要戴：模型的髮型是做來塞在帽子底下的（聖誕老人髮沒有頭頂，其他髮型頭頂是平的） */
export const SLOTS = [
  { key: 'hat', label: '帽子', options: [
    { node: 'Hat_BeaniePom', label: '毛球帽' }, { node: 'Hat_BeanieFold', label: '反摺毛帽' }, { node: 'Hat_GogglesBeanie', label: '滑雪鏡毛帽' },
    { node: 'Hat_Earmuffs', label: '耳罩' }, { node: 'Hat_Santa', label: '聖誕帽' }] },
  { key: 'hair', label: '髮型', options: [
    { node: 'Hair_Short', label: '短髮' }, { node: 'Hair_Bob', label: '鮑伯頭' }, { node: 'Hair_TwinBraids', label: '雙辮子' }, { node: 'Hair_SantaBack', label: '聖誕老人髮' }] },
  { key: 'face', label: '鬍子', none: '不留', options: [{ node: 'Face_SantaBeard', label: '白鬍子' }] },
  { key: 'coat', label: '外套', options: [
    { node: 'Coat_Parka', label: '毛邊大衣' }, { node: 'Coat_Belted', label: '腰帶大衣' }, { node: 'Coat_Puffer', label: '羽絨外套' },
    { node: 'Coat_Padded', label: '鋪棉外套' }, { node: 'Coat_Duffle', label: '牛角扣大衣' }, { node: 'Coat_Santa', label: '聖誕老人外套' }] },
  { key: 'neck', label: '領子', options: [
    { node: 'Neck_CowlScarf', label: '圍巾' }, { node: 'Neck_FurCollar', label: '毛領' }, { node: 'Neck_PufferCollar', label: '立領' }, { node: 'Neck_SantaCollar', label: '聖誕毛領' }] },
  { key: 'sleeve', label: '袖口', paired: true, options: [
    { node: 'Sleeve_FurCuff', label: '毛邊袖' }, { node: 'Sleeve_Puffer', label: '羽絨袖' }, { node: 'Sleeve_Duffle', label: '反摺袖' }] },
  { key: 'boot', label: '靴子', paired: true, options: [{ node: 'Boot_FurCuff', label: '毛邊雪靴' }, { node: 'Boot_Ski', label: '滑雪靴' }] },
];

/** 可以改色的材質（預設造型的 colors 依這個順序） */
export const MATS = ['Mat_Skin', 'Mat_Nose', 'Mat_Hair', 'Mat_Beard', 'Mat_Hat_Primary', 'Mat_Hat_Trim', 'Mat_Hat_Accent', 'Mat_Coat_Primary', 'Mat_Coat_Trim', 'Mat_Coat_Accent', 'Mat_Belt', 'Mat_Neck', 'Mat_Glove', 'Mat_Pants', 'Mat_Boot_Primary', 'Mat_Boot_Trim', 'Mat_Boot_Sole'];

/** 預設造型（santa 是聖誕老人裝，不在「我的造型」裡選） */
export const PRESETS = {
  boy_blue: { label: '藍外套少年', slots: { hat: 'Hat_BeaniePom', hair: 'Hair_Short', face: null, coat: 'Coat_Parka', neck: 'Neck_CowlScarf', sleeve: 'Sleeve_FurCuff', boot: 'Boot_FurCuff' }, colors: ['#E4B89B', '#DB9D83', '#6E4731', '#E5E6E1', '#CF3F38', '#EAE5DA', '#D9822B', '#3D6FA8', '#EAE5DA', '#2C4D75', '#332B29', '#EAE5DA', '#2D3648', '#2C384E', '#946238', '#EAE5DA', '#2C2827'] },
  girl_green: { label: '綠大衣少女', slots: { hat: 'Hat_BeaniePom', hair: 'Hair_Bob', face: null, coat: 'Coat_Belted', neck: 'Neck_FurCollar', sleeve: 'Sleeve_FurCuff', boot: 'Boot_FurCuff' }, colors: ['#E6B99E', '#DC9C85', '#8C5834', '#E5E6E1', '#EAE5DA', '#E2DCCF', '#D9822B', '#387253', '#EAE5DA', '#D4A33D', '#6C442A', '#EAE5DA', '#E5E0D5', '#3D2F2A', '#825233', '#EAE5DA', '#2C2624'] },
  boy_yellow: { label: '黃羽絨男孩', slots: { hat: 'Hat_GogglesBeanie', hair: 'Hair_Short', face: null, coat: 'Coat_Puffer', neck: 'Neck_PufferCollar', sleeve: 'Sleeve_Puffer', boot: 'Boot_Ski' }, colors: ['#E4B79A', '#DA9B81', '#5C3D2B', '#E5E6E1', '#3B4354', '#606B7D', '#D9832B', '#DE9D33', '#C28326', '#384152', '#332B29', '#DE9D33', '#2D3440', '#44576B', '#3A414E', '#DE9D33', '#252930'] },
  girl_berry: { label: '粉耳罩少女', slots: { hat: 'Hat_Earmuffs', hair: 'Hair_TwinBraids', face: null, coat: 'Coat_Padded', neck: 'Neck_FurCollar', sleeve: 'Sleeve_FurCuff', boot: 'Boot_FurCuff' }, colors: ['#E7B9A0', '#DF9B87', '#543B2E', '#E5E6E1', '#EAE5DA', '#EDE8DE', '#D96D7B', '#D86E7B', '#ECE7DC', '#B55562', '#51333B', '#ECE7DC', '#51353D', '#DFD6C5', '#A67647', '#ECE7DC', '#4A3A2E'] },
  traveler_oatmeal: { label: '燕麥色旅人', slots: { hat: 'Hat_BeanieFold', hair: 'Hair_Short', face: null, coat: 'Coat_Duffle', neck: 'Neck_CowlScarf', sleeve: 'Sleeve_Duffle', boot: 'Boot_FurCuff' }, colors: ['#E5B99C', '#DB9D84', '#CCA052', '#E5E6E1', '#356B56', '#2B5947', '#D9822B', '#D7C3A1', '#C7B18E', '#69422B', '#5C3C2A', '#993236', '#483329', '#36353A', '#52392E', '#A68056', '#282220'] },
  santa: { label: '聖誕老人', slots: { hat: 'Hat_Santa', hair: 'Hair_SantaBack', face: 'Face_SantaBeard', coat: 'Coat_Santa', neck: 'Neck_SantaCollar', sleeve: 'Sleeve_FurCuff', boot: 'Boot_FurCuff' }, colors: ['#E2B295', '#D8937B', '#E5E6E1', '#E5E6E1', '#C82D29', '#E5E6E1', '#D9822B', '#C82D29', '#E5E6E1', '#DBA93E', '#332B29', '#E5E6E1', '#332B29', '#C82D29', '#332B29', '#E5E6E1', '#241F1E'] },
};
export const DEFAULT_PRESET = 'boy_blue';

/* 色票：每一格是 { 材質: 顏色 }；大部分只改一種材質，膚色連鼻子一起改 */
const one = (mat, list) => list.map(c => ({ [mat]: c }));
export const PALETTES = [
  { key: 'coat', label: '外套', swatches: one('Mat_Coat_Primary', ['#C82D29', '#3D6FA8', '#387253', '#DE9D33', '#D86E7B', '#D7C3A1', '#7A5BA8', '#2E3A55', '#E9E4D8', '#3E9C95']) },
  { key: 'hat', label: '帽子', swatches: one('Mat_Hat_Primary', ['#CF3F38', '#EAE5DA', '#3B4354', '#356B56', '#D96D7B', '#DE9D33', '#3D6FA8', '#7A5BA8']) },
  { key: 'neck', label: '圍巾／領子', swatches: one('Mat_Neck', ['#EAE5DA', '#993236', '#DE9D33', '#387253', '#3D6FA8', '#D86E7B', '#2E3A55', '#C82D29']) },
  { key: 'hair', label: '頭髮', swatches: one('Mat_Hair', ['#6E4731', '#8C5834', '#5C3D2B', '#2A2220', '#CCA052', '#B5532E', '#E5E6E1', '#7A5BA8']) },
  { key: 'skin', label: '膚色', swatches: [['#F3D3BD', '#E9B3A1'], ['#E4B89B', '#DB9C84'], ['#D9A47F', '#D08B6C'], ['#C68A62', '#BE7553'], ['#A86F4A', '#A15E3F'], ['#8A5638', '#844930'], ['#6B4029', '#673623']].map(([s, n]) => ({ Mat_Skin: s, Mat_Nose: n })) },
  { key: 'glove', label: '手套', swatches: one('Mat_Glove', ['#2D3648', '#E5E0D5', '#51353D', '#483329', '#C82D29', '#387253', '#DE9D33', '#3D6FA8']) },
  { key: 'pants', label: '褲子', swatches: one('Mat_Pants', ['#2C384E', '#3D2F2A', '#44576B', '#DFD6C5', '#36353A', '#C82D29', '#5B4636', '#387253']) },
  { key: 'boot', label: '靴子', swatches: one('Mat_Boot_Primary', ['#946238', '#825233', '#3A414E', '#A67647', '#52392E', '#332B29', '#C82D29', '#EAE5DA']) },
];

/** 預設造型 → 造型 { slots: { 部位: 節點或 null }, colors: { 材質: '#rrggbb' } } */
export function presetLook(key) {
  const p = PRESETS[key] || PRESETS[DEFAULT_PRESET];
  return { slots: { ...p.slots }, colors: Object.fromEntries(MATS.map((m, i) => [m, p.colors[i]])) };
}
/** 檢查造型（存檔、介面送來的）：不認得的部位或顏色用預設造型的補上，模型才不會少一塊 */
export function cleanLook(raw) {
  const look = presetLook(DEFAULT_PRESET);
  if (!raw || typeof raw !== 'object') return look;
  const slots = raw.slots || {}, colors = raw.colors || {};
  SLOTS.forEach(s => {
    const v = slots[s.key];
    if ((v === null && s.none) || s.options.some(o => o.node === v)) look.slots[s.key] = v;
  });
  MATS.forEach(m => { if (typeof colors[m] === 'string' && /^#[0-9a-f]{6}$/i.test(colors[m])) look.colors[m] = colors[m].toUpperCase(); });
  return look;
}
