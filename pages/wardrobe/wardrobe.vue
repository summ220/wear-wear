<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 1. 二级滑轨和筛选区 -->
			<view class="filter-box">
				<!-- 一级：品类滑轨 -->
				<scroll-view scroll-x class="category-scroll" :show-scrollbar="false">
					<view class="category-list">
						<view 
							v-for="cat in categories" 
							:key="cat"
							class="category-item"
							:class="{ active: currentCategory === cat }"
							@tap="currentCategory = cat"
						>
							{{ cat }}
						</view>
					</view>
				</scroll-view>

				<!-- 二级：季节选择胶囊 -->
				<view class="season-pill-row">
					<view 
						v-for="sea in seasons" 
						:key="sea"
						class="season-pill"
						:class="{ active: currentSeason === sea }"
						@tap="currentSeason = sea"
					>
						{{ sea }}
					</view>
				</view>
			</view>

			<!-- 2. 衣物瀑布流网格 -->
			<view v-if="filteredClothings.length > 0" class="clothing-grid">
				<view 
					v-for="item in filteredClothings" 
					:key="item.id"
					class="clothing-card"
					@longpress="confirmDelete(item)"
				>
					<image class="cloth-img" :src="item.imageUrl" mode="aspectFill"></image>
					
					<!-- 脏衣篓状态角标 -->
					<view v-if="item.status === '脏衣篓'" class="status-badge badge-dirty">脏衣</view>
					
					<view class="cloth-meta">
						<text class="cloth-name">{{ item.name }}</text>
						<view class="cloth-bottom">
							<text class="cloth-season">{{ item.season }}季 · {{ item.category }}</text>
							
							<!-- 一键脏衣篓状态切换 -->
							<view 
								class="btn-status-toggle"
								:class="{ 'in-dirty': item.status === '脏衣篓' }"
								@tap.stop="toggleStatus(item)"
							>
								{{ item.status === '在库' ? '🧺' : '归库' }}
							</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 空白状态 -->
			<view v-else class="empty-state">
				<text class="empty-emoji">👗</text>
				<text class="empty-title">衣橱空空如也</text>
				<text class="empty-desc">该筛选下没有衣物，点击右下角悬浮球添置新衣吧～</text>
			</view>

			<!-- 3. 新建悬浮按钮 -->
			<view class="float-add-btn animate-scale" @tap="showAddDrawer = true">
				<text class="add-icon">+</text>
			</view>
		</view>

		<!-- 本地子弹窗组件 -->
		<add-clothing-drawer 
			:show="showAddDrawer" 
			:defaultCategory="currentCategory" 
			:defaultSeason="currentSeason"
			@close="showAddDrawer = false" 
			@success="onAddSuccess"
		></add-clothing-drawer>

		<!-- 全局自定义 TabBar -->
		<custom-tab-bar activeTab="wardrobe"></custom-tab-bar>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import store from '@/store/index.js';
import CustomNavBar from '@/components/custom-nav-bar.vue';
import CustomTabBar from '@/components/custom-tab-bar.vue';
import AddClothingDrawer from './components/add-clothing-drawer.vue';

const { state, getters, actions } = store;

const contentPaddingTop = ref(64);
const showAddDrawer = ref(false);

const categories = ['全部', '外套', '上装', '下装', '鞋履', '配饰'];
const seasons = ['全部', '春', '夏', '秋', '冬', '四季'];

const currentCategory = ref('全部');
const currentSeason = ref('全部');

onShow(() => {
	uni.hideTabBar({ animation: false });
});

onMounted(() => {
	const sysInfo = uni.getSystemInfoSync();
	const statusBarHeight = sysInfo.statusBarHeight || 20;
	// #ifdef MP-WEIXIN
	const menuButton = uni.getMenuButtonBoundingClientRect();
	contentPaddingTop.value = menuButton.bottom + (menuButton.top - statusBarHeight);
	// #endif
	// #ifndef MP-WEIXIN
	contentPaddingTop.value = statusBarHeight + 44;
	// #endif
});

const filteredClothings = computed(() => {
	let list = getters.currentClothings;
	if (currentCategory.value !== '全部') {
		list = list.filter(item => item.category === currentCategory.value);
	}
	if (currentSeason.value !== '全部') {
		list = list.filter(item => item.season === currentSeason.value || item.season === '四季');
	}
	return list;
});

const toggleStatus = (item) => {
	// #ifdef MP-WEIXIN
	uni.vibrateShort({ type: 'light' });
	// #endif
	actions.toggleClothingStatus(item.id);
};

