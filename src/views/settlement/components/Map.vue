<template>
	<div class="map-box">
		<div id="map" class="box"></div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'

async function initMap() {
	await MapUtility.instance().InitMap('map')
	await MapUtility.instance().addShade(true)
	const layer = MapUtility.instance().addWmsLayer({
		host: 'http://116.205.233.38:8080/geoserver/foshan/wms',
		layerName: 'foshan:ps_hb1',
		index: 1,
	})
	MapUtility.instance().zoomToPoints(
		[
			[113.112376, 23.071275],
			[113.163611, 22.982303],
			[113.032187, 22.918655],
			[112.968578, 22.979402],
		],
		[150, 150, 50, 100]
	)
	layer.setOpacity(0.85)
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
