<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 1. 共享空间与洗衣配置整合面板 -->
			<view class="setting-section-card glass-card">
				<view class="card-title-row">
					<view class="card-title">💞 共享空间与配置</view>
					<view class="btn-config-toggle-laundry" @tap="showLaundryConfig = !showLaundryConfig">
						⚙️ {{ showLaundryConfig ? '收起配置' : '配置偏好' }}
					</view>
				</view>
				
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
					<text class="bind-tip">绑定后，你们可以随时查看并装扮对方 of 衣橱哦～</text>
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

				<!-- 洗衣提醒配置区域（独立展示，不受绑定关系影响） -->
				<view class="laundry-config-section">
					<!-- 提示简报 -->
					<view class="laundry-brief-bar animate-fade" v-if="!showLaundryConfig">
						🧺 洗衣提醒：脏衣满 {{ state.laundryConfig.maxDirtyCount }}件 或 闲置超 {{ state.laundryConfig.dirtyDaysThreshold }}天
					</view>

					<!-- 折叠的步进配置区 -->
					<view class="laundry-config-expand animate-fade" v-if="showLaundryConfig">
						<view class="setting-item flex-stepper">
							<text class="setting-label">脏衣件数上限：</text>
							<view class="stepper-box">
								<view class="stepper-btn" @tap="adjustMaxCount(-1)">-</view>
								<input 
									class="stepper-input" 
									type="number" 
									:value="state.laundryConfig.maxDirtyCount" 
									@blur="validateMaxCount" 
								/>
								<text class="stepper-unit">件</text>
								<view class="stepper-btn" @tap="adjustMaxCount(1)">+</view>
							</view>
						</view>
						<view class="setting-item flex-stepper">
							<text class="setting-label">最长未洗天数：</text>
							<view class="stepper-box">
								<view class="stepper-btn" @tap="adjustMaxDays(-1)">-</view>
								<input 
									class="stepper-input" 
									type="number" 
									:value="state.laundryConfig.dirtyDaysThreshold" 
									@blur="validateMaxDays" 
								/>
								<text class="stepper-unit">天</text>
								<view class="stepper-btn" @tap="adjustMaxDays(1)">+</view>
							</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 2. 衣橱数据实验室 (聚合品类统计、CPW理财及断舍离) -->
			<view class="setting-section-card glass-card">
				<!-- 卡片头部 Tab 切页 -->
				<view class="dashboard-tabs-header">
					<view 
						class="tab-btn" 
						:class="{ active: currentDataTab === 'stats' }"
						@tap="currentDataTab = 'stats'"
					>
						📊 品类统计
					</view>
					<view 
						class="tab-btn" 
						:class="{ active: currentDataTab === 'finance' }"
						@tap="currentDataTab = 'finance'"
					>
						💰 性价比理财
					</view>
				</view>
				
				<!-- TAB 1: 📊 品类统计 -->
				<view class="tab-view-content animate-fade" v-if="currentDataTab === 'stats'">
					<view class="card-title-row" style="margin-top: 10rpx;">
						<view class="card-title">当前衣橱分布</view>
						<view class="btn-config-dashboard" @tap="showConfigDashboard = !showConfigDashboard">
							⚙️ {{ showConfigDashboard ? '收起配置' : '配置品类' }}
						</view>
					</view>

					<!-- 看板显示品类自定义配置面板 -->
					<view class="dashboard-config-panel animate-fade" v-if="showConfigDashboard">
						<text class="config-desc">勾选您要在下方看板统计中展示的衣物分类：</text>
						<view class="config-tag-list">
							<view 
								v-for="cat in allCategories" 
								:key="cat"
								class="config-tag-item"
								:class="{ active: state.dashboardCategories.includes(cat) }"
								@tap="toggleDashboardCategory(cat)"
							>
								{{ cat }}
							</view>
						</view>
					</view>

					<view class="stat-grid">
						<view class="stat-item">
							<text class="stat-num">{{ statData.total }}</text>
							<text class="stat-label">总单品</text>
						</view>
						<view class="stat-item">
							<text class="stat-num clean">{{ statData.clean }}</text>
							<text class="stat-label">在库干净</text>
						</view>
						<view class="stat-item">
							<text class="stat-num dirty">{{ statData.dirty }}</text>
							<text class="stat-label">待洗脏衣</text>
						</view>
						<view class="stat-item">
							<text class="stat-num punch">{{ statData.punchCount }}</text>
							<text class="stat-label">累计打卡</text>
						</view>
					</view>
					
					<view class="category-progress-list">
						<view 
							v-for="cat in statData.categories" 
							:key="cat.name" 
							class="progress-item animate-fade"
						>
							<view class="progress-info">
								<text class="progress-name">{{ cat.name }}</text>
								<text class="progress-count">{{ cat.count }}件 ({{ cat.percent }}%)</text>
							</view>
							<view class="progress-track">
								<view class="progress-bar" :style="{ width: cat.percent + '%', backgroundColor: cat.color }"></view>
							</view>
						</view>
					</view>
				</view>
				
				<!-- TAB 2: 💰 性价比理财 -->
				<view class="tab-view-content animate-fade" v-if="currentDataTab === 'finance'">
					<view class="card-title-row" style="margin-top: 10rpx; margin-bottom: 24rpx;">
						<view class="card-title">理财性价比分析</view>
						<text class="total-spend-tag">累计投入 ￥{{ cpwData.totalSpend }}</text>
					</view>

					<!-- 性价比 Top 3 -->
					<view class="cpw-sub-section">
						<view class="cpw-sub-title">👑 性价比之王 (单次穿着成本最低)</view>
						<view v-if="cpwData.topValuable.length > 0" class="cpw-list">
							<view 
								v-for="(item, idx) in cpwData.topValuable" 
								:key="item.id"
								class="cpw-item animate-fade"
							>
								<view class="cpw-item-rank">{{ idx + 1 }}</view>
								<image class="cpw-item-img" :src="item.imageUrl" mode="aspectFill"></image>
								<view class="cpw-item-info">
									<text class="cpw-item-name">{{ item.name }}</text>
									<text class="cpw-item-meta">价格 ￥{{ item.price }} · 已穿 {{ item.wearCount }} 次</text>
								</view>
								<view class="cpw-item-score">
									<text class="cpw-score-num">￥{{ item.cpw }}</text>
									<text class="cpw-score-label">/次</text>
								</view>
							</view>
						</view>
						<view v-else class="cpw-empty-tip">
							暂无性价比数据，请在衣橱页面长按单品卡片录入价格，并在出行前多多打卡哦～
						</view>
					</view>

					<!-- 吃灰冷宫断舍离 -->
					<view class="cpw-sub-section" style="margin-top: 30rpx;">
						<view class="cpw-sub-title">❄️ 压箱底冷宫 (买入超30天从未穿过)</view>
						<view v-if="cpwData.coldClothings.length > 0" class="cold-list-scroll">
							<scroll-view scroll-x="true" class="cold-scroll-view">
								<view class="cold-list-row">
									<view 
										v-for="item in cpwData.coldClothings" 
										:key="item.id"
										class="cold-card animate-fade"
										@tap="promptDeclutter(item)"
									>
										<image class="cold-img" :src="item.imageUrl" mode="aspectFill"></image>
										<text class="cold-name">{{ item.name }}</text>
										<text class="cold-days">闲置 {{ item.days }} 天</text>
										<view class="btn-declutter-action">断舍离 🗑️</view>
									</view>
								</view>
							</scroll-view>
						</view>
						<view v-else class="cpw-empty-tip font-success">
							太棒了！您的衣服出镜率很高，没有超过30天未穿的吃灰单品 💖
						</view>
					</view>
				</view>
			</view>
		</view>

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
const showLaundryConfig = ref(false);
const currentDataTab = ref('stats'); // 'stats' | 'finance'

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

