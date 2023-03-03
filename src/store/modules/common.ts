import { defineStore } from 'pinia'

export const commonStore = defineStore('common', {
	state: () => {
		return {
			center: [106.5561064, 28.85],
			zoom: 10.4,
			isShp: true,
		}
	},
})
