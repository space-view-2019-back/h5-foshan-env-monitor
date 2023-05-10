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
	await MapUtility.instance().addShade()
}

onMounted(initMap)
</script>

<style lang="scss" scoped>
#map {
	height: 100vh;
	width: 100vw;
	background-color: rgb(0, 25, 46);
}
</style>
