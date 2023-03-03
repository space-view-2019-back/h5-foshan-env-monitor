<template>
	<div class="home">
		<Header :title="'东莞生态环境“天眼”监控系统'" :hideIndex="true" />
		<CurrentWeather :hideRouter="true" />
		<div class="content">
			<div class="link air" @click="to('air')">
				<div class="label">大气环境</div>
			</div>
			<div class="link water" @click="to('water')">
				<div class="label">水质环境</div>
			</div>
			<div class="link ecology" @click="to('ecology')">
				<div class="label">生态环境</div>
			</div>
		</div>
	</div>
</template>
<script lang="ts" setup>
import router from '@/router/index'
import Header from '@/components/header.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'

const to = (name: string) => {
	router.push(`/${name}`)
}
</script>
<style lang="scss" scoped>
.home {
	position: relative;
	height: 100vh;
	width: 100vw;
	text-align: center;
	display: flex;
	background: url(@/assets/images/home-bg.png) no-repeat;
	background-size: 100% 100%;

	&::after {
		position: absolute;
		top: 52%;
		left: 50%;
		content: '';
		display: inline-block;
		width: 800px;
		height: 780px;
		transform: translate(-50%, -50%);
		background: url(@/assets/images/home-mack.png) no-repeat;
		background-size: 100% 100%;
	}

	.content {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 80%;
		height: 70%;
		z-index: 1;
		transform: translate(-50%, -50%);
		background: url(@/assets/images/home-border.png) no-repeat;
		background-size: 100% 100%;

		display: flex;
		align-items: center;
		justify-content: space-around;
		padding: 0 40px;
		.link {
			position: relative;
			width: 25%;
			height: 66%;
			background: url(@/assets/images/air.png) no-repeat;
			background-size: 100% 100%;
			cursor: pointer;
			.label {
				position: absolute;
				bottom: 20%;
				left: 0;
				width: 100%;
				font-size: 30px;
				color: #fff;
			}
		}

		@media screen and (max-height: 1079px) {
			.link {
				height: 72%;
			}
		}

		.water {
			background-image: url(@/assets/images/water.png);
		}
		.ecology {
			background-image: url(@/assets/images/ecology.png);
		}
	}
}
</style>
