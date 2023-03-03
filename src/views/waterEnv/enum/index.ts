export enum rankingTypeENUM {
	'街镇' = 'jz',
	'断面' = 'dm',
	'水库' = 'sk',
	'重点企业排名' = 'zd',
}

export enum statusClassName {
	'WQI' = 'WQI', // WQI
	'CODMn' = 'CODMN', // CODMn
	'DO' = 'DO', // 溶解氧
	'NH3N' = 'NH3N', // 氨氮
	'pH' = 'pH', // PH
	'BOD' = 'BOD', // BOD5 生化需氧量
	'COD' = 'COD', // COD 化学需氧量
	'TP' = 'TP', // 总磷
	'TN' = 'TN', // 总氮
	'Conductivity' = 'none', // 电导率
	'TURB' = 'none', // 浊度
	'CHLA' = 'chl', // 叶绿素a
}

export enum PicChartColor {
	'I类' = '#ccffff',
	'II类' = '#00ccff',
	'III类' = '#00ff00',
	'IV类' = '#ffff00',
	'V类' = '#ff9b00',
	'VI类' = '#ff0000',
}

 

type PicChartColorType = typeof PicChartColor
export type EnumPicChartColorType = keyof PicChartColorType
