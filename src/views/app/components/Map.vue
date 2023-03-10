<template>
	<div class="map-box">
		<div id="map" class="box"></div>
		<div id="layer-tip-div" v-show="layerTipVisibility">
			<div class="pop">
				<div class="content" v-show="popContentVisible">
					<span v-if="pointAirInfo.charger !== '---'">负责人：{{ pointAirInfo.charger }}</span>
					<!-- <span>所属街镇：{{ pointAirInfo.street }}</span> -->
					<span>{{ pointAirInfo.type + '指数：' + pointAirInfo.value }}</span>
					<span>采集时间：{{ pointAirInfo.collectTime }}</span>
					<span>经纬度：{{ pointAirInfo.locationStr }}</span>
				</div>
				<div class="close" @click="layerTipVisibility = false">×</div>
				<div class="loading" v-show="!popContentVisible">加载中……</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { Map, MapBrowserEvent, Overlay } from 'ol'
import { Tile as TileLayer } from 'ol/layer'
import { Coordinate } from 'ol/coordinate'
import Bus from '@/utils/eventbus'
import { timeStore } from '@/store/modules/time'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { reactive } from 'vue'
import Service from '@/service'
import { commonStore } from '@/store/modules/common'
import CommonUtil from '@/utils/common'
import { BingMaps, XYZ } from 'ol/source'

const storeCommon = commonStore()
const layersStore = MapLayersStore()
const clockSotre = timeStore()
const microStationVisible = ref(false)
let microStationLayer: VectorLayer<VectorSource>
const pointAirInfoRef = ref(null)
const popContentVisible = ref(true)
let map: Map | undefined
const typesofHotplace = ['PM2_5', 'PM10', 'O3']

let pointAirInfo = reactive({
	charger: '---',
	street: '滩子口镇滩子口街',
	type: 'AQI',
	value: '65',
	collectTime: '2022-10-25 10:00:00',
	locationStr: 'E106.647916  N29.024436',
	location: [0, 0],
})

function setLoading() {
	pointAirInfo.charger = '---'
	pointAirInfo.street = '---'
	pointAirInfo.value = '---'
	pointAirInfo.collectTime = '---'
	pointAirInfo.locationStr = '---'
}

const layerFilter = (layer: any) => {
	return layer.get('name') == 'microstation'
}
MapUtility.instance().airClickFunc = (e: MapBrowserEvent<any>) => {
	const hit = map?.hasFeatureAtPixel(e.pixel, {
		layerFilter,
	})
	if (hit) {
		const features = map?.getFeaturesAtPixel(e.pixel, {
			hitTolerance: 1,
			layerFilter,
		})
		if (features!.length > 0) {
			Bus.$emit('curveChart', { name: features![0].get('name') })
		}
	} else {
		refreshPop(e.coordinate)
	}
}
async function initMap() {
	MapUtility.instance().InitMap('map')
	//
	map = MapUtility.instance().MapControl

	//图层顺序：天地图影像->高分二影像->行政区划->周边行政区划->遮罩->默认大气指数(AQI)->微站
	// MapUtility.instance().addTianditu('img')
	//Bing 影像底图
	// MapUtility.instance().MapControl?.addLayer(
	// 	new TileLayer({
	// 		source: new BingMaps({
	// 			key: 'AhzYGR4UaEPxePcDcG1g8ZpvUV4xoespdD_LydN9oh0S9XAgMfE8jEzrem1WxTxU',
	// 			imagerySet: 'Aerial',
	// 		}),
	// 		preload: Infinity,
	// 	})
	// )
	// MapUtility.instance().addXyzLayer(
	// 	'https://tiles.qxsjcloud.com/services/qijiang22/tiles/{z}/{x}/{y}.png'
	// )
	//ArcGIS
	MapUtility.instance().MapControl?.addLayer(
		new TileLayer({
			source: new XYZ({
				url: '/arcgis/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}',
			}),
		})
	)
	const host = 'http://124.70.208.204/geoserver/w440600/wms'
	MapUtility.instance().addWmsLayer({
		host,
		layerName: 'bound',
		index: 0,
	})
	MapUtility.instance().regionLineColor = 'rgba(76,242,218,0.3)'
	// await MapUtility.instance().addRegion()
	// await MapUtility.instance().addSaroundRegion()
	// await MapUtility.instance().addShade()

	await MapUtility.instance()
		.addMicrostation()
		.then((layer) => {
			microStationLayer = layer
		})
	await layersStore.SelectLayer(layersStore.airLayers, 'AQI')
	//add microstation

	//add monitor

	//
	map?.on('pointermove', (e) => {
		const hit = map?.hasFeatureAtPixel(e.pixel, {
			layerFilter,
		})
		map!.getTargetElement().style.cursor = hit ? 'pointer' : ''
	})

	map?.on('singleclick', MapUtility.instance().airClickFunc)

	const foshanDate = new Date(2022, 11, 29, 19)
	const ds = new Date(2022, 11, 29, 18)
	const de = new Date(2022, 11, 30, 18)
	Bus.$emit('setStartTime', [ds, de])
	Bus.$emit('setCurrentTime', foshanDate.getTime())
	clockSotre.currentDateTime = foshanDate
}

