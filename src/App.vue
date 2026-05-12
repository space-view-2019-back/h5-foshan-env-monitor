<template>
	<div>
		<n-message-provider>
			<message-api />
		</n-message-provider>

		<n-dialog-provider>
			<DialogApi />
		</n-dialog-provider>

		<n-config-provider :locale="zhCN" :date-locale="dateZhCN">
			<router-view />
		</n-config-provider>

		<!-- <WebSoken /> -->
	</div>
</template>

<script lang="ts">
import { onBeforeMount, watch } from 'vue'
import MessageApi from '@/components/MessageApi.vue'
import DialogApi from '@/components/DialogApi.vue'
import { NConfigProvider, NMessageProvider, zhCN, dateZhCN, NDialogProvider } from 'naive-ui'
import WebSoken from '@/components/WebSoken.vue'
import { userStore } from '@/store/modules/user'
import { useRouter } from 'vue-router'

export default {
	name: 'App',
	components: {
		NConfigProvider,
		MessageApi,
		NMessageProvider,
		WebSoken,
		NDialogProvider,
		DialogApi,
	},
	setup() {
		const user = userStore()
		const router = useRouter()

		watch(
			() => router.currentRoute.value,
			(n: any) => {
				const hash = location.hash
				if (hash.indexOf('/login') === -1 && !user.userInfo.nickname) {
					// user.getUserInfo()
				}
			},
			{ immediate: true }
		)

		onBeforeMount(async () => {})

		return {
			zhCN,
			dateZhCN,
		}
	},
}
</script>

<style></style>