const statData = computed(() => {
	const currentClothings = getters.currentClothings || [];
	const total = currentClothings.length;
	const clean = currentClothings.filter(c => c.status === '在库').length;
	const dirty = currentClothings.filter(c => c.status === '脏衣篓').length;
	const punchCount = getters.currentRecords.length;
	
	const allCats = ['外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居'];
	const categories = allCats
		.filter(cat => state.dashboardCategories.includes(cat))
		.map(cat => {
			const count = currentClothings.filter(c => c.category === cat).length;
			const percent = total > 0 ? Math.round((count / total) * 100) : 0;
			const idx = allCats.indexOf(cat);
			const colors = ['#8B7E74', '#A2968E', '#BBAEA6', '#C2B8B2', '#D3C3B9', '#8C968A', '#9CA49A', '#B6BEB4', '#CAD2C9'];
			return {
				name: cat,
				count,
				percent,
				color: colors[idx] || '#8B7E74'
			};
		});
	
	return {
		total,
		clean,
		dirty,
		punchCount,
		categories
	};
});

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

// 看板自定义配置面板相关 JS
const showConfigDashboard = ref(false);
const allCategories = ['外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居'];

const toggleDashboardCategory = (cat) => {
	let list = [...state.dashboardCategories];
	const index = list.indexOf(cat);
	if (index > -1) {
		if (list.length <= 1) {
			uni.showToast({ title: '请至少保留一个品类哦', icon: 'none' });
			return;
		}
		list.splice(index, 1);
	} else {
		list.push(cat);
	}
	actions.updateDashboardCategories(list);
};