const confirmDelete = (item) => {
	uni.showModal({
		title: '丢弃衣服',
		content: `确认将「${item.name}」移出您的衣橱吗？此操作无法撤销。`,
		success: (res) => {
			if (res.confirm) {
				actions.deleteClothing(item.id);
				uni.showToast({ title: '已移出衣橱', icon: 'none' });
			}
		}
	});
};

const onAddSuccess = () => {
	uni.showToast({ title: '添置成功', icon: 'success' });
};
</script>

<style scoped>
.app-container {
	min-height: 100vh;
	background-color: var(--bg-color);
	padding-bottom: 220rpx;
}

.tab-content {
	padding: 30rpx;
}

/* 筛选区 */
.filter-box {
	margin-bottom: 30rpx;
}

.category-scroll {
	width: 100%;
	white-space: nowrap;
	margin-bottom: 20rpx;
}

.category-list {
	display: flex;
	gap: 16rpx;
	padding: 4rpx 0;
}

.category-item {
	display: inline-block;
	padding: 14rpx 36rpx;
	background-color: var(--card-bg);
	border-radius: 20rpx;
	font-size: 24rpx;
	color: var(--text-muted);
	font-weight: 700;
	border: 1px solid rgba(139, 126, 116, 0.05);
	transition: all 0.2s;
}

.category-item.active {
	background-color: var(--primary-color);
	color: #FFFFFF;
	box-shadow: 0 8rpx 16rpx rgba(139, 126, 116, 0.15);
	transform: translateY(-2rpx);
}

.season-pill-row {
	display: flex;
	background-color: rgba(139, 126, 116, 0.04);
	padding: 6rpx;
	border-radius: 18rpx;
}

.season-pill {
	flex: 1;
	font-size: 22rpx;
	text-align: center;
	padding: 12rpx 0;
	border-radius: 14rpx;
	color: var(--text-muted);
	font-weight: 700;
	transition: all 0.2s;
}

.season-pill.active {
	background-color: var(--card-bg);
	color: var(--text-dark);
	box-shadow: 0 4rpx 10rpx rgba(139, 126, 116, 0.05);
}

/* 网格瀑布流 */
.clothing-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 20rpx;
}

.clothing-card {
	width: calc(50% - 10rpx);
	background: var(--card-bg);
	border-radius: 28rpx;
	overflow: hidden;
	position: relative;
	box-shadow: 0 6rpx 20rpx rgba(139, 126, 116, 0.02);
	border: 1px solid rgba(139, 126, 116, 0.05);
	transition: all 0.2s;
}

.clothing-card:active {
	transform: scale(0.98);
}

.cloth-img {
	width: 100%;
	height: 320rpx;
	background-color: var(--bg-color);
}

.status-badge {
	position: absolute;
	top: 16rpx;
	left: 16rpx;
	padding: 6rpx 14rpx;
	border-radius: 10rpx;
	font-size: 18rpx;
	font-weight: 700;
}

.badge-dirty {
	background-color: var(--status-dirty-bg);
	color: var(--status-dirty);
}

.cloth-meta {
	padding: 16rpx 20rpx;
}

.cloth-name {
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
	margin-bottom: 6rpx;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.cloth-bottom {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.cloth-season {
	font-size: 18rpx;
	color: var(--text-light);
}

.btn-status-toggle {
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	background-color: var(--bg-color);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
}

.btn-status-toggle.in-dirty {
	background-color: var(--status-dirty-bg);
	font-size: 16rpx;
	font-weight: bold;
	color: var(--status-dirty);
}

/* 空白页 */
.empty-state {
	padding: 160rpx 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	text-align: center;
}

.empty-emoji {
	font-size: 100rpx;
	margin-bottom: 30rpx;
}

.empty-title {
	font-size: 30rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 12rpx;
}

.empty-desc {
	font-size: 22rpx;
	color: var(--text-light);
	line-height: 1.4;
}

/* 悬浮球 */
.float-add-btn {
	position: fixed;
	right: 40rpx;
	bottom: calc(180rpx + env(safe-area-inset-bottom));
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	background-color: var(--primary-color);
	color: #FFFFFF;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 12rpx 28rpx rgba(139, 126, 116, 0.3);
	z-index: 99;
}

.float-add-btn:active {
	transform: scale(0.95);
}

.add-icon {
	font-size: 52rpx;
	font-weight: 300;
	line-height: 1;
}
</style>
