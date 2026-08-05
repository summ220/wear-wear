<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 头部 Tab 切换 -->
			<view class="wardrobe-tabs-header">
				<view 
					class="tab-btn" 
					:class="{ active: currentWardrobeTab === 'closet' }"
					@tap="currentWardrobeTab = 'closet'"
				>
					👕 在库单品
				</view>
				<view 
					class="tab-btn" 
					:class="{ active: currentWardrobeTab === 'wish' }"
					@tap="currentWardrobeTab = 'wish'"
				>
					💫 我的心愿
				</view>
			</view>

			<!-- TAB 1: 在库衣橱单品 -->
			<view v-if="currentWardrobeTab === 'closet'" class="closet-tab-content animate-fade">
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
						@longpress="manageClothingItem(item)"
					>
						<image class="cloth-img" :src="item.imageUrl" mode="aspectFill"></image>
						
						<!-- 脏衣篓状态角标 -->
						<view v-if="item.status === '脏衣篓'" class="status-badge badge-dirty">脏衣</view>
						
						<view class="cloth-meta">
							<text class="cloth-name">{{ item.name }}</text>
							<view class="cloth-bottom">
								<view class="cloth-tags-col">
									<text class="cloth-season">{{ item.season }}季 · {{ item.category }}</text>
									<text class="cloth-wear-tag">穿 {{ getters.clothingWearCounts[item.id] || 0 }}次 · {{ getClothingCpwText(item) }}</text>
								</view>
								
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
			</view>

			<!-- TAB 2: 我的心愿单 -->
			<view v-if="currentWardrobeTab === 'wish'" class="wishlist-tab-content animate-fade">
				<view v-if="getters.currentWishlist.length > 0" class="wish-grid">
					<view 
						v-for="item in getters.currentWishlist" 
						:key="item.id"
						class="wish-card"
						@longpress="confirmDeleteWish(item)"
					>
						<image class="wish-img" :src="item.imageUrl" mode="aspectFill"></image>
						<view class="wish-meta">
							<text class="wish-name">{{ item.name }}</text>
							<text class="wish-season">{{ item.category }} · 适合{{ item.season }}季</text>
							<view class="wish-bottom">
								<text class="wish-price">￥{{ item.price }}</text>
								<view class="btn-buy-wish animate-scale" @tap="buyWishItem(item)">买下了 🛍️</view>
							</view>
						</view>
					</view>
				</view>

				<!-- 空白状态 -->
				<view v-else class="empty-state">
					<text class="empty-emoji">💫</text>
					<text class="empty-title">心愿单空空如也</text>
					<text class="empty-desc">有什么未来想入手的宝藏单品？点击右下角悬浮按钮许个愿吧～</text>
				</view>
			</view>

			<!-- 3. 原生拖拽悬浮区域与按钮 -->
			<movable-area class="movable-area-wrapper">
				<movable-view 
					class="movable-view-btn" 
					direction="all" 
					:x="movableX" 
					:y="movableY"
					@tap="currentWardrobeTab === 'closet' ? showAddDrawer = true : showWishDrawer = true"
				>
					<view class="float-add-btn animate-scale">
						<text class="add-icon">+</text>
					</view>
				</movable-view>
			</movable-area>
		</view>

		<!-- 本地在库衣橱新增抽屉 -->
		<add-clothing-drawer 
			:show="showAddDrawer" 
			:defaultCategory="currentCategory" 
			:defaultSeason="currentSeason"
			:editId="editClothingId"
			@close="closeAddDrawer" 
			@success="onAddSuccess"
		></add-clothing-drawer>

		<!-- 本地心愿单新增抽屉 -->
		<add-wish-drawer 
			:show="showWishDrawer" 
			@close="showWishDrawer = false" 
			@success="onWishSuccess"
		></add-wish-drawer>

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
import AddWishDrawer from '../mine/components/add-wish-drawer.vue';

