<template>
	<div class="GEP">
		<Header title="佛山市生态遥感监测一张图" index="AQI" :value="59" />
		<CurrentWeather />
		<Map />
		<Toolbar />
		<Status />
	</div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import Header from '@/components/header.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import Map from './components/Map.vue'
import Toolbar from './components/Toolbar.vue'
import Status from './components/Status.vue'
</script>

<style lang="scss" scoped></style>
