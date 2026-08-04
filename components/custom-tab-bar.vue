<template>
	<view class="custom-tabbar glass-card">
		<view 
			v-for="tab in tabList" 
			:key="tab.id"
			class="tabbar-item"
			:class="{ active: activeTab === tab.id }"
			@tap="switchTab(tab)"
		>
			<view class="tab-icon-box">
				<text class="tab-icon">{{ tab.icon }}</text>
			</view>
			<text class="tab-text">{{ tab.text }}</text>
			<view class="active-dot"></view>
		</view>
	</view>
</template>

<script setup>
import { defineProps } from 'vue';

const props = defineProps({
	activeTab: {
		type: String,
		required: true
	}
});

const tabList = [
	{ id: 'today', text: '今日', icon: '🏡', url: '/pages/index/index' },
	{ id: 'wardrobe', text: '衣橱', icon: '👕', url: '/pages/wardrobe/wardrobe' },
	{ id: 'outfit', text: '搭配', icon: '✨', url: '/pages/outfit/outfit' },
	{ id: 'mine', text: '我的', icon: '☕', url: '/pages/mine/mine' }
];

const switchTab = (tab) => {
	if (props.activeTab === tab.id) return;
	
	// #ifdef MP-WEIXIN
	uni.vibrateShort({ type: 'light' });
	// #endif
	
	uni.switchTab({
		url: tab.url
	});
};
</script>

<style scoped>
.custom-tabbar {
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 130rpx;
	padding-bottom: constant(safe-area-inset-bottom);
	padding-bottom: env(safe-area-inset-bottom);
	display: flex;
	justify-content: space-around;
	align-items: center;
	z-index: 999;
	border-radius: 40rpx 40rpx 0 0;
	border-top: 1px solid rgba(139, 126, 116, 0.08);
}

.tabbar-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	flex: 1;
	height: 100%;
	position: relative;
	transition: all 0.2s;
}

.tab-icon-box {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 52rpx;
	transition: all 0.2s;
}

.tab-icon {
	font-size: 40rpx;
	transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.tab-text {
	font-size: 20rpx;
	color: var(--text-light);
	font-weight: 700;
	margin-top: 4rpx;
	transition: color 0.2s;
}

.active-dot {
	width: 8rpx;
	height: 8rpx;
	border-radius: 50%;
	background-color: var(--primary-color);
	position: absolute;
	bottom: 12rpx;
	opacity: 0;
	transform: scale(0);
	transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 激活状态交互效果 */
.tabbar-item.active .tab-icon {
	transform: translateY(-8rpx) scale(1.15);
}

.tabbar-item.active .tab-text {
	color: var(--primary-color);
	font-weight: 800;
}

.tabbar-item.active .active-dot {
	opacity: 1;
	transform: scale(1);
	bottom: 12rpx;
}
</style>
