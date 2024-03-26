<template>
	<div class="map-box">
		<div id="map" class="box"></div>
		<div id="layer-tip-div" v-show="layerTipVisibility">
			<div class="pop">
				<div class="content">
					<h3>水质参数</h3>
					<span>{{ pointWaterInfo.type + '：' + pointWaterInfo.value }}</span>
					<span>经纬度：{{ pointWaterInfo.locationStr }}</span>
					<span>河道名称：{{ pointWaterInfo.street }}</span>
					<span>采集时间：{{ pointWaterInfo.collectTime }}</span>
				</div>
				<div class="close" @click="layerTipVisibility = false">×</div>
			</div>
		</div>
	</div>
	<NModal v-model:show="buoyParamVisible">
		<div class="buoy-param">
			<h2>{{ currentBuoy?.no }}参数</h2>
			<span
				>大气温度：
				<h1>{{ currentBuoy?.param?.atmHeat.toFixed(2) }}</h1>
				℃</span
			>
			<span
				>大气湿度：
				<h1>{{ currentBuoy?.param?.atmHum.toFixed(2) }}</h1>
				%</span
			>
			<span
				>大气压力：
				<h1>{{ currentBuoy?.param?.pressure.toFixed(3) }}</h1>
				MPa</span
			>
			<span
				>风速：
				<h1>{{ currentBuoy?.param?.windSpeed.toFixed(2) }}</h1>
				m/s</span
			>
			<span
				>风向：
				<h1>{{ currentBuoy?.param?.windDirection.toFixed(2) }}</h1>
				°</span
			>
			<span
				>水温：
				<h1>{{ currentBuoy?.param?.waterHeat.toFixed(2) }}</h1>
				℃</span
			>
			<div class="close" @click="buoyParamVisible = false">×</div>
		</div>
	</NModal>
</template>

<script lang="ts" setup>
import { onUnmounted, onMounted, ref, watch, reactive } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import { Feature, Overlay } from 'ol'
import { Point } from 'ol/geom'
import { Coordinate } from 'ol/coordinate'
import { MapLayersStore } from '@/store/modules/MapLayers'
import Service from '@/service'
import Bus from '@/utils/eventbus'
import { waterStore } from '@/store/modules/water'
import { commonStore } from '@/store/modules/common'
import CommonUtil from '@/utils/common'
import { wmsHost as host } from '@/service/request/config'
import { Layer } from 'ol/layer'
import VectorSource from 'ol/source/Vector'
import VectorLayer from 'ol/layer/Vector'
import { Fill, Icon, Style, Text } from 'ol/style'
import buoyIcon from '@/assets/imagesWater/buoy.png'
import { NModal } from 'naive-ui'
import { ws_buoy } from '@/service/request/config'

const storeCommon = commonStore()
const layersStore = MapLayersStore()
const myWaterStore = waterStore()

const open = () => {
	console.log('websocket linking to buoy info opened!!!!')
}
const close = () => {
	console.log('websocket linking to buoy closed!!!!')
}
const message = (msg) => {
	console.log(msg.data)
	const data = JSON.parse(msg.data)
	if (data.content.no) {
		updateBuoyLocation([data.content])
	}
}

interface BuoyParam {
	atmHeat: number
	atmHum: number
	pressure: number
	windSpeed: number
	windDirection: number
	waterHeat: number
}
interface Buoy {
	no: string
	lat: number
	lng: number
	param?: BuoyParam
}

let buoySource: VectorSource
const buoyUrl = ws_buoy + '/10'
let socket: WebSocket
const buoyParamVisible = ref(false)
const currentBuoy = ref<Buoy>()

const updateBuoyLocation = (buoyList: Buoy[]) => {
	buoySource.clear()
	const features: Feature[] = []
	buoyList.forEach((buoy) => {
		const g = new Point([buoy.lat, buoy.lng])
		const f = new Feature(g)
		features.push(f)
		f.set('no', buoy.no)
		f.set('lat', buoy.lat)
		f.set('lng', buoy.lng)
	})
	buoySource.addFeatures(features)
}
const openBuoyInfo = () => {}

