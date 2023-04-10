<template>
	<div id="map-container"></div>
</template>
<script lang="ts" setup>
import CesiumMapUtil from '@/utils/CesiumUtil'
import 'cesium/Build/Cesium/Widgets/widgets.css'
import { onMounted } from 'vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { terrainUrl } from '@/service/request/config'
const layersStore = MapLayersStore()
function init() {
	CesiumMapUtil.instance().Init('map-container')
	// const qjGaofen2ImageUrl = 'https://tiles.qxsjcloud.com/services/qijiang22/tiles/{z}/{x}/{y}.png'
	// CesiumMapUtil.instance().addXyzLayer(qjGaofen2ImageUrl)
	CesiumMapUtil.instance().addRegion()
	// CesiumMapUtil.instance().loadVectorRegion()
	CesiumMapUtil.instance().setTerrain(terrainUrl)
}
onMounted(init)
</script>
<style scoped>
#map-container {
	height: 100vh;
	width: 100vw;
	background-color: darkgrey;
	color: #4cf2d9fe;
}
</style>
