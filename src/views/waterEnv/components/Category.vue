<template>
	<div class="category" :class="{ loading: loading }">
		<div class="category-title">
			<div class="box">
				<div class="title">类别</div>
				<div class="info">
					<div class="level" v-if="data">{{ data.wqilevel }}</div>
					<div class="number" v-if="data">{{ data.wqi }}</div>
				</div>
			</div>
		</div>
		<div class="index-all">
			<div class="index">
				<img src="/src/assets/imagesWater/water-info/pH.png" alt="ph" />
				<div>
					<div class="title">pH</div>
					<div class="number" v-if="data">{{ data.ph || '- ' }}</div>
				</div>
			</div>
			<div class="index">
				<img src="/src/assets/imagesWater/water-info/COD.png" alt="CODMn" />
				<div>
					<div class="title">COD</div>
					<div class="number" v-if="data">{{ data.wqilevel || '- ' }}mg/L</div>
				</div>
			</div>
			<div class="index">
				<img src="/src/assets/imagesWater/water-info/COCMn.png" alt="总磷" />
				<div>
					<div class="title">CODMn</div>
					<div class="number" v-if="data">{{ data.tp || '- ' }}mg/L</div>
				</div>
			</div>
			<div class="index">
				<img src="/src/assets/imagesWater/water-info/溶解氧.png" alt="溶解氧" />
				<div>
					<div class="title">溶解氧</div>
					<div class="number" v-if="data">{{ data.do || '- ' }}mg/L</div>
				</div>
			</div>
			<div class="index">
				<img src="/src/assets/imagesWater/water-info/NH3N.png" alt="氨氮" />
				<div>
					<div class="title">氨氮</div>
					<div class="number" v-if="data">{{ data.nh3n || '- ' }} mg/L</div>
				</div>
			</div>
			<div class="index">
				<img src="/src/assets/imagesWater/water-info/TP.png" alt="总氮" />
				<div>
					<div class="title">总磷</div>
					<div class="number" v-if="data">{{ data.codmn || '- ' }}mg/L</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted } from 'vue'
import { getWaterSiteSzjz } from '@/api/waterEnv/index'
import { getWaterSiteSzjzModal } from '@/api/waterEnv/modal/basicModal'
import { waterStore } from '@/store/modules/water'
import { waterInfo } from '../hooks/const'

const water = waterStore()

const data = ref<getWaterSiteSzjzModal>()
onMounted(() => {
	getData()
})

const loading = ref(false)
const getData = async () => {
	loading.value = true
	const query = {
		station: water.waterParam.label.replaceAll('监测点', ''),
		time: water.searchTime,
	}
	// const res = await getWaterSiteSzjz(query)
	data.value = waterInfo[0] || {}
	loading.value = false
}

watch([() => water.waterParam.label, () => water.searchTime], () => {
	getData()
})
</script>

<style lang="scss" scoped>
.category-title {
	padding: 0 13px;
	.box {
		display: flex;
		align-items: center;
		margin-bottom: 4px;
		height: 40px;
		border-bottom: 1px solid #0e2d45;
		.info {
			display: flex;
			flex: 1;
			justify-content: space-between;
		}
	}

	.title {
		margin-right: 24px;
		margin-left: 20px;
		color: #fff;
		font-size: 17px;
		font-weight: bold;
	}

	.level {
		margin-right: 120px;
		font-size: 28.28px;
		font-weight: 700;
		color: #ffc300;
	}

	.number {
		font-size: 28.28px;
		font-weight: 700;
		color: #ffc300;
	}
}

.index-all {
	display: flex;
	flex-wrap: wrap;
	color: #fff;

	.index {
		display: flex;
		width: 33.3333%;
		margin-bottom: 26px;
		img {
			height: 50px;
			transform: scale(1.2);
		}

		.title {
			font-size: 17.68px;
			font-weight: 700;
			height: 26px;
			line-height: 26px;
		}

		.number {
			font-size: 12px;
			line-height: 18px;
			color: #ffc300;
		}
	}
}
</style>
