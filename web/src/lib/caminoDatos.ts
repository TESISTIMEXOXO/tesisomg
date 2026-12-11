import type { DatosCamino } from './camino'

/*
 * Los puntos guía del camino de la landing, en px del diseño (1440 de ancho en desktop, 390 en mobile).
 * En mobile no hay pausa entre el elenco y "Para quiénes": su última pausa es la del cierre, banda5, como en desktop.
 */

export const CAMINO_DESKTOP: DatosCamino = {
  ancho: 1440,
  grosor: 64,
  paso: 24,
  sigma: 7,
  cada: 6,
  velocidad: 90,
  plaza: { ancla: 'cta', extraAncho: 70, extraAlto: 44 },
  rodeo: { entrada: 213, caida: 300, aire: 10, esquivaTitulo: true, caminantes: [['valija', 'brujula'], ['morfi']] },
  caminantes: [['chispa'], ['siesta', 'vuelto'], ['postal'], ['cumbre', 'trasnoche', 'morfi'], ['nono']],
  separacionGrupos: 0.6,
  grupos: [
    {
      ancla: null,
      borde: null,
      yOriginal: 0,
      puntos: [[-320, 638], [-200, 638], [-80, 642], [0, 650], [48, 659], [92.7, 671], [137.3, 688], [182, 710], [226.6, 735.6], [271.3, 770.2], [315.9, 813.8], [360.6, 910.9], [739, 1421], [828.3, 1471.3], [917.6, 1518.1], [1006.9, 1538.2], [1078.3, 1562.8], [1184.4, 1747], [1273.7, 1770.4], [1318.3, 1798.3], [1363, 1846.3], [1407.6, 1897.7], [1520, 1980]],
    },
    { fuera: 1700 },
    {
      ancla: 'banda1',
      borde: 'arriba',
      yOriginal: 2605,
      puntos: [[1520, 2675], [1387.5, 2689.1], [1298.2, 2734.9], [1208.9, 2768.4], [1119.6, 2788.5], [1030.3, 2788.5], [941, 2788.5], [851.7, 2768.4], [762.4, 2722.6], [673.1, 2688], [583.8, 2671.3], [494.5, 2669], [405.2, 2669], [315.9, 2679.1], [226.6, 2693.6], [137.3, 2751.6], [48, 2829.8], [-80, 2960]],
    },
    { fuera: -260 },
    {
      ancla: 'b-iti',
      borde: 'abajo',
      yOriginal: 4040,
      puntos: [[-80, 3830], [48, 3901.4], [92.7, 3937.1]],
    },
    {
      ancla: 'b-hoy',
      borde: 'arriba',
      yOriginal: 4068,
      puntos: [[1303.8, 4221.8], [1393.1, 4244.1], [1520, 4290]],
    },
    { fuera: 1640 },
    {
      ancla: 'banda2',
      borde: 'arriba',
      yOriginal: 4530,
      puntos: [[1520, 4650], [1342.9, 4574.5], [1253.6, 4547.7], [1164.3, 4535.4], [1075, 4536.6], [985.7, 4547.7], [896.4, 4557.8], [807.1, 4579], [717.8, 4602.4], [628.5, 4640.4], [539.2, 4667.2], [449.9, 4685], [360.6, 4688.4], [271.3, 4688.4], [182, 4688.4], [92.7, 4670.5], [-80, 4640]],
    },
    { fuera: -260 },
    {
      ancla: 'banda3',
      borde: 'arriba',
      yOriginal: 5547,
      puntos: [[-80, 5610], [92.7, 5660.7], [182, 5678.5], [271.3, 5686.3], [360.6, 5700.8], [449.9, 5718.7], [539.2, 5731], [628.5, 5731], [717.8, 5731], [807.1, 5706.4], [896.4, 5672.9], [985.7, 5645], [1075, 5645], [1164.3, 5645], [1253.6, 5645], [1342.9, 5672.9], [1520, 5780]],
    },
    { fuera: 1700 },
    {
      ancla: 'banda4',
      borde: 'arriba',
      yOriginal: 6498,
      puntos: [[1520, 6520], [1342.9, 6486.7], [1253.6, 6481.1], [1164.3, 6504.6], [1075, 6581.6], [985.7, 6617.3], [896.4, 6634], [807.1, 6640.7], [717.8, 6628.5], [628.5, 6598.3], [539.2, 6573.8], [449.9, 6567.1], [360.6, 6567.1], [271.3, 6571.5], [182, 6609.5], [92.7, 6667.5], [-80, 6770]],
    },
    { fuera: -260 },
    {
      ancla: 'banda5',
      borde: 'arriba',
      yOriginal: 7717,
      puntos: [[-80, 7760], [92.7, 7845.2], [182, 7862], [271.3, 7879.8], [360.6, 7882], [449.9, 7882], [539.2, 7880.9], [628.5, 7854.1], [717.8, 7829.6], [807.1, 7797.2], [896.4, 7784.9], [985.7, 7771.5], [1075, 7772.7], [1164.3, 7772.7], [1253.6, 7773.8], [1342.9, 7829.6], [1520, 7990]],
    },
    { fuera: 1640 },
    {
      ancla: 'cta',
      borde: 'arriba',
      yOriginal: 8419,
      puntos: [[1520, 8320], [1339.5, 8403.3], [1250.2, 8423.4], [1160.9, 8436.8], [1071.6, 8446.9], [880, 8452], [720, 8452]],
    },
  ],
}

