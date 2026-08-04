<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 1. 情侣共享空间管理 -->
			<view class="setting-section-card glass-card">
				<view class="card-title">💞 情侣共享衣橱</view>
				
				<!-- 情况 A：未绑定 -->
				<view v-if="!isBound" class="bind-box">
					<view class="my-code-row">
						<text class="code-label">我的共享码：</text>
						<text class="code-num">{{ state.shareCode }}</text>
						<text class="btn-copy" @tap="copyShareCode">复制</text>
					</view>
					<view class="divider"></view>
					<view class="bind-input-row">
						<input 
							class="bind-input" 
							type="text" 
							v-model="partnerCode" 
							placeholder="输入伴侣的共享码" 
							placeholder-style="color:#C2B8B2" 
						/>
						<button class="btn-bind" @tap="bindPartner">绑定</button>
					</view>
					<text class="bind-tip">绑定后，你们可以随时查看并装扮对方的衣橱哦～</text>
				</view>

				<!-- 情况 B：已绑定 -->
				<view v-else class="bound-box">
					<view class="avatars-row">
						<image class="user-avatar" :src="currentCharacter.avatar" mode="aspectFill"></image>
						<text class="heart-icon">❤️</text>
						<image class="user-avatar" :src="partnerInfo.avatar" mode="aspectFill"></image>
					</view>
					<view class="bound-info">
						<text class="bound-text">已与伴侣「{{ partnerInfo.name }}」成功连接空间</text>
						<text class="btn-unbind" @tap="unbindPartner">解除绑定</text>
					</view>
				</view>
			</view>

			<!-- 2. 洗衣提醒参数设置 -->
			<view class="setting-section-card glass-card">
				<view class="card-title">🧺 洗衣提醒偏好</view>
				<view class="setting-item">
					<view class="setting-label-row">
						<text class="setting-label">脏衣篓件数上限：</text>
						<text class="setting-val">{{ state.laundryConfig.maxDirtyCount }} 件</text>
					</view>
					<slider 
						class="setting-slider" 
						:value="state.laundryConfig.maxDirtyCount" 
						min="2" 
						max="10" 
						activeColor="#8B7E74" 
						backgroundColor="#EAE5E1"
						block-color="#8B7E74"
						block-size="20"
						@change="onMaxCountChange"
					/>
				</view>
				<view class="setting-item">
					<view class="setting-label-row">
						<text class="setting-label">最长未洗天数：</text>
						<text class="setting-val">{{ state.laundryConfig.dirtyDaysThreshold }} 天</text>
					</view>
					<slider 
						class="setting-slider" 
						:value="state.laundryConfig.dirtyDaysThreshold" 
						min="2" 
						max="10" 
						activeColor="#8B7E74" 
						backgroundColor="#EAE5E1"
						block-color="#8B7E74"
						block-size="20"
						@change="onMaxDaysChange"
					/>
				</view>
			</view>

			<!-- 3. 心愿单（还需要买什么） -->
			<view class="wishlist-section">
				<view class="section-header">
					<text class="section-title">心愿单 · 还想买什么</text>
					<view class="btn-wish-add" @tap="showWishDrawer = true">+ 许愿新衣服</view>
				</view>

				<view v-if="getters.currentWishlist.length > 0" class="wish-list">
					<view 
						v-for="item in getters.currentWishlist" 
						:key="item.id"
						class="wish-card"
						@longpress="confirmDeleteWish(item)"
					>
						<image class="wish-img" :src="item.imageUrl" mode="aspectFill"></image>
						<view class="wish-info">
							<text class="wish-name">{{ item.name }}</text>
							<text class="wish-tag">{{ item.category }} · 适合{{ item.season }}季</text>
							<view class="wish-bottom">
								<text class="wish-price">￥{{ item.price }}</text>
								<button class="btn-buy" @tap="buyWishItem(item)">买下了</button>
							</view>
						</view>
					</view>
				</view>
				
				<view v-else class="empty-state">
					<text class="empty-emoji">💸</text>
					<text class="empty-title">没有待买心愿</text>
					<text class="empty-desc">想为未来的自己添置什么好物？点击右上角许愿吧～</text>
				</view>
			</view>
		</view>

		<!-- 本地子弹窗组件 -->
		<add-wish-drawer :show="showWishDrawer" @close="showWishDrawer = false" @success="onWishSuccess"></add-wish-drawer>

		<!-- 全局自定义 TabBar -->
		<custom-tab-bar activeTab="mine"></custom-tab-bar>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import store from '@/store/index.js';
import CustomNavBar from '@/components/custom-nav-bar.vue';
import CustomTabBar from '@/components/custom-tab-bar.vue';
import AddWishDrawer from './components/add-wish-drawer.vue';

const { state, getters, actions } = store;

const contentPaddingTop = ref(64);
const partnerCode = ref('');
const showWishDrawer = ref(false);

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

const currentCharacter = computed(() => getters.currentCharacter);

