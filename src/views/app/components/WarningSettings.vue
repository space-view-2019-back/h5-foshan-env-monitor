<template>
	<div class="settings" v-if="SystemConfig">
		<div class="settings-item">
			<div class="top">报警站点</div>
			<div class="body scrollbar">
				<div class="select">
					<div class="all item" @click="monitorAll">
						<span
							class="check"
							:class="{ active: monitorList.length === airData.monitorOptions.length }"
						></span>
						全选
					</div>
					<div
						class="item"
						@click="changeMonitorItem(item)"
						v-for="(item, index) in airData.monitorOptions"
						:key="index"
					>
						<span
							class="check"
							:class="{ active: SystemConfig.stationList.includes(item.id) }"
						></span>
						{{ item.label }}
					</div>
				</div>
			</div>
		</div>

		<div class="settings-item">
			<div class="top">报警参数</div>
			<div class="body scrollbar">
				<div class="select">
					<div class="all item" @click="indexAll">
						<span
							class="check"
							:class="{ active: SystemConfig.paramList.length === airData.options.length }"
						></span>
						全选
					</div>
					<div
						class="item"
						@click="changeIndexItem(item)"
						v-for="(item, index) in airData.options"
						:key="index"
					>
						<span
							class="check"
							:class="{ active: SystemConfig.paramList.includes(item.value) }"
						></span>
						{{ item.label }}
					</div>
				</div>
			</div>
		</div>

		<div class="settings-item">
			<div class="top">报警类型</div>
			<div class="body scrollbar">
				<div class="select">
					<div class="all item" @click="SystemConfig.isLive = !SystemConfig.isLive">
						<span class="check" :class="{ active: SystemConfig.isLive }"></span>
						实时
					</div>
					<div class="item input disable">
						<span
							class="check"
							:class="{ active: SystemConfig.delayHour && Number(SystemConfig.delayHour) > 0 }"
						></span>
						预报
						<NInput v-model:value="SystemConfig.delayHour" placeholder="" class="ipt" />
						小时
					</div>


					<div class="all item" @click="SystemConfig.isMobilePush = !SystemConfig.isMobilePush">
						<span class="check" :class="{ active: SystemConfig.isMobilePush }"></span>
						报警短信通知
					</div>

					<div class="user-number-list" :class="{ prohibit: !SystemConfig.isMobilePush }">
						<div v-for="(item, index) in userNumberList" :key="index" class="user-number">
							<span :class="{ error: item.resolves.username === 'error' }">
								<NInput
									v-model:value="item.username"
									@blur="nameCheck(item)"
									placeholder="姓名"
									class="name"
								/>
							</span>

							<span :class="{ error: item.resolves.mobile === 'error' }">
								<NInput
									@blur="numberCheck(item)"
									v-model:value="item.mobile"
									placeholder="手机号"
									class="number"
								/>
							</span>

							<span class="add" @click="addNumber"
								><img src="@/assets/images/add-number.png"
							/></span>
							<span class="subtract" @click="subtractNumber(index)" v-if="index"
								><img src="@/assets/images/subtract-number.png"
							/></span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, Ref, onMounted, watch } from 'vue'
import { NInput } from 'naive-ui'
import { getSystemCfg, updateAtmWarnCfg } from '@/api/atmosphere/index'
import { asyncData } from '@/store/modules/asyncData'

const { airData } = asyncData()

const monitorList = ref<string[]>([])

type Resolves = { username: string; mobile: string }
type UserNumber = { username: string; mobile: string; resolves: Resolves }
const userNumberList = ref<UserNumber[]>([
	{ username: '', mobile: '', resolves: { username: 'pending', mobile: 'pending' } },
])
const reg_tel = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/
const reg_user = /^[\u4e00-\u9fa5]{2,4}$/

// 新增手机号
const addNumber = () => {
	userNumberList.value.push({
		username: '',
		mobile: '',
		resolves: { username: 'pending', mobile: 'pending' },
	})
}

// 删除手机号
const subtractNumber = (index: number) => {
	userNumberList.value.splice(index, 1)
}

// 校验用户名
const nameCheck = (item: UserNumber) => {
	if (reg_user.test(item.username)) {
		item.resolves.username = 'success'
		userNumberListSave(item)
		return
	}
	item.resolves.username = 'error'
}

// 校验手机号
const numberCheck = (item: UserNumber) => {
	if (reg_tel.test(item.mobile)) {
		item.resolves.mobile = 'success'
		userNumberListSave(item)
		return
	}
	item.resolves.mobile = 'error'
}

watch([() => userNumberList.value.length], () => {
	if (userNumberList.value.length < SystemConfig.value.mobileList.length) {
		SystemConfig.value.mobileList = userNumberList.value
	}
})

const userNumberListSave = (item: UserNumber) => {
	const isUpdate = SystemConfig.value.mobileList.find(
		(user) => user.username === item.username && user.mobile === item.mobile
	)

	if (isUpdate || item.resolves.username !== 'success' || item.resolves.mobile !== 'success') {
		return
	}

	
	const mobileList = userNumberList.value
		.map((item) => {
			if (item.resolves.username === 'success' && item.resolves.mobile === 'success') {
				return { username: item.username, mobile: Number(item.mobile) }
			}
			return { username: '', mobile: 0 }
		})
		.filter((item) => item.username)

	SystemConfig.value.mobileList = mobileList
}

