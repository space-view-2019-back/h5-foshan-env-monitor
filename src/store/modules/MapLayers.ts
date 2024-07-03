import { defineStore } from 'pinia'
import MapUtility from '@/utils/MapUtility'
import BaseLayer from 'ol/layer/Base'
import Service from '@/service'
import { toRaw } from 'vue'
import { timeStore } from './time'
import { Layer } from 'ol/layer'
import Bus from '@/utils/eventbus'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
// import { time } from '@/utils/clock'
import { commonStore } from './common'
import CommonUtil from '@/utils/common'
// import MapToGIF from '@/utils/gif/MapToGIF'
import CesiumMapUtil from '@/utils/CesiumUtil'
import { ImageryLayer } from 'cesium'
import { waterStore } from './water'
import { wmsHost as host } from '@/service/request/config'

interface Layers {
	// isShp: boolean
	// isRelative: boolean
	mapType: number
	currentAirNode?: LayerNode
	keyObjectLayers: LayerNode[]
	airLayers: LayerNode[]
	//water
	funcLayers: LayerNode[]
	waterLayers: LayerNode[]
	// regionLayer?: VectorLayer<VectorSource>
	// sarroundingRegionLayer?: Layer
	isPicLayerChecked: boolean
	generateGIF: boolean
	is3d: boolean
	showContour: boolean
}

// const host = '/api/sdss/gis/wms?'
let token = ''
const clockStore = timeStore()
const storeCommon = commonStore()
const water = waterStore()
const KeyObjectLayers: LayerNode[] = [
	{
		id: 0,
		key: 'ParkArea',
		name: '工业园区',
		active: false,
		disabled: true,
	},
	{
		id: 1,
		key: 'CIA',
		name: '影像注记',
		active: false,
	},
	{
		id: 2,
		key: 'WindField',
		name: '气象风场',
		active: false,
		// disabled: true,
	},
]

const AirLayers: LayerNode[] = [
	{
		id: 0,
		key: 'AQI',
		name: 'AQI',
		active: false,
		layerType: 0,
	},
	{
		id: 1,
		key: 'PM2_5',
		name: 'PM2.5',
		active: false,
		layerType: 0,
	},

	{
		id: 2,
		key: 'PM10',
		name: 'PM10',
		active: false,
		layerType: 0,
	},

	{
		id: 3,
		key: 'SO2',
		name: 'SO2',
		active: false,
		layerType: 0,
	},

	{
		id: 4,
		key: 'NO2',
		name: 'NO2',
		active: false,
		layerType: 0,
	},

	{
		id: 5,
		key: 'CO',
		name: 'CO',
		active: false,
		layerType: 0,
	},
	{
		id: 6,
		key: 'O3',
		name: 'O3',
		active: false,
		layerType: 0,
	},
]
const FuncLayers: LayerNode[] = [
	{
		id: 0,
		key: 'waterHotMap',
		name: '水质热力图',
		active: false,
		disabled: true,
	},
	{
		id: 1,
		key: 'CIA',
		name: '影像注记',
		active: false,
	},
	{
		id: 2,
		key: 'region',
		name: '街镇区划',
		active: false,
		disabled: true,
	},
]
const WaterLayers: LayerNode[] = [
	{
		id: 0,
		key: 'WQI',
		name: 'WQI',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		id: 1,
		key: 'CODMn',
		name: 'CODMn',
		active: false,
		layerType: 1,
	},
	{
		id: 2,
		key: 'DO',
		name: '溶解氧',
		active: false,
		layerType: 1,
	},
	{
		id: 3,
		key: 'NH3N',
		name: '氨氮',
		active: false,
		layerType: 1,
	},
	{
		id: 4,
		key: 'pH',
		name: 'PH',
		active: false,
		layerType: 1,
	},
	{
		id: 5,
		key: 'BOD',
		name: 'BOD5',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		id: 6,
		key: 'COD',
		name: 'COD',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		id: 7,
		key: 'TP',
		name: '总磷',
		active: false,
		layerType: 1,
	},
	{
		id: 8,
		key: 'TN',
		name: '总氮',
		active: false,
		layerType: 1,
	},
	{
		id: 9,
		key: 'Conductivity',
		name: '电导率',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		id: 10,
		key: 'Turb',
		name: '浊度',
		active: false,
		layerType: 1,
	},
	{
		id: 11,
		key: 'CHLA',
		name: '叶绿素a',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		//蓝藻密度
		id: 12,
		key: 'Cyanobacteria',
		name: '蓝藻密度',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		//有色溶解有机物
		id: 13,
		key: 'CDOM',
		name: 'CDOM',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		//溶解有机碳
		id: 14,
		key: 'DOC',
		name: 'DOC',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		//水色反演
		id: 15,
		key: 'Color',
		name: '水色反演',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		//悬浮物浓度
		id: 16,
		key: 'Suspended',
		name: '悬浮物',
		active: false,
		layerType: 1,
		hide: true,
	},
	{
		//透明度
		id: 17,
		key: 'Transparency',
		name: '透明度',
		active: false,
		layerType: 1,
		hide: true,
	},
]