// 洗衣提醒偏好步进器调整（取消最多10件/天的硬限制，支持完全自定义）
const adjustMaxCount = (step) => {
	const current = Number(state.laundryConfig.maxDirtyCount) || 3;
	const newVal = Math.max(1, current + step);
	actions.updateLaundryConfig({ maxDirtyCount: newVal });
};

const adjustMaxDays = (step) => {
	const current = Number(state.laundryConfig.dirtyDaysThreshold) || 3;
	const newVal = Math.max(1, current + step);
	actions.updateLaundryConfig({ dirtyDaysThreshold: newVal });
};

// 输入框手动输入失去焦点后的值校验
const validateMaxCount = (e) => {
	let val = parseInt(e.detail.value);
	if (isNaN(val) || val < 1) {
		val = 3;
	}
	actions.updateLaundryConfig({ maxDirtyCount: val });
};

const validateMaxDays = (e) => {
	let val = parseInt(e.detail.value);
	if (isNaN(val) || val < 1) {
		val = 3;
	}
	actions.updateLaundryConfig({ dirtyDaysThreshold: val });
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

// CPW性价比分析数据源
const cpwData = computed(() => getters.cpwAnalysis);

// 断舍离冷宫处理弹窗
const promptDeclutter = (item) => {
	uni.showActionSheet({
		itemList: ['移出衣橱 (彻底删除) 🗑️', '安排今天穿 (去打卡打卡) 🏃', '暂不处理'],
		success: (res) => {
			if (res.tapIndex === 0) {
				uni.showModal({
					title: '确认断舍离',
					content: `确认将「${item.name}」彻底移出衣橱吗？闲置单品断舍离有助于保持衣柜清爽哦。`,
					success: (confirmRes) => {
						if (confirmRes.confirm) {
							actions.deleteClothing(item.id);
							uni.showToast({ title: '已断舍离移出', icon: 'none' });
						}
					}
				});
			} else if (res.tapIndex === 1) {
				uni.switchTab({
					url: '/pages/index/index',
					success: () => {
						uni.showToast({ title: '去首页点击今日日程打卡吧～', icon: 'none', duration: 2500 });
					}
				});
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
	padding-bottom: 220rpx;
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

/* 洗衣简报与折叠配置 */
.laundry-brief-bar {
	font-size: 20rpx;
	color: var(--text-muted);
	background-color: var(--bg-color);
	padding: 12rpx 20rpx;
	border-radius: 14rpx;
	margin-top: 10rpx;
	text-align: center;
	border: 1px solid rgba(139, 126, 116, 0.05);
	font-weight: 500;
}

.btn-config-toggle-laundry {
	font-size: 20rpx;
	color: var(--primary-color);
	font-weight: bold;
	background-color: rgba(139, 126, 116, 0.06);
	padding: 6rpx 16rpx;
	border-radius: 12rpx;
}

.laundry-config-expand {
	margin-top: 24rpx;
	padding-top: 24rpx;
	border-top: 1px dashed rgba(139, 126, 116, 0.15);
}

/* 整合数据看版 Tab 导航样式 */
.dashboard-tabs-header {
	display: flex;
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 6rpx;
	margin-bottom: 24rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.dashboard-tabs-header .tab-btn {
	flex: 1;
	text-align: center;
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-muted);
	padding: 14rpx 0;
	border-radius: 16rpx;
	transition: all 0.2s;
}

.dashboard-tabs-header .tab-btn.active {
	background-color: var(--card-bg);
	color: var(--text-dark);
	box-shadow: 0 4rpx 12rpx rgba(139, 126, 116, 0.05);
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

/* 自定义步进器样式 */
.flex-stepper {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 30rpx;
}

.stepper-box {
	display: flex;
	align-items: center;
	background-color: var(--bg-color);
	border: 1px solid rgba(139, 126, 116, 0.15);
	border-radius: 18rpx;
	padding: 4rpx;
	overflow: hidden;
}

.stepper-btn {
	width: 54rpx;
	height: 54rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	font-weight: bold;
	color: var(--text-muted);
	background-color: var(--card-bg);
	border-radius: 14rpx;
	box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.02);
	transition: background-color 0.2s;
}

.stepper-btn:active {
	background-color: rgba(139, 126, 116, 0.05);
}

.stepper-input {
	width: 80rpx;
	height: 54rpx;
	text-align: center;
	font-size: 24rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.stepper-unit {
	font-size: 20rpx;
	color: var(--text-light);
	margin-right: 12rpx;
	font-weight: 500;
}

/* 看板标题及品类配置面板 */
.card-title-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.card-title-row .card-title {
	margin-bottom: 0;
}

.btn-config-dashboard {
	font-size: 20rpx;
	color: var(--primary-color);
	font-weight: bold;
	background-color: rgba(139, 126, 116, 0.06);
	padding: 6rpx 16rpx;
	border-radius: 12rpx;
}

.dashboard-config-panel {
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 20rpx;
	margin-bottom: 24rpx;
	border: 1px dashed rgba(139, 126, 116, 0.15);
}

.config-desc {
	font-size: 18rpx;
	color: var(--text-light);
	margin-bottom: 16rpx;
	display: block;
}

.config-tag-list {
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}

.config-tag-item {
	font-size: 20rpx;
	color: var(--text-muted);
	background-color: var(--card-bg);
	padding: 8rpx 20rpx;
	border-radius: 24rpx;
	border: 1px solid rgba(139, 126, 116, 0.08);
	transition: all 0.2s;
}

.config-tag-item.active {
	color: var(--text-dark);
	background-color: var(--primary-light);
	border-color: var(--primary-color);
	font-weight: bold;
}

/* 看板样式 */
.stat-grid {
	display: flex;
	justify-content: space-between;
	margin-bottom: 40rpx;
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 24rpx 10rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.stat-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;
}

.stat-item:not(:last-child)::after {
	content: '';
	position: absolute;
	right: 0;
	top: 20%;
	height: 60%;
	width: 1px;
	background-color: rgba(139, 126, 116, 0.1);
}

.stat-num {
	font-size: 36rpx;
	font-weight: 800;
	color: var(--text-dark);
	margin-bottom: 6rpx;
}

.stat-num.clean {
	color: #7D8F7B;
}

.stat-num.dirty {
	color: #C89595;
}

.stat-num.punch {
	color: #B59F8B;
}

.stat-label {
	font-size: 18rpx;
	color: var(--text-muted);
	font-weight: bold;
}

.category-progress-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.progress-item {
	display: flex;
	flex-direction: column;
}

.progress-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 8rpx;
}

.progress-name {
	font-size: 22rpx;
	color: var(--text-dark);
	font-weight: 600;
}

.progress-count {
	font-size: 20rpx;
	color: var(--text-muted);
}

.progress-track {
	height: 10rpx;
	background-color: var(--bg-color);
	border-radius: 6rpx;
	overflow: hidden;
}

.progress-bar {
	height: 100%;
	border-radius: 6rpx;
	transition: width 0.6s cubic-bezier(0.25, 1, 0.5, 1);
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

/* CPW 理财性价比分析样式 */
.total-spend-tag {
	font-size: 20rpx;
	color: var(--primary-color);
	background-color: var(--primary-light);
	padding: 4rpx 16rpx;
	border-radius: 12rpx;
	font-weight: bold;
}

.cpw-sub-section {
	width: 100%;
}

.cpw-sub-title {
	font-size: 22rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 16rpx;
	display: block;
}

.cpw-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.cpw-item {
	display: flex;
	align-items: center;
	background-color: var(--bg-color);
	padding: 16rpx;
	border-radius: 20rpx;
	border: 1px solid rgba(139, 126, 116, 0.04);
}

.cpw-item-rank {
	font-size: 24rpx;
	font-weight: 800;
	color: var(--primary-color);
	width: 40rpx;
	text-align: center;
}

.cpw-item-img {
	width: 80rpx;
	height: 80rpx;
	border-radius: 12rpx;
	margin-left: 12rpx;
	background-color: var(--card-bg);
}

.cpw-item-info {
	flex: 1;
	margin-left: 16rpx;
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.cpw-item-name {
	font-size: 22rpx;
	font-weight: 700;
	color: var(--text-dark);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 280rpx;
}

.cpw-item-meta {
	font-size: 16rpx;
	color: var(--text-light);
}

.cpw-item-score {
	display: flex;
	align-items: baseline;
	color: var(--primary-color);
}

.cpw-score-num {
	font-size: 28rpx;
	font-weight: bold;
}

.cpw-score-label {
	font-size: 16rpx;
	margin-left: 2rpx;
	font-weight: 500;
}

.cpw-empty-tip {
	font-size: 18rpx;
	color: var(--text-light);
	text-align: center;
	padding: 24rpx 0;
}

.font-success {
	color: #8C968A;
}

/* 冷宫断舍离横滑列表 */
.cold-list-scroll {
	width: 100%;
	overflow: hidden;
}

.cold-scroll-view {
	width: 100%;
	white-space: nowrap;
}

.cold-list-row {
	display: flex;
	gap: 16rpx;
	padding: 4rpx 0;
}

.cold-card {
	display: inline-flex;
	flex-direction: column;
	align-items: center;
	width: 180rpx;
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 16rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
	flex-shrink: 0;
}

.cold-img {
	width: 120rpx;
	height: 120rpx;
	border-radius: 14rpx;
	background-color: var(--card-bg);
	margin-bottom: 12rpx;
}

.cold-name {
	font-size: 18rpx;
	font-weight: 700;
	color: var(--text-dark);
	width: 140rpx;
	text-align: center;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	margin-bottom: 4rpx;
}

.cold-days {
	font-size: 16rpx;
	color: var(--status-dirty);
	font-weight: 500;
	margin-bottom: 12rpx;
}

.btn-declutter-action {
	font-size: 16rpx;
	color: #FFFFFF;
	background-color: var(--primary-color);
	padding: 4rpx 16rpx;
	border-radius: 10rpx;
	font-weight: bold;
}
</style>
