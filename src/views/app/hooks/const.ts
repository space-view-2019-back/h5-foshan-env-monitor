export const defaultMonitor = '南海气象局'

export const Monitors = [
	{
		id: '1',
		value: '三水云东海',
		code: 'TZK',
		longitude: 112.867,
		latitude: 23.185,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1378A',
	},

	{
		id: '2',
		value: '三水监测站',
		code: 'TZK',
		longitude: 112.8836,
		latitude: 23.1588,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1377A',
	},

	{
		id: '3',
		value: '华材职中',
		code: 'TZK',
		longitude: 113.1083,
		latitude: 23.0478,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1372A',
	},

	{
		id: '4',
		value: '南海气象局',
		code: 'TZK',
		longitude: 113.144,
		latitude: 23.0453,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1373A',
	},

	{
		id: '5',
		value: '湾梁	',
		code: 'TZK',
		longitude: 113.1294,
		latitude: 23.0067,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1371A',
	},
	{
		id: '6',
		value: '高明孔堂',
		code: 'TZK',
		longitude: 112.8383,
		latitude: 22.8678,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1376A',
	},
	{
		id: '7',
		value: '顺德苏岗',
		code: 'TZK',
		longitude: 113.2881,
		latitude: 22.8094,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '1374A',
	},

	{
		id: '8',
		value: '容桂街道办	',
		code: 'TZK',
		longitude: 113.2544,
		latitude: 22.7642,
		altitude: 285,
		type: 1,
		groupType: '国控站',
		level: 2,
		siteId: '3625A',
	},
]

type indexOptions = { label: string; value: string }[]
export const AirLayers: indexOptions = [
	{
		label: 'AQI',
		value: 'AQI',
	},
	{
		label: 'PM2_5',
		value: 'PM2.5',
	},

	{
		label: 'PM10',
		value: 'PM10',
	},

	{
		label: 'SO2',
		value: 'SO2',
	},

	{
		label: 'NO2',
		value: 'NO2',
	},

	{
		label: 'CO',
		value: 'CO',
	},
	{
		label: 'O3',
		value: 'O3',
	},
]
