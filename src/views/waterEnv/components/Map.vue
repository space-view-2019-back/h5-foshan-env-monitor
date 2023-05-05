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
</template>

<script lang="ts" setup>
import { onUnmounted, onMounted, ref, watch, reactive } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import { Layer } from 'ol/layer'
import { Select } from 'ol/interaction'
import { Style, Fill, Image, Circle, Stroke, Icon } from 'ol/style'
import MicrostationIcon from '@/assets/images/microstation.png'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { Feature, Overlay } from 'ol'
import { Coordinate } from 'ol/coordinate'
import { MapLayersStore } from '@/store/modules/MapLayers'
import Service from '@/service'
import Bus from '@/utils/eventbus'
import { waterStore } from '@/store/modules/water'
import { commonStore } from '@/store/modules/common'
import CommonUtil from '@/utils/common'
import { wmsHost as host } from '@/service/request/config'

const storeCommon = commonStore()
const layersStore = MapLayersStore()
const myWaterStore = waterStore()

let pointWaterInfo = reactive({
	charger: 'XXX',
	street: '滩子口镇滩子口街',
	type: 'AQI',
	value: '',
	collectTime: '2022-10-25 10:00:00',
	locationStr: 'E106.647916  N29.024436',
	location: [0, 0],
})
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
	// await MapUtility.instance().addRiverSection()
	MapUtility.instance().addWmsLayer({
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
				return layer.get('name') == 'section'
			},
		})
		MapUtility.instance().MapControl!.getTargetElement().style.cursor = hit ? 'pointer' : ''
	})
	//
	MapUtility.instance().MapControl?.on('singleclick', (e) => {
		var features = MapUtility.instance().MapControl?.getFeaturesAtPixel(e.pixel, {
			hitTolerance: 1,
			layerFilter: (layer) => {
				return layer.get('name') != 'shade' && layer.get('name') != 'region'
			},
		})

		if (features!.length > 0 && features![0].get('type')) {
			Bus.$emit('curveChart')
			return
		} else {
			const river = features?.length! > 0 ? features![0].get('name') : '--'
			const location = MapUtility.instance().MapControl!.getCoordinateFromPixel(e.pixel)
			refreshPop(river, location)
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
watch(
	() => myWaterStore.searchTime,
	() => {
		layersStore.SelectLayer(layersStore.waterLayers, layersStore.currentAirNode?.key!)
	}
)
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
</style>
