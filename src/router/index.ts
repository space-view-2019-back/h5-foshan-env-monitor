import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'
import { getToken } from '@/utils/auth/index'

const routes: Array<RouteRecordRaw> = [
	{
		path: '/',
		name: 'app',
		component: () => import('@/views/app/index.vue'),
	},
	{
		path: '/air',
		name: 'air',
		component: () => import('@/views/app/index.vue'),
	},
	{
		path: '/settlement',
		name: 'settlement',
		component: () => import('@/views/settlement/index.vue'),
	},
	{
		path: '/water',
		name: 'water',
		component: () => import('@/views/waterEnv/index.vue'),
	},
	{
		path: '/ecology',
		name: 'ecology',
		component: () => import('@/views/ecology/index.vue'),
	},
	{
		path: '/PV',
		name: 'PV',
		component: () => import('@/views/ecology/index.vue'),
	},
	{
		path: '/map',
		name: 'map',
		component: () => import('@/views/app/components/Map.vue'),
	},
	{
		path: '/GEP',
		name: 'GEP',
		component: () => import('@/views/GEP/index.vue'),
	},
	{
		path: '/industrialPark',
		name: 'IndustrialPark',
		component: () => import('@/views/industrialPark/index.vue'),
	},
	{
		path: '/nanhai',
		name: 'Nanhai',
		component: () => import('@/views/nanhai/index.vue'),
	},
	{
		path: '/blackWater',
		name: 'BlackWater',
		component: () => import('@/views/blackWater/index.vue'),
	},
]

const router = createRouter({
	history: createWebHashHistory(),
	routes,
})

router.beforeEach((to, from, next) => {
	next()
})

export default router