const { state, getters, actions } = store;

const contentPaddingTop = ref(64);
const showAddDrawer = ref(false);
const editClothingId = ref('');

const currentWardrobeTab = ref('closet'); // 'closet' | 'wish'
const showWishDrawer = ref(false);

const movableX = ref(300);
const movableY = ref(550);

const categories = ['全部', '外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居'];
const seasons = ['全部', '春', '夏', '秋', '冬', '四季'];

const currentCategory = ref('全部');
const currentSeason = ref('全部');

const closeAddDrawer = () => {
	showAddDrawer.value = false;
	editClothingId.value = '';
};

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
	
	// 初始化可拖拽悬浮球的位置在右下角
	movableX.value = sysInfo.windowWidth - 75; // 避开屏幕右侧边缘
	movableY.value = sysInfo.windowHeight - 265; // 避开底部 TabBar 的高度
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
	const newStatus = item.status === '在库' ? '脏衣篓' : '在库';
	actions.updateClothingStatus(item.id, newStatus);
};

// 获取单品性价比（次均穿着成本）
const getClothingCpwText = (item) => {
	const count = getters.clothingWearCounts[item.id] || 0;
	const price = Number(item.price) || 0;
	if (price === 0) return '￥--';
	if (count === 0) return `￥${price}/次`;
	return `￥${(price / count).toFixed(1)}/次`;
};

// 长按单品打开综合管理菜单
const manageClothingItem = (item) => {
	const count = getters.clothingWearCounts[item.id] || 0;
	const price = Number(item.price) || 0;
	
	// #ifdef MP-WEIXIN
	uni.vibrateShort({ type: 'medium' });
	// #endif
	
	uni.showActionSheet({
		itemList: [
			'编辑衣物基础信息 (图片/名称/大类) ✏️',
			`修改/补录价格 (当前: ${price > 0 ? '￥' + price : '未录入'})`,
			item.status === '在库' ? '丢入脏衣篓 🧺' : '收回干净在库 👕',
			'删除这件衣服 🗑️'
		],
		success: (res) => {
			if (res.tapIndex === 0) {
				// 编辑基础信息
				editClothingId.value = item.id;
				showAddDrawer.value = true;
			} else if (res.tapIndex === 1) {
				// 弹出模态框编辑价格
				uni.showModal({
					title: '补录/修改买入价格',
					placeholderText: '请输入衣服购买价格 (元)',
					editable: true,
					content: price > 0 ? String(price) : '',
					success: (modalRes) => {
						if (modalRes.confirm) {
							const newPrice = Number(modalRes.content);
							if (isNaN(newPrice) || newPrice < 0) {
								uni.showToast({ title: '请输入合法的价格数额', icon: 'none' });
								return;
							}
							actions.updateClothingPrice(item.id, newPrice);
							uni.showToast({ title: '价格已更新～', icon: 'success' });
						}
					}
				});
			} else if (res.tapIndex === 2) {
				// 状态切换
				toggleStatus(item);
			} else if (res.tapIndex === 3) {
				// 删除衣服
				uni.showModal({
					title: '确认删除',
					content: `确认将「${item.name}」永久从您的衣橱移出吗？（累计已穿 ${count} 次，此操作不可逆）`,
					success: (deleteRes) => {
						if (deleteRes.confirm) {
							actions.deleteClothing(item.id);
							uni.showToast({ title: '已移出衣橱', icon: 'none' });
						}
					}
				});
			}
		}
	});
};

const onAddSuccess = () => {
	uni.showToast({ title: '添置成功', icon: 'success' });
};

const buyWishItem = (item) => {
	uni.showModal({
		title: '买下了',
		content: `恭喜购入！系统将自动在衣橱中为您收纳一件新单品「${item.name}」，并从心愿单中移除。`,
		success: (res) => {
			if (res.confirm) {
				actions.buyWish(item.id);
				uni.showToast({ title: '已收纳进衣橱', icon: 'success' });
			}
		}
	});
};