function refreshPop(location: number[]) {
	console.log(window.Cesium.Viewer)

	const resolution = map?.getView().getResolution()
	const url = layersStore.currentAirNode?.layer
		.getSource()
		.getFeatureInfoUrl(location, resolution, 'EPSG:4326', {
			INFO_FORMAT: 'application/json',
			QUERY_LAYERS: layersStore.currentAirNode?.layer.getSource().getParams().layers,
		})
	// setLoading()
	Service.get({
		url,
		baseURL: '',
	}).then((res) => {
		console.log(res)
		if (res.data) {
			if (res.data.features[0].properties.GRAY_INDEX <= 0) {
				return
			}
			showLayerTip(location)
			pointAirInfo.locationStr = `E${location[0].toFixed(6)}  N${location[1].toFixed(6)}`
			pointAirInfo.location = location
			pointAirInfo.type = layersStore.currentAirNode!.name

			pointAirInfo.value = res.data.features[0].properties.GRAY_INDEX.toFixed(2)
			// pointAirInfo.street = res.data.info.region
			pointAirInfo.collectTime = CommonUtil.DateTimeFormat(clockSotre.currentDateTime)
			// popContentVisible.value = true
		} else {
			layerTipVisibility.value = false
		}
	})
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
		map?.addOverlay(layerTip)
	}
}
watch(
	() => clockSotre.currentDateTime,
	async (newValue, oldValue) => {
		if (oldValue.getHours() === newValue.getHours()) {
			return
		}
		layersStore.SelectLayer(layersStore.airLayers, layersStore.currentAirNode?.key!)
		if (layersStore.keyObjectLayers[2].active) {
			MapUtility.instance().MapControl?.removeLayer(toRaw(layersStore.keyObjectLayers[2].layer))
			// MapUtility.instance().MapControl?.once('rendercomplete', async (e) => {
			layersStore.keyObjectLayers[2].layer = await MapUtility.instance().loadWindLayer(
				layersStore.getCurrentTime_UTC()
			)
			// })
		}
		//
		if (layerTipVisibility.value) {
			refreshPop(pointAirInfo.location)
		}
	}
)
watch(
	() => layersStore.currentAirNode?.key,
	() => {
		//
		if (layerTipVisibility.value) {
			refreshPop(pointAirInfo.location)
		}
	}
)
watch(
	() => layersStore.mapType,
	(newValue) => {
		setButtonDisable(newValue == 2)
		if (newValue == 2) {
			if (typesofHotplace.indexOf(layersStore.currentAirNode?.key!) < 0) {
				layersStore.SelectLayer(layersStore.airLayers, 'PM2_5')
				return
			}
		}
		layersStore.SelectLayer(layersStore.airLayers, layersStore.currentAirNode?.key!)
	}
)

const setButtonDisable = (disabled: boolean) => {
	layersStore.airLayers.forEach((element) => {
		element.disabled = disabled && typesofHotplace.indexOf(element.key) < 0
	})
}

watch(
	() => clockSotre.isPlay,
	(newVlalue) => {
		if (!newVlalue) {
			MapUtility.instance().MapControl?.once('rendercomplete', (e) => {
				MapUtility.instance().MapToGIF?.GenerateGIF(layersStore.currentAirNode?.key!)
				// layersStore.GenerateGIF(layersStore.currentAirNode?.key!)
			})
		}
	}
)
watch(
	() => layersStore.is3d,
	() => {
		layersStore.SelectLayer(layersStore.airLayers, layersStore.currentAirNode?.key!)
	}
)

onMounted(initMap)
onUnmounted(() => {
	layersStore.$reset()
})
</script>

<style lang="scss" scoped>
#map {
	height: 100vh;
	width: 100vw;
	background-color: darkgrey;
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
#layer-tip-div {
	display: flex;
}
.loading {
	margin: auto;
}
.pop {
	color: rgba(255, 255, 255, 0.626);
	// width: 258px;
	background-image: url('@/assets/images/pop.png');
	background-size: 100% 100%;
	position: relative;
	display: flex;
	.content {
		display: flex;
		flex-direction: column;
		margin: 20px;
		span {
			display: inline-block;
			height: 34px;
			line-height: 34px;
		}
	}
	.close {
		font-size: 1.5rem;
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
:deep(.ol-tooltip) {
	position: relative;
	background: rgba(0, 0, 0, 0.5);
	border-radius: 4px;
	color: white;
	padding: 4px 8px;
	opacity: 0.7;
	white-space: nowrap;
	font-size: 1.5rem;
	cursor: default;
	user-select: none;
}
:deep(.ol-tooltip-measure) {
	opacity: 1;
	font-weight: bold;
}
:deep(.ol-tooltip-static) {
	background-color: #ffcc33;
	color: black;
	border: 1px solid white;
	font-weight: bold;
}
:deep(.ol-tooltip-measure:before) {
	border-top: 6px solid rgba(0, 0, 0, 0.5);
	border-right: 6px solid transparent;
	border-left: 6px solid transparent;
	content: '';
	position: absolute;
	bottom: -6px;
	margin-left: -7px;
	left: 50%;
}
:deep(.ol-tooltip-static:before) {
	border-top: 6px solid rgba(0, 0, 0, 0.5);
	border-right: 6px solid transparent;
	border-left: 6px solid transparent;
	content: '';
	position: absolute;
	bottom: -6px;
	margin-left: -7px;
	left: 50%;
}
:deep(.ol-tooltip-static:before) {
	border-top-color: #ffcc33;
}
</style>