export const CAMINO_MOBILE: DatosCamino = {
  ancho: 390,
  grosor: 38,
  paso: 24,
  sigma: 3,
  cada: 6,
  velocidad: 60,
  plaza: { ancla: 'cta', extraAncho: 40, extraAlto: 30 },
  rodeo: { entrada: 100, caida: 130, aire: 6, esquivaTitulo: false, caminantes: [['valija', 'brujula'], ['morfi']] },
  caminantes: [['chispa'], ['siesta', 'vuelto'], ['postal'], ['cumbre', 'trasnoche', 'morfi']],
  /* Más separados que en desktop: en un celular lento, cada pinz que camina cuesta. */
  separacionGrupos: 1.5,
  grupos: [
    {
      ancla: null,
      borde: null,
      yOriginal: 0,
      puntos: [[-200, 585], [-120, 590], [-60, 596], [0, 606], [40, 622], [80, 655], [110, 690], [250, 960], [320, 1120], [350, 1270], [380, 1300], [470, 1330]],
    },
    { fuera: 560 },
    {
      ancla: 'banda1',
      borde: 'arriba',
      yOriginal: 2324,
      puntos: [[460, 2340], [330, 2352], [250, 2380], [170, 2410], [90, 2420], [20, 2425], [-70, 2450]],
    },
    { fuera: -200 },
    {
      ancla: 'banda2',
      borde: 'arriba',
      yOriginal: 4040,
      puntos: [[-70, 4060], [50, 4075], [150, 4110], [240, 4140], [320, 4145], [460, 4130]],
    },
    { fuera: 570 },
    {
      ancla: 'banda3',
      borde: 'arriba',
      yOriginal: 4818,
      puntos: [[460, 4840], [330, 4855], [230, 4895], [130, 4930], [40, 4935], [-70, 4955]],
    },
    { fuera: -220 },
    {
      ancla: 'banda5',
      borde: 'arriba',
      yOriginal: 6720,
      puntos: [[-70, 6740], [50, 6760], [160, 6795], [260, 6830], [340, 6835], [460, 6830]],
    },
    { fuera: 540 },
    {
      ancla: 'cta',
      borde: 'arriba',
      yOriginal: 7128,
      puntos: [[450, 7110], [380, 7150], [320, 7158], [230, 7158]],
    },
  ],
}