const isBound = ref(false);
const partnerInfo = computed(() => {
	if (state.currentCharacterId === 'char_1') {
		return state.characters.find(c => c.id === 'char_2') || { name: '小衣(伴侣)', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' };
	}
	return state.characters.find(c => c.id === 'char_1') || { name: '小拾(我)', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' };
});

const copyShareCode = () => {
	uni.setClipboardData({
		data: state.shareCode,
		success: () => {
			uni.showToast({ title: '已复制共享码', icon: 'success' });
		}
	});
};

const bindPartner = () => {
	if (!partnerCode.value.trim()) {
		uni.showToast({ title: '请输入伴侣的共享码', icon: 'none' });
		return;
	}
	isBound.value = true;
	uni.showToast({
		title: '配对成功，空间已互通！',
		icon: 'success'
	});
};

const unbindPartner = () => {
	uni.showModal({
		title: '解除绑定',
		content: '确定要与伴侣解除空间绑定吗？解除后仍可切换人物管理，但不再显示共享空间卡片。',
		success: (res) => {
			if (res.confirm) {
				isBound.value = false;
				partnerCode.value = '';
				uni.showToast({ title: '已解绑', icon: 'none' });
			}
		}
	});
};

const onMaxCountChange = (e) => {
	actions.updateLaundryConfig({ maxDirtyCount: e.detail.value });
};

const onMaxDaysChange = (e) => {
	actions.updateLaundryConfig({ dirtyDaysThreshold: e.detail.value });
};

const buyWishItem = (item) => {
	uni.showModal({
		title: '买下了',
		content: `恭喜购入！系统将自动在衣橱中为您收纳一件崭新的「${item.name}」，并从心愿单删除。`,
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
		content: `确定从清单中移除「${item.name}」吗？`,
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
	padding-bottom: 180rpx;
}

.tab-content {
	padding: 30rpx;
}

.setting-section-card {
	padding: 30rpx;
	border-radius: 28rpx;
	margin-bottom: 30rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.card-title {
	font-size: 28rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 24rpx;
}

.bind-box {
	display: flex;
	flex-direction: column;
}

.my-code-row {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.code-label {
	font-size: 24rpx;
	color: var(--text-muted);
}

.code-num {
	font-size: 32rpx;
	font-weight: 800;
	color: var(--primary-color);
	letter-spacing: 2rpx;
	margin-left: 10rpx;
	flex: 1;
}

.btn-copy {
	font-size: 22rpx;
	color: var(--primary-color);
	font-weight: 700;
	padding: 6rpx 20rpx;
	background-color: var(--bg-color);
	border-radius: 10rpx;
}

.divider {
	height: 1px;
	background-color: rgba(139, 126, 116, 0.08);
	margin-bottom: 20rpx;
}

.bind-input-row {
	display: flex;
	gap: 16rpx;
	margin-bottom: 16rpx;
}

.bind-input {
	flex: 1;
	height: 80rpx;
	background-color: var(--bg-color);
	border-radius: 18rpx;
	padding: 0 24rpx;
	font-size: 26rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.btn-bind {
	width: 140rpx;
	height: 80rpx;
	background-color: var(--primary-color);
	color: #FFFFFF;
	font-size: 26rpx;
	font-weight: 700;
	border-radius: 18rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border: none;
}

.bind-tip {
	font-size: 18rpx;
	color: var(--text-light);
}

.bound-box {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 10rpx 0;
}

.avatars-row {
	display: flex;
	align-items: center;
	gap: 20rpx;
	margin-bottom: 20rpx;
}

.user-avatar {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	border: 4rpx solid var(--primary-light);
	background-color: var(--bg-color);
}

.heart-icon {
	font-size: 36rpx;
	animation: scaleIn 0.8s ease-in-out infinite alternate;
}

.bound-info {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.bound-text {
	font-size: 24rpx;
	color: var(--text-dark);
	font-weight: 600;
	margin-bottom: 10rpx;
}

.btn-unbind {
	font-size: 20rpx;
	color: var(--text-light);
	text-decoration: underline;
}

.setting-item {
	margin-bottom: 24rpx;
}

.setting-item:last-child {
	margin-bottom: 0;
}

.setting-label-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 10rpx;
}

.setting-label {
	font-size: 24rpx;
	color: var(--text-muted);
	font-weight: 500;
}

.setting-val {
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.setting-slider {
	margin: 0;
	padding: 10rpx 0;
}

/* 心愿单列表 */
.wishlist-section {
	margin-top: 40rpx;
}

.section-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.section-title {
	font-size: 32rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.btn-wish-add {
	font-size: 24rpx;
	color: var(--primary-color);
	font-weight: 700;
	background-color: var(--card-bg);
	border: 1px solid rgba(139, 126, 116, 0.1);
	padding: 10rpx 24rpx;
	border-radius: 30rpx;
}

.wish-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.wish-card {
	background-color: var(--card-bg);
	border-radius: 28rpx;
	padding: 16rpx;
	display: flex;
	box-shadow: 0 6rpx 20rpx rgba(139, 126, 116, 0.02);
	border: 1px solid rgba(139, 126, 116, 0.05);
	align-items: center;
}

.wish-img {
	width: 140rpx;
	height: 140rpx;
	border-radius: 18rpx;
	background-color: var(--bg-color);
	flex-shrink: 0;
}

.wish-info {
	margin-left: 24rpx;
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	height: 140rpx;
}

.wish-name {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--text-dark);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 320rpx;
}

.wish-tag {
	font-size: 18rpx;
	color: var(--text-light);
}

.wish-bottom {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.wish-price {
	font-size: 28rpx;
	font-weight: 800;
	color: var(--primary-color);
}

.btn-buy {
	width: 120rpx;
	height: 52rpx;
	background-color: var(--primary-color);
	color: #FFFFFF;
	font-size: 22rpx;
	border-radius: 14rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border: none;
	padding: 0;
	margin: 0;
}

/* 空白页 */
.empty-state {
	padding: 140rpx 40rpx;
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
</style>
