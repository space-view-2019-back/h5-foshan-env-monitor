import { defineStore } from 'pinia'

export const commonStore = defineStore('common', {
	state: () => {
		return {
			center: [112.807, 23.107],
			zoom: 10,
			isShp: true,
		}
	},
})