export const layersFromLocal = ['2022-04-08', '2022-04-09']
export const MapLayersStore = defineStore('mapLayer', {
	state: (): Layers => {
		return {
			// isRelative: true,
			mapType: 0, //0：相对值  1：绝对值  2：热点网格
			// isShp: true,
			keyObjectLayers: KeyObjectLayers,
			airLayers: AirLayers,
			funcLayers: FuncLayers,
			waterLayers: WaterLayers,
			currentAirNode: AirLayers[0],
			isPicLayerChecked: false,
			generateGIF: false,
			is3d: false,
			showContour: false,
		}
	},
	getters: {},
	actions: {
		/**
		 *
		 * @param layers
		 * @param key
		 * @param time
		 * @returns
		 */
		async SelectLayer(layers: LayerNode[], key: string) {
			for (let i = 0; i < layers.length; i++) {
				let lyer = layers[i]
				if (lyer.key === key) {
					//当前没有加载图层时，或者有不同请求时间时，重新获取图层
					let lastLayer: any
					if (lyer.layer) {
						lastLayer = toRaw(lyer.layer)
						// MapUtility.instance().MapControl?.removeLayer(toRaw(lyer.layer))
						// lyer.layer.setVisible(false)
					}
					// const config: any = this.ConstructRequestConfig(lyer)
					let success = true
					// await Service.post(config).then((res) => {
					// try {
					// const info = res.data.info
					// const options = this.ConstructOptions(lyer.layerType!, info)
					const options = this.getOptions(lyer)
					if (this.is3d) {
						lyer.layer = CesiumMapUtil.instance().addWmsLayer(options!, 1)
					} else {
						lyer.layer = MapUtility.instance().addWmsLayer(options!)
					}
					// lyer.collectTime = new Date(info.time)
					// if (!clockStore.isPlay && this.mapType < 2) {
					// 	Bus.$emit('setCurrentTime', lyer.collectTime.getTime())
					// 	clockStore.setRefreshTime({
					// 		time: lyer.collectTime.getTime(),
					// 		index: clockStore.refreshTime.index + 1,
					// 	})
					// 	if (
					// 		lyer.collectTime.getTime() > clockStore.timeLine.end ||
					// 		lyer.collectTime.getTime() < clockStore.timeLine.start
					// 	) {
					// 		const ds = new Date(lyer.collectTime)
					// 		ds.setHours(ds.getHours() - 24)
					// 		const de = new Date(lyer.collectTime)
					// 		de.setHours(de.getHours() + 6)
					// 		const param: number[] = []
					// 		param.push(ds.getTime())
					// 		param.push(de.getTime())
					// 		Bus.$emit('setStartTime', param)
					// 	}
					// }
					// MapUtility.instance().updateStyle(lyer.key, CommonUtil.DateTimeFormat(lyer.collectTime))
					lyer.inputTime = clockStore.currentDateTime
					lyer.layerName = options!.layerName
					if (lastLayer) {
						setTimeout(() => {
							if (lastLayer instanceof ImageryLayer) {
								CesiumMapUtil.instance().viewer?.imageryLayers.remove(lastLayer)
							} else {
								MapUtility.instance().MapControl?.removeLayer(lastLayer!)
							}
						}, 250)
					}

					// if (this.generateGIF && clockStore.isPlay) {
					// 	if (!MapUtility.instance().MapToGIF) {
					// 		MapUtility.instance().MapToGIF = new MapToGIF(MapUtility.instance().MapControl!)
					// 	}
					// 	MapUtility.instance().MapToGIF?.CaptureMap()
					// }
					// } catch {
					// 	// 没有找到数据时返回false，界面发出相应警告
					// 	window.$message.warning('没有找到相应的图层信息，请尝试选择其它时间！')
					// 	success = false
					// }
					// })
					if (!success) {
						this.currentAirNode!.active = true
						if (this.currentAirNode?.layer) {
							this.currentAirNode!.layer?.setVisible(true)
						}
						return
					}
					lyer.active = true
					this.currentAirNode = lyer
				} else {
					if (lyer.layer) {
						if (lyer.layer.setVisible != undefined) {
							lyer.layer.setVisible(false)
						} else {
							lyer.layer.show = false
						}
						lyer.active = false
					}
				}
			}
		},
		HideLayer(layers: LayerNode[], key: string): boolean {
			for (let i = 0; i < layers.length; i++) {
				const element = layers[i]
				if (element.key == key && element.active) {
					element.active = !element.active
					if (this.is3d) {
						element.layer.show = element.active
					} else {
						element.layer.setVisible(element.active)
					}
					return true
				}
			}
			return false
		},
		getOptions(lyer: LayerNode) {
			const prefix = 'w440600:'
			switch (lyer.layerType) {
				case 0:
					if (this.mapType == 2) {
						return {
							host: '',
							layerName: '',
						}
					} else {
						const layername = prefix + 'H_440600_' + this.getCurrentTime_UTC() + '_' + lyer.key
						return {
							host,
							styles: layername,
							layerName: layername,
							index: 3,
						}
					}
					break
				case 1:
					if (layersFromLocal.indexOf(water.searchTime) > -1) {
						return {
							host: 'http://116.205.233.38:8099/geoserver/foshan/wms',
							layerName: 'foshan:' + water.searchTime + '_' + lyer.key,
							styles: '',
							index: 2,
						}
					}

					const date = new Date(water.searchTime)
					const layername =
						prefix +
						date.getFullYear() +
						CommonUtil.ZeroDecimal(date.getMonth() + 1) +
						'_' +
						lyer.key
					return {
						host,
						styles: layername,
						layerName: layername,
						index: 2,
					}
				default:
					break
			}
		},
		ConstructRequestConfig(lyer: LayerNode) {
			switch (lyer.layerType) {
				case 0:
					if (this.mapType == 2) {
						return {
							url: '/atmosphere/atmosphereSumGrid',
							data: {
								paramType: lyer.key,
								startTime: CommonUtil.DateTimeFormat(clockStore.currentDateTime),
							},
						}
					} else {
						return {
							url: '/atmosphere/atmosphereData',
							data: {
								// isRelative: this.isRelative,
								isRelative: this.mapType == 0,
								paramType: lyer.key,
								startTime: CommonUtil.DateTimeFormat(clockStore.currentDateTime),
							},
						}
					}
					break
				case 1:
					return {
						url: '/waterRequest/waterTiffLayer',
						data: {
							paramType: lyer.key,
							time: '2022-08-01',
							// clockStore.currentDateTime.getFullYear().toString() +
							// '-' +
							// this.ZeroDecimal(clockStore.currentDateTime.getMonth() + 1) +
							// '-' +
							// this.ZeroDecimal(clockStore.currentDateTime.getDate()),
						},
					}
				default:
					break
			}
		},
		ConstructOptions(lyerType: number, info: any): AddLayerOptions {
			if (this.mapType < 2) {
				token = info.token
			}
			if (lyerType == 0) {
				const isHotplace = this.mapType == 2
				return {
					host,
					layerName: isHotplace ? info.tcmc : info.layer,
					styles: isHotplace ? '' : info.style,
					tk: isHotplace ? token : info.token,
					layerType: lyerType,
				}
			} else {
				let layerName = ''
				let styles = ''
				if (this.mapType == 0) {
					// layerName = storeCommon.isShp ? info.relativeShp.layer : info.relativeTiff.layer
					// styles = storeCommon.isShp ? info.relativeShp.style : info.relativeTiff.style
					layerName = storeCommon.isShp
						? info.section.relativeShp.layer
						: info.water.relativeTiff.layer
					styles = storeCommon.isShp
						? info.section.relativeShp.style
						: info.water.relativeTiff.style
				} else {
					// layerName = storeCommon.isShp ? info.shp.layer : info.tiff.layer
					// styles = storeCommon.isShp ? info.shp.style : info.tiff.style
					layerName = storeCommon.isShp
						? info.section.absoluteShp.layer
						: info.water.absoluteTiff.layer
					styles = storeCommon.isShp
						? info.section.absoluteShp.style
						: info.water.absoluteTiff.style
				}
				return {
					host,
					layerName,
					styles,
					tk: info.token,
					layerType: lyerType,
				}
			}
		},
		async CheckLayer(layers: LayerNode[], key: string, checked: boolean) {
			for (let i = 0; i < layers.length; i++) {
				if (layers[i].key === key) {
					if (key === 'WindField') {
						if (!checked) {
							if (this.is3d) {
								layers[i].layer.removeLayer()
							} else {
								MapUtility.instance().MapControl?.removeLayer(toRaw(layers[i].layer))
							}
							layers[i].layer = null
						} else {
							if (this.is3d) {
								layers[i].layer = await CesiumMapUtil.instance().loadWind()
							} else {
								layers[i].layer = await MapUtility.instance().loadWindLayer(
									this.getCurrentTime_UTC()
								)
							}
						}
						return
					}
					if (!layers[i].layer) {
						if (key === 'WindField') {
							layers[i].layer = await MapUtility.instance().loadWindLayer(this.getCurrentTime_UTC())
						} else if (key === 'CIA') {
							if (this.is3d) {
								layers[i].layer = CesiumMapUtil.instance().addAmap_Cia_Roadnet()
							} else {
								layers[i].layer = MapUtility.instance().addAmap_Cia_Roadnet()
							}
						} else if (key === 'ParkArea') {
							layers[i].layer = await MapUtility.instance().addParkArea()
						}
					}
					if (layers[i].layer instanceof ImageryLayer) {
						layers[i].layer.show = checked
					} else {
						layers[i].layer?.setVisible(checked)
					}
				}
			}
		},
		// 赋排序值
		setAirLayers(options: string[]) {
			this.airLayers = options.map((item, index) => {
				let currentLayer: any
				this.airLayers.some((Layer) => {
					if (Layer.key === item) {
						currentLayer = { ...Layer, odr: index }
					}
					return Layer.key === item
				})
				return currentLayer
			})
		},
		getCurrentTime_UTC() {
			const year = clockStore.currentDateTime.getUTCFullYear().toString()
			const month = CommonUtil.ZeroDecimal(clockStore.currentDateTime.getUTCMonth() + 1)
			const date = CommonUtil.ZeroDecimal(clockStore.currentDateTime.getUTCDate())
			const hour = CommonUtil.ZeroDecimal(clockStore.currentDateTime.getUTCHours())
			return year + month + date + 'T' + hour
		},
	},
})