const initBuoy = () => {
	socket = new WebSocket(buoyUrl)
	socket.onopen = open
	socket.onmessage = message

	buoySource = new VectorSource()
	const buoyLayer = new VectorLayer({
		source: buoySource,
		style: (f) => {
			return new Style({
				image: new Icon({
					src: buoyIcon,
					scale: 0.06,
				}),
				text: new Text({
					text: f.get('no'),
					fill: new Fill({
						color: 'white',
					}),
					font: '12px 微软雅黑',
					offsetY: 30,
					backgroundFill: new Fill({
						color: 'rgba(59, 56, 79,0.8)',
					}),
					textAlign: 'center',
					textBaseline: 'middle',
				}),
			})
		},
	})
	buoyLayer.set('name', 'buoy')
	MapUtility.instance().MapControl?.addLayer(buoyLayer)
	MapUtility.instance().MapControl?.on('singleclick', (e) => {
		var features = MapUtility.instance().MapControl?.getFeaturesAtPixel(e.pixel, {
			hitTolerance: 1,
			layerFilter: (layer) => {
				return layer.get('name') == 'buoy'
			},
		})
		if (features!.length > 0) {
			currentBuoy.value = {
				no: features![0].get('no'),
				lat: features![0].get('lat'),
				lng: features![0].get('lng'),
			}
			Bus.$emit('showWaterBuoyModal')
			return
			Service.post({
				url: 'testData/buoyData',
			}).then((res) => {
				console.log(res)

				currentBuoy.value!.param = res.data.info
			})
			buoyParamVisible.value = true
		}
	})
}

let pointWaterInfo = reactive({
	charger: 'XXX',
	street: '滩子口镇滩子口街',
	type: 'AQI',
	value: '',
	collectTime: '2022-10-25 10:00:00',
	locationStr: 'E106.647916  N29.024436',
	location: [0, 0],
})
let chuangzhi_waterbaseLayer
async function initMap() {
	await MapUtility.instance().InitMap('map')
	await MapUtility.instance().addShade(true)
	// MapUtility.instance().addTianditu('img')
	// MapUtility.instance().addXyzLayer(
	// 	'https://tiles.qxsjcloud.com/services/qijiang22/tiles/{z}/{x}/{y}.png'
	// )
	// MapUtility.instance().regionLineColor = 'transparent'
	// await MapUtility.instance().addRegion()
	// await MapUtility.instance().addSaroundRegion()
	// await MapUtility.instance().addShade()
	// await MapUtility.instance().addWaterResLayers()
	await MapUtility.instance().addRiverSection()
	chuangzhi_waterbaseLayer = MapUtility.instance().addWmsLayer({
		host,
		// styles: 'Base_foshan_202205',
		layerName: 'Base_foshan_202205',
		index: 2,
	})
	// layersStore.mapType = 1
	await layersStore.SelectLayer(layersStore.waterLayers, 'CODMn')
	//
	MapUtility.instance().MapControl?.on('pointermove', (e) => {
		const hit = MapUtility.instance().MapControl?.hasFeatureAtPixel(e.pixel, {
			layerFilter: (layer) => {
				return layer.get('name') == 'section' || layer.get('name') == 'buoy'
			},
		})
		MapUtility.instance().MapControl!.getTargetElement().style.cursor = hit ? 'pointer' : ''
	})
	//
	MapUtility.instance().MapControl?.on('singleclick', (e) => {
		var features = MapUtility.instance().MapControl?.getFeaturesAtPixel(e.pixel, {
			hitTolerance: 1,
			layerFilter: (layer) => {
				return layer.get('name') == 'section'
			},
		})

		if (features!.length > 0 && features![0].get('type')) {
			console.log(features![0])

			Bus.$emit('showWaterMonitoringModal', features![0].get('id'))
		}
	})

	initBuoy()
	console.log(MapUtility.instance().MapControl?.getLayers())
}

const layerTipVisibility = ref(false)
let layerTip: Overlay
function showLayerTip(position: Coordinate) {
	// layerTipText.value = tipText
	layerTipVisibility.value = true
	if (layerTip) {
		layerTip.setPosition(position)
	} else {
		let txtDiv = document.getElementById('layer-tip-div')

		layerTip = new Overlay({
			id: 'overlay',
			position: position, //默认空
			positioning: 'bottom-center',
			element: txtDiv!, //绑定上面添加的元素
			// stopEvent: false,
			offset: [0, -5], //图片偏移量
		})
		MapUtility.instance().MapControl?.addOverlay(layerTip)
	}
}
//
async function refreshPop(street: string, location: number[]) {
	let layers
	if (storeCommon.isShp && !layersStore.currentAirNode?.tiffLayer) {
		await Service.post({
			url: '/waterRequest/waterTiffLayer',
			data: {
				paramType: layersStore.currentAirNode?.key,
				time: '2022-08-01',
			},
		}).then((data) => {
			layers = data.data.info.tiff.layer
		})
	} else {
		layers = layersStore.currentAirNode?.layerName
	}
	Service.post({
		url: '/atmosphere/getFeatureInfo',
		data: {
			lng: location[0],
			lat: location[1],
			layers,
		},
	}).then((res) => {
		if (res.data.info.value != '0.0000' || street != '--') {
			pointWaterInfo.locationStr = `E${location[0].toFixed(6)}  N${location[1].toFixed(6)}`
			pointWaterInfo.location = location
			pointWaterInfo.type = layersStore.currentAirNode!.name

			pointWaterInfo.value = myWaterStore.getValueStr(
				layersStore.currentAirNode?.key!,
				res.data.info.value
			)
			pointWaterInfo.street = street
			pointWaterInfo.collectTime = CommonUtil.DateTimeFormat(
				layersStore.currentAirNode?.collectTime!
			)
			showLayerTip(location)
		} else {
			layerTipVisibility.value = false
		}
	})
}
onMounted(() => {
	initMap()
})
onUnmounted(() => {
	layersStore.$reset()
	socket?.close()
})
watch(
	() => storeCommon.isShp,
	() => {
		if (layersStore.currentAirNode?.active) {
			layersStore.SelectLayer(layersStore.waterLayers, layersStore.currentAirNode?.key!)
		}
	}
)
watch(
	() => layersStore.currentAirNode?.key,
	() => {
		//
		if (layerTipVisibility.value) {
			refreshPop(pointWaterInfo.street, pointWaterInfo.location)
		}
	}
)
const list1 = ['CHLA', 'Cyanobacteria', 'Turb', 'CDOM', 'DOC', 'Color']
const list2 = ['CHLA', 'Suspended', 'Transparency']
const list3 = ['CODMn', 'DO', 'NH3N', 'pH', 'TP', 'TN', 'Turb']
let waterBaseLayer
watch(
	() => myWaterStore.searchTime,
	(newValue) => {
		if (newValue == '2022-04-08') {
			setLayerParamList(list2)
		} else if (newValue == '2022-04-09') {
			setLayerParamList(list1)
		} else {
			setLayerParamList(list3)
		}

		layersStore.SelectLayer(layersStore.waterLayers, layersStore.currentAirNode?.key!)
		setBaseLayer(newValue)
	}
)

