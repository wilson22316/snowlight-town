// three.js 的唯一入口：world 裡的檔案都從這裡拿 THREE，色彩設定才會在建立任何顏色之前生效
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/* 讓 '#rrggbb' 以 sRGB 解讀、在線性空間計算光照（要在建立任何顏色與材質之前設定） */
THREE.ColorManagement.legacyMode = false

export { THREE, OrbitControls, GLTFLoader }
