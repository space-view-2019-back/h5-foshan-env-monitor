<template>
	<div class="map-box">
		<div id="map" class="box"></div>
		<div id="layer-tip-div" v-show="layerTipVisibility">
			<div class="pop">
				<div class="content" v-show="popContentVisible">
					<span>所属范围：{{ changedRangeInfo.street }}</span>
					<!-- <span
						>变化描述：从<span class="span-from-to">{{ changedRangeInfo.from }}</span
						>到<span class="span-from-to">{{ changedRangeInfo.to }}</span></span
					> -->
					<span>变化类型：{{ changedRangeInfo.type }}</span>
					<span>变化面积：{{ changedRangeInfo.area }}</span>
					<!-- <span>时间范围：{{ changedRangeInfo.timeRange }}</span> -->
				</div>
				<div class="close" @click="layerTipVisibility = false">×</div>
				<div class="loading" v-show="!popContentVisible">加载中……</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import { Feature, Map, Overlay } from 'ol'
import { Coordinate } from 'ol/coordinate'
import Bus from '@/utils/eventbus'
import { timeStore } from '@/store/modules/time'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { reactive } from 'vue'
import { Layer } from 'ol/layer'
import { swipeStroe } from '@/store/modules/swipeOption'
import { MultiPolygon, Point } from 'ol/geom'
import Service from '@/service'
import { GeoJSON } from 'ol/format'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { Fill, Stroke, Style } from 'ol/style'
import { getArea } from 'ol/sphere'
import { changesLayerList } from '@/views/ecology/hooks/const'
import { timeList } from '@/views/ecology/hooks/const'

const layersStore = MapLayersStore()
const clockSotre = timeStore()
const mySwipeStore = swipeStroe()
const popContentVisible = ref(true)
let map: Map | undefined
let l2020: Layer
let l2022: Layer
let changedRangeInfo = reactive({
	street: '',
	from: '',
	to: '',
	timeRange: '',
	area: '',
	type: '',
})

async function initMap() {
	await MapUtility.instance().InitMap('map')
	await MapUtility.instance().addShade()
	//
	map = MapUtility.instance().MapControl
	//图层顺序：天地图影像->高分二影像->行政区划->周边行政区划->遮罩->默认大气指数(AQI)->微站
	// MapUtility.instance().addTianditu('img')

	// MapUtility.instance().regionLineColor = 'rgba(76,242,218,0.3)'
	// await MapUtility.instance().addRegion()
	// await MapUtility.instance().addSaroundRegion()
	// await MapUtility.instance().addShade()
	// await MapUtility.instance().addChangedRes()
	// Bus.$emit('loadEnvLayers')
	// addChangesLayer()

	// new VectorLayer({
	// 	source: new VectorSource({
	// 		// features,
	// 		url: '/changes/industry.json',
	// 		format: new GeoJSON(),
	// 	}),
	// 	style: new Style({
	// 		fill: new Fill({
	// 			color: 'transparent',
	// 		}),
	// 		stroke: new Stroke({
	// 			color: 'rgba(42,54,121,0.8)',
	// 			width: 1,
	// 		}),
	// 	}),
	// })
	// map?.addLayer(layer)
	const layerFilter = (layer: any) => {
		return layer.get('name') == 'change' || layer.get('name') == 'picture'
	}
	map?.on('pointermove', (e) => {
		const hit = map?.hasFeatureAtPixel(e.pixel, {
			layerFilter: changesLayerFilter,
		})
		map!.getTargetElement().style.cursor = hit ? 'pointer' : ''
	})
	const changesLayerFilter = (layer: any) => {
		return (
			changesLayerList.findIndex((p) => {
				return p.name === layer.get('name')
			}) > -1
		)
	}
	function getFilter(layerName: string) {
		const clickLayerFilter = (layer: any) => {
			return layer.get('name') == layerName
		}
		return clickLayerFilter
	}
	//点击拾取变化图层
	map?.on('singleclick', (e) => {
		//实拍数据勾选时，拾取或新增实拍数据
		if (layersStore.isPicLayerChecked) {
			const hit = map?.hasFeatureAtPixel(e.pixel, {
				layerFilter: getFilter('picture'),
			})
			if (hit) {
				const features = map?.getFeaturesAtPixel(e.pixel, {
					hitTolerance: 1,
					layerFilter: getFilter('picture'),
				})
				const fet = features![0]
				Bus.$emit('showPictureDialog', fet)
			} else {
				layerTipVisibility.value = false
				Bus.$emit(
					'showPictureDialog',
					new Feature(new Point(map?.getCoordinateFromPixel(e.pixel)!))
				)
			}
		}
		//实拍数据未勾选时，拾取变化检测对象，并弹出冒泡
		else {
			const hit = map?.hasFeatureAtPixel(e.pixel, {
				layerFilter: changesLayerFilter,
			})
			if (hit) {
				map?.forEachFeatureAtPixel(e.pixel, (fet, layer) => {
					if (
						changesLayerList.findIndex((p) => {
							return p.name === layer.get('name')
						}) > -1
					) {
						changedRangeInfo.street = fet.get('SSZJ')
						changedRangeInfo.type = layer.get('nameCN')
						changedRangeInfo.area = fet.get('Area') + '㎡'
						// changedRangeInfo.timeRange = fet.get('ZQ')
						showLayerTip(map?.getCoordinateFromPixel(e.pixel)!)
					}
				})
			} else {
				layerTipVisibility.value = false
			}
		}
	})
	Bus.$emit('loadSelect')
	Bus.$emit('selectHistory', timeList[timeList.length - 1].label)

	MapUtility.instance().MapControl?.on('moveend', (e) => {
		const zoom = e.map.getView().getZoom()!
		if (zoom < 11.6) {
			Bus.$emit('setPVCeilingStrokeWidth', 0.5)
		} else if (zoom >= 11.6 && zoom < 14.4) {
			Bus.$emit('setPVCeilingStrokeWidth', 0.8)
		} else if (zoom >= 14.4 && zoom < 16.2) {
			Bus.$emit('setPVCeilingStrokeWidth', 1.2)
		} else if (zoom >= 16.2) {
			Bus.$emit('setPVCeilingStrokeWidth', 1.8)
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
const addChangesLayer = () => {
	changesLayerList.forEach((element) => {
		Service.get({
			baseURL: '',
			url: element.url,
		}).then((res) => {
			// console.log(res)
			const features = new GeoJSON().readFeatures(res.data)
			// console.log(features)
			const layer = new VectorLayer({
				source: new VectorSource({
					features,
				}),
				style: new Style({
					fill: new Fill({
						color: 'transparent',
					}),
					stroke: new Stroke({
						color: element.color,
						width: 2,
					}),
				}),
			})
			layer.set('name', element.name)
			layer.set('nameCN', element.nameCN)
			map?.addLayer(layer)
		})
	})
}
onMounted(initMap)
onUnmounted(() => {
	layersStore.$reset()
})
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
#layer-tip-div {
	display: flex;
}
.loading {
	margin: auto;
}
.pop {
	color: rgba(255, 255, 255, 0.626);
	// width: 258px;
	// height: 180px;
	background-image: url('@/assets/images/pop.png');
	background-size: 100% 100%;
	position: relative;
	display: flex;
	.content {
		display: flex;
		flex-direction: column;
		margin: 22.5px;
		margin-top: 16px;
		span {
			margin-top: 9px;
		}
		.span-from-to {
			margin: 0 5px;
			color: rgb(255, 255, 255);
			font-style: italic;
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
