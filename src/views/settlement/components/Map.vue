<template>
	<div class="map-box">
		<div id="map" class="box"></div>
		<ToolbarRight @changeVisible="changeVisible" :active="active" />
	</div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import ToolbarRight from './ToolbarRight.vue'

async function initMap() {
	await MapUtility.instance().InitMap('map')
	await MapUtility.instance().addShade(true)

	const tileNames = [
		'foshan:ps_hb1',
		'foshan:ssq_ps_s',
		'foshan:ssq_ps_x',
		'foshan:nhq_ps_s',
		'foshan:nhq_ps_x',
		'foshan:sdq_ps_s',
		'foshan:sdq_ps_x',
		'foshan:gmq_ps',
	]
	tileNames.forEach((name) => {
		const layer = MapUtility.instance().addWmsLayer({
			host: 'http://116.205.233.38:8080/geoserver/foshan/wms',
			layerName: name,
			index: 1,
		})
		layer.set('name', 'bianxing')
	})

	const bounds = [112.3891, 22.60347, 113.2484, 23.68494]
	const map = MapUtility.instance().MapControl
	map?.getView().fit(bounds)

	/**
	 * 点击事件
	 */
	// map?.on('singleclick', (e: MapBrowserEvent<any>) => {
	// 	const resolution = map?.getView().getResolution()
	// 	const url = layers[0].getSource().getFeatureInfoUrl(e.coordinate, resolution, 'EPSG:4326', {
	// 		INFO_FORMAT: 'application/json',
	// 		QUERY_LAYERS: layers[0].getSource().getParams().LAYERS,
	// 	})

	// 	if (url) {
	// 		console.log(url)
	// 		Service.get({
	// 			url,
	// 			baseURL: '',
	// 		}).then((res) => {
	// 			console.log(res)
	// 		})
	// 	}
	// })
}

const active = ref(true)
const changeVisible = () => {
	active.value = !active.value
	const map = MapUtility.instance().MapControl
	map!.getLayers().forEach((layer) => {
		if (layer?.get('name') === 'bianxing') {
			layer.setVisible(active.value)
		}
	})
}

onMounted(() => {
	initMap()
})
</script>

<style lang="scss" scoped>
#map {
	height: 100vh;
	width: 100vw;
	background-color: rgb(0, 25, 46);
}
</style>
