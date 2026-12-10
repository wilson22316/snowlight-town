// 地點：目前所在區域、飛往小島
import { PLACES } from '../../data/places.js'
import { V3 } from '../core/utils.js'
import { toast } from '../ui.js'
import { flyTo, startDrive } from '../vehicles/drive.js'
import { farmTrees } from '../zones/farm.js'

export const AREAS = PLACES;
export const suggestTree = () => { const free = farmTrees.filter(t => !t.picked); return free[Math.floor(Math.random() * free.length)]; };
export function flyToIsland() {
  startDrive('sleigh', { quiet: true });
  flyTo(V3(110.5, 9, 51.5), () => toast('抵達企鵝燈塔島！按「下雪橇」就停在這裡。'));
  toast('馴鹿們出發，往企鵝燈塔島！');
}
