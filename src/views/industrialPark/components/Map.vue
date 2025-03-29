<template>
	<div class="map-box">
		<div id="map" class="box"></div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import { Map } from 'ol'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { commonStore } from '@/store/modules/common'

const layersStore = MapLayersStore()
const common = commonStore()
let map: Map | undefined

async function initMap() {
	common.center = [112.91687942972035, 23.292758482642373]
	common.zoom = 10.8
	await MapUtility.instance().InitMap('map')
	await MapUtility.instance().addShadeByUrl('./industrialPark.json')
	map = MapUtility.instance().MapControl
}

onMounted(initMap)
onUnmounted(() => {
	layersStore.$reset()
	common.$reset()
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
