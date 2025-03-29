import { Layer } from 'ol/layer'
import { defineStore } from 'pinia'

type currentIndexType = { key: string; label: string }
type Layers = { airStation?: Layer; waterStation?: Layer; waterProtection?: Layer }
interface MapState {
	currentIndex: currentIndexType
	isOpen: boolean
	showImage: boolean
	showEditModal: boolean
	layers: Layers
}

export const industrialParkStore = defineStore('industrialPark', {
	state: (): MapState => {
		return {
			currentIndex: { label: 'WQI', key: 'WQI' },
			isOpen: false,
			showImage: false, // 显示影象
			showEditModal: false,
			layers: {},
		}
	},
	getters: {},
	actions: {
		setCurrentIndex(index: currentIndexType): void {
			this.currentIndex = index
		},
		setOpen(open: boolean) {
			this.isOpen = open
		},
		setShowImage(show: boolean) {
			this.showImage = show
		},
		setShowEditModal(show: boolean) {
			this.showEditModal = show
		},
	},
})
