<template>
	<div id="map-container"></div>
</template>
<script lang="ts" setup>
import CesiumMapUtil from '@/utils/CesiumUtil'
import 'cesium/Build/Cesium/Widgets/widgets.css'
import { onMounted, watch } from 'vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { terrainUrl } from '@/service/request/config'

const layersStore = MapLayersStore()
const init = () => {
	CesiumMapUtil.instance().Init('map-container')
	CesiumMapUtil.instance().addRegion()
	CesiumMapUtil.instance().setTerrain(terrainUrl)
}
onMounted(init)
watch(
	() => layersStore.showContour,
	(newvalue) => {
		CesiumMapUtil.instance().updateMaterial(newvalue)
	}
)
</script>
<style scoped>
#map-container {
	height: 100vh;
	width: 100vw;
	background-color: darkgrey;
	color: #4cf2d9fe;
}
:deep(.compass) {
	top: unset;
	bottom: 30px;
	right: 21.375rem;
}
</style>