const setBaseLayer = (searchTime: string) => {
	const local = searchTime == '2022-04-08' || searchTime == '2022-04-09'
	if (local) {
		if (!waterBaseLayer) {
			waterBaseLayer = MapUtility.instance().addXyzLayer(
				'https://tiles.qxsjcloud.com/services/foshanshi21_22/tiles/{z}/{x}/{y}.png',
				2
			)
		}
	}
	waterBaseLayer.setVisible(local)
	chuangzhi_waterbaseLayer.setVisible(!local)
}

const setLayerParamList = (list: string[]) => {
	layersStore.waterLayers.forEach((l) => {
		l.hide = list.indexOf(l.key) < 0
	})
}
</script>

<style lang="scss" scoped>
#map {
	height: 100vh;
	width: 100vw;
	background-color: rgb(0, 25, 46);
}

.layer-tip {
	max-width: 300px;
	height: 50%;
	background-color: rgb(42, 42, 42);
	color: white;
	padding: 15px;
	border-radius: 10px;
	font-size: 16px;

	div {
		display: flex;
		flex-direction: row-reverse;
	}

	// position: absolute;
	// right: 10px;
	// bottom: 10px;
	z-index: 9999;
}

.layer-tip::after {
	content: ' ';
	position: absolute;
	right: 100%;
	/* 提示工具底部 */
	top: 20%;
	margin-left: -10px;
	border-width: 10px;
	border-style: solid;
	border-color: transparent rgba(42, 42, 42, 1) transparent transparent;
}
.pop {
	color: rgba(255, 255, 255, 0.626);
	// width: 147px;
	// height: 100px;
	background-image: url('@/assets/images/pop.png');
	background-size: 100% 100%;
	position: relative;
	.content {
		font-size: 0.7rem;
		padding: 10px 20px 35px 20px;
		display: flex;
		flex-direction: column;
		span {
			margin-top: 9px;
		}
		h3 {
			color: white;
			font-size: 0.8rem;
			margin-bottom: 5px;
		}
	}
	.close {
		position: absolute;
		right: 0;
		top: 0;
		:hover {
			color: yellow;
			cursor: 'hand';
		}
		width: 25px;
		text-align: center;
	}
	.close:hover {
		color: yellow;
		cursor: pointer;
	}
}

.buoy-param {
	// height: 300px;
	// width: 200px;
	background-color: #08224b;
	color: rgba(255, 255, 255, 0.862);
	font-family: '微软雅黑';
	font-size: 18px;
	padding: 20px 30px 30px 30px;
	border-radius: 10px;
	span {
		display: block;
	}
	h2 {
		font-size: 24px;
		font-family: '黑体';
		font-weight: bold;
		color: rgb(240, 240, 162);
		margin-bottom: 10px;
	}
	h1 {
		display: inline;
		color: rgb(255, 195, 91);
		font-size: 20px;
		font-weight: bold;
		font-style: italic;
		margin-right: 10px;
	}
}
.close {
	width: 25px;
	z-index: 9999;
	position: absolute;
	top: 0px;
	right: 10px;
	font-size: 25px;
	// color: yellow;
}
.close:hover {
	color: rgb(59, 56, 79);
	cursor: pointer;
}
</style>