const confirmDeleteWish = (item) => {
	uni.showModal({
		title: '放弃心愿',
		content: `确定从心愿清单中移除「${item.name}」吗？`,
		success: (res) => {
			if (res.confirm) {
				actions.deleteWish(item.id);
				uni.showToast({ title: '已移除', icon: 'none' });
			}
		}
	});
};

const onWishSuccess = () => {
	uni.showToast({ title: '许愿成功，期待实现！', icon: 'success' });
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
	justify-content: space-between;
}

.clothing-card {
	width: 335rpx;
	box-sizing: border-box;
	margin-bottom: 24rpx;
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

.cloth-tags-col {
	display: flex;
	flex-direction: column;
	gap: 4rpx;
	flex: 1;
	overflow: hidden;
}

.cloth-wear-tag {
	font-size: 16rpx;
	color: var(--primary-color);
	font-weight: 700;
	background-color: var(--primary-light);
	padding: 2rpx 8rpx;
	border-radius: 6rpx;
	width: fit-content;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	max-width: 100%;
	box-sizing: border-box;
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

/* 悬浮区域与按钮拖动 */
.movable-area-wrapper {
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
	pointer-events: none; /* 让滑动穿透，不影响衣服列表的常规操作滚动 */
	z-index: 99;
}

.movable-view-btn {
	width: 100rpx;
	height: 100rpx;
	pointer-events: auto; /* 重新恢复悬浮按钮自身的点击与拖动事件 */
}

/* 悬浮球 */
.float-add-btn {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	background-color: var(--primary-color);
	color: #FFFFFF;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 12rpx 28rpx rgba(139, 126, 116, 0.3);
}

.float-add-btn:active {
	transform: scale(0.95);
}

.add-icon {
	font-size: 52rpx;
	font-weight: 300;
	line-height: 1;
}

/* 整合衣橱 Tab 导航样式 */
.wardrobe-tabs-header {
	display: flex;
	background-color: var(--card-bg);
	border-radius: 20rpx;
	padding: 6rpx;
	margin-bottom: 30rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
	box-shadow: 0 4rpx 10rpx rgba(139, 126, 116, 0.01);
}

.wardrobe-tabs-header .tab-btn {
	flex: 1;
	text-align: center;
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-muted);
	padding: 14rpx 0;
	border-radius: 16rpx;
	transition: all 0.2s;
}

.wardrobe-tabs-header .tab-btn.active {
	background-color: var(--bg-color);
	color: var(--text-dark);
	box-shadow: 0 4rpx 12rpx rgba(139, 126, 116, 0.03);
}

/* 心愿单瀑布流网格（双列） */
.wish-grid {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}

.wish-card {
	width: 335rpx;
	box-sizing: border-box;
	margin-bottom: 24rpx;
	background: var(--card-bg);
	border-radius: 28rpx;
	overflow: hidden;
	position: relative;
	box-shadow: 0 6rpx 20rpx rgba(139, 126, 116, 0.02);
	border: 1px solid rgba(139, 126, 116, 0.05);
	transition: all 0.2s;
}

.wish-img {
	width: 100%;
	height: 320rpx;
	background-color: var(--bg-color);
	display: block;
}

.wish-meta {
	padding: 16rpx 20rpx;
}

.wish-name {
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
	margin-bottom: 6rpx;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.wish-season {
	font-size: 18rpx;
	color: var(--text-light);
	display: block;
	margin-bottom: 12rpx;
}

.wish-bottom {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.wish-price {
	font-size: 26rpx;
	font-weight: 800;
	color: var(--primary-color);
}

.btn-buy-wish {
	font-size: 18rpx;
	color: #FFFFFF;
	background-color: var(--primary-color);
	padding: 6rpx 16rpx;
	border-radius: 10rpx;
	font-weight: 700;
}
</style>