// 站点选择
const changeMonitorItem = (data: OptionType) => {
	if (SystemConfig.value.stationList.includes(data.id)) {
		return (SystemConfig.value.stationList = SystemConfig.value.stationList.filter(
			(item) => item !== data.id
		))
	}
	SystemConfig.value.stationList.push(data.id)
}

// 站点全选
const monitorAll = () => {
	if (SystemConfig.value.stationList.length === airData.monitorOptions.length) {
		SystemConfig.value.stationList = []
		return
	}
	SystemConfig.value.stationList = airData.monitorOptions.map((item) => item.id)
}

// 指标选择
const changeIndexItem = (data: OptionType) => {
	if (SystemConfig.value.paramList.includes(data.value)) {
		return (SystemConfig.value.paramList = SystemConfig.value.paramList.filter(
			(item) => item !== data.value
		))
	}
	SystemConfig.value.paramList.push(data.value)
}
// 指标全选
const indexAll = () => {
	if (SystemConfig.value.paramList.length === airData.options.length) {
		SystemConfig.value.paramList = []
		return
	}
	SystemConfig.value.paramList = airData.options.map((item) => item.value)
}

const SystemConfig = ref<{
	stationList: string[]
	paramList: string[]
	isLive: boolean
	delayHour: string
	mobileList: UserNumber[]
	isMobilePush: boolean
}>({
	stationList: [],
	paramList: [],
	isLive: false,
	delayHour: '',
	mobileList: [],
	isMobilePush: true
})

let timer: any
let first = true
watch(
	[() => SystemConfig.value],
	() => {
		if (first) return (first = false)
		clearTimeout(timer)
		timer = setTimeout(() => {
			update()
		}, 500)
	},
	{ deep: true }
)

onMounted(() => {
	getSystemConfig()
})

const getSystemConfig = async () => {
	const res = await getSystemCfg()
	first = true

	const data = JSON.parse(res.data.info)
	if (!data.mobileList) {
		data.mobileList = []
	}
	userNumberList.value = data.mobileList.map((item) => ({
		...item,
		resolves: { username: 'success', mobile: 'success' },
	}))
	SystemConfig.value = data
}

const update = async () => {
	const res = await updateAtmWarnCfg(SystemConfig.value)
	const { success } = res.data
	if (success) {
		getSystemConfig()
		return window.$message.success('更新成功!')
	} else {
		window.$message.error('更新失败!')
	}
	first = false
}
</script>

<style lang="scss" scoped>
.settings {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 25px;
	padding-top: 15px;
	width: 840px;
	min-height: 400px;
	background-color: #0d192c;

	.settings-item {
		width: 235px;
		color: #fff;
		height: 435px;
		.top {
			height: 40px;
			text-align: center;
			line-height: 40px;
			border-top: 2px solid #4df0ff;
			background: linear-gradient(180deg, rgba(24, 58, 80) 0.02%, rgba(51, 153, 204, 0) 99.92%);
		}
	}

	.body {
		margin-top: 10px;
		height: 358px;
		background-color: #142136;
		overflow: auto;
		.select {
			padding: 10px 0;
			padding-left: 10px;
			padding-top: 17px;
			.item {
				display: flex;
				align-items: center;
				margin-bottom: 17px;
				cursor: pointer;
				user-select: none;
			}
			.check {
				display: inline-block;
				margin-right: 10px;
				width: 15px;
				height: 15px;
				background: url(@/assets/images/settings-check.png) no-repeat;
				background-size: contain;
			}
			.active {
				background-image: url(@/assets/images/settings-check-active.png);
				background-position: center;
				background-size: 130% 130%;
			}

			::v-deep(.n-input) {
				width: 50px;
				height: 20px;
				border-radius: 2px;
				border: 1px solid #5b8fad !important;
			}
			::v-deep(.n-input__state-border) {
				display: none;
			}
			::v-deep(.n-input-wrapper) {
				padding: 0 5px;
			}
			::v-deep(input) {
				display: block;
				height: 20px;
				line-height: 20px;
			}
			.disable {
				cursor: no-drop !important;
			}

			.ipt {
				margin: 0 5px;
			}
		}
	}

	.user-number-list {
		.user-number {
			display: flex;
			align-items: center;
			margin-bottom: 5px;
			.name {
				margin-right: 5px;
				text-align: center;
				width: 60px !important;
				height: 25px !important;
			}
			.number {
				text-align: center;
				width: 110px !important;
				height: 25px !important;
			}

			.subtract,
			.add {
				display: flex;
				text-align: center;
				cursor: pointer;

				line-height: 12px;
				width: 12px;
				height: 12px;
				img {
					width: 12px;
				}
			}

			.add {
				margin: 0 5px;
			}
			.subtract {
				padding-top: 5px;
				img {
					width: 12px;
					height: 1px;
				}
			}
		}

		.error {
			::v-deep(.n-input) {
				border: 1px solid #d23755 !important;
			}
		}
	}
}
</style>
