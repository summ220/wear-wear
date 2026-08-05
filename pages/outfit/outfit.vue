<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 1. 子 Tab 切换 -->
			<view class="sub-tab-bar">
				<view 
					class="sub-tab-item" 
					:class="{ active: currentSubTab === 'outfits' }"
					@tap="currentSubTab = 'outfits'"
				>
					搭配方案
				</view>
				<view 
					class="sub-tab-item" 
					:class="{ active: currentSubTab === 'diary' }"
					@tap="currentSubTab = 'diary'"
				>
					穿搭日记
				</view>
				<!-- 滑动胶囊指示器 -->
				<view class="tab-indicator" :style="{ left: currentSubTab === 'outfits' ? '4rpx' : 'calc(50% + 4rpx)' }"></view>
			</view>

			<!-- 2. 搭配方案内容区 -->
			<view v-if="currentSubTab === 'outfits'" class="outfits-section animate-fade">
				<view class="top-row">
					<text class="count-text">共 {{ getters.currentOutfits.length }} 个方案</text>
					<view class="btn-create" @tap="showCreateDrawer = true">+ 新建搭配</view>
				</view>

				<view v-if="getters.currentOutfits.length > 0" class="outfits-list">
					<view 
						v-for="item in getters.currentOutfits" 
						:key="item.id"
						class="outfit-large-card"
						@longpress="manageOutfitItem(item)"
					>
						<!-- 拼图展示区 -->
						<view class="puzzle-grid" :class="'grid-' + Math.min(item.clothingIds.length, 4)">
							<image 
								v-for="cId in item.clothingIds.slice(0, 4)" 
								:key="cId"
								class="puzzle-img"
								:src="getClothingImage(cId)"
								mode="aspectFill"
							></image>
							<view class="clothing-count-overlay" v-if="item.clothingIds.length > 4">
								+{{ item.clothingIds.length - 4 }}
							</view>
							<view v-if="item.clothingIds.length === 0" class="empty-puzzle">
								空空如也，尚未添加单品
							</view>
						</view>

						<view class="outfit-card-info">
							<view class="info-left">
								<text class="outfit-title">{{ item.name }}</text>
								<text class="outfit-tag">🍂 {{ item.season }}季 · {{ item.clothingIds.length }}件单品</text>
							</view>
							
							<!-- 快捷操作区 -->
							<view class="info-right">
								<!-- 设为今日穿搭 -->
								<view class="action-icon-btn" @tap.stop="setAsToday(item)">
									🏃
								</view>
								<!-- 收藏图标 -->
								<view class="action-icon-btn" @tap.stop="toggleFavorite(item)">
									{{ item.isFavorite ? '❤️' : '🤍' }}
								</view>
							</view>
						</view>
					</view>
				</view>
				
				<view class="empty-state" v-else>
					<text class="empty-emoji">🧥</text>
					<text class="empty-title">还没有穿搭方案</text>
					<text class="empty-desc">赶紧点击右上角“新建搭配”，给你的衣服寻找完美伴侣吧！</text>
				</view>
			</view>

			<!-- 3. 穿穿日记内容区 -->
			<view v-else class="diary-section animate-fade">
				<!-- 顶部统计 -->
				<view class="stats-card glass-card" v-if="historyStats">
					<text class="stats-title">💡 近七日穿戴分析</text>
					<text class="stats-desc">
						本周你出镜率最高的单品是「<text class="highlight">{{ historyStats.favoriteClothName }}</text>」（穿了 {{ historyStats.maxCount }} 次），整体重复率处于 {{ historyStats.level }} 水平，穿搭非常得体～
					</text>
				</view>

				<!-- 时间轴 -->
				<view class="timeline-box" v-if="getters.currentRecords.length > 0">
					<view 
						v-for="record in sortedRecords" 
						:key="record.id"
						class="timeline-item"
					>
						<view class="timeline-left">
							<text class="date-num">{{ getDayNum(record.date) }}</text>
							<text class="date-month">{{ getMonthStr(record.date) }}</text>
						</view>
						
						<view class="timeline-line-box">
							<view class="timeline-dot"></view>
							<view class="timeline-line"></view>
						</view>
						
						<view class="timeline-right-card">
							<view class="diary-header">
								<text class="diary-weather">🌡️ {{ record.weather }}</text>
								<text class="diary-del-btn" @tap="deleteRecord(record.id)">×</text>
							</view>
							
							<!-- 衣服缩略图 -->
							<view class="diary-cloths">
								<image 
									v-for="cId in record.clothingIds" 
									:key="cId"
									class="diary-cloth-img"
									:src="getClothingImage(cId)"
									mode="aspectFill"
								></image>
							</view>

							<view class="diary-text" v-if="record.note">
								{{ record.note }}
							</view>
						</view>
					</view>
				</view>

				<view v-else class="empty-state">
					<text class="empty-emoji">📅</text>
					<text class="empty-title">还没有穿搭日记</text>
					<text class="empty-desc">在“今日”页面完成今日打卡，记录下你的每日穿搭生活吧。</text>
				</view>
			</view>
		</view>

		<!-- 本地子弹窗组件 -->
		<create-outfit-drawer :show="showCreateDrawer" :editId="editOutfitId" @close="closeCreateDrawer" @success="onCreateSuccess"></create-outfit-drawer>

		<!-- 全局自定义 TabBar -->
		<custom-tab-bar activeTab="outfit"></custom-tab-bar>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import store from '@/store/index.js';
import CustomNavBar from '@/components/custom-nav-bar.vue';
import CustomTabBar from '@/components/custom-tab-bar.vue';
import CreateOutfitDrawer from './components/create-outfit-drawer.vue';

const { state, getters, actions } = store;

const contentPaddingTop = ref(64);
const currentSubTab = ref('outfits'); // 'outfits' | 'diary'
const showCreateDrawer = ref(false);
const editOutfitId = ref('');

const closeCreateDrawer = () => {
	showCreateDrawer.value = false;
	editOutfitId.value = '';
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
});

const sortedRecords = computed(() => {
	return [...getters.currentRecords].sort((a, b) => new Date(b.date) - new Date(a.date));
});

const historyStats = computed(() => {
	const currentRecords = getters.currentRecords;
	if (currentRecords.length === 0) return null;
	
	const now = Date.now();
	const sevenDaysAgo = now - 7 * 24 * 3600 * 1000;
	const recent = currentRecords.filter(r => new Date(r.date) >= sevenDaysAgo);
	if (recent.length === 0) return null;
	
	const counts = {};
	recent.forEach(r => {
		r.clothingIds.forEach(id => {
			counts[id] = (counts[id] || 0) + 1;
		});
	});
	
	let maxCount = 0;
	let maxClothId = null;
	Object.keys(counts).forEach(id => {
		if (counts[id] > maxCount) {
			maxCount = counts[id];
			maxClothId = id;
		}
	});
	
	if (!maxClothId) return null;
	const cloth = state.clothings.find(c => c.id === maxClothId);
	const name = cloth ? cloth.name : '未知单品';
	
	let level = '健康';
	if (maxCount >= 4) level = '高频（容易看腻）';
	else if (maxCount >= 2) level = '适中';
	else level = '绝佳';
	
	return {
		favoriteClothName: name,
		maxCount,
		level
	};
});

const getClothingImage = (id) => {
	const c = state.clothings.find(item => item.id === id);
	return c ? c.imageUrl : '';
};

const getDayNum = (dateStr) => {
	if (!dateStr) return '';
	return dateStr.split('-')[2];
};

const getMonthStr = (dateStr) => {
	if (!dateStr) return '';
	const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
	const mIdx = parseInt(dateStr.split('-')[1]) - 1;
	return months[mIdx];
};

const toggleFavorite = (item) => {
	actions.toggleOutfitFavorite(item.id);
};

const setAsToday = (item) => {
	const todayStr = new Date().toISOString().split('T')[0];
	const dirtyCloths = item.clothingIds.filter(id => {
		const c = state.clothings.find(cloth => cloth.id === id);
		return c && c.status === '脏衣篓';
	});
	
	if (dirtyCloths.length > 0) {
		uni.showToast({
			title: '该搭配包含脏衣篓衣物，无法穿戴',
			icon: 'none'
		});
		return;
	}
	
	actions.addRecord({
		date: todayStr,
		outfitId: item.id,
		clothingIds: item.clothingIds,
		weather: '晴天 22℃',
		note: `穿戴了搭配方案：${item.name}`
	});
	
	uni.showToast({
		title: '今日穿戴成功！',
		icon: 'success'
	});
};

const manageOutfitItem = (item) => {
	// #ifdef MP-WEIXIN
	uni.vibrateShort({ type: 'medium' });
	// #endif
	
	uni.showActionSheet({
		itemList: [
			'编辑搭配方案 ✏️',
			'设为今日穿戴 🏃',
			'删除搭配方案 🗑️'
		],
		success: (res) => {
			if (res.tapIndex === 0) {
				editOutfitId.value = item.id;
				showCreateDrawer.value = true;
			} else if (res.tapIndex === 1) {
				setAsToday(item);
			} else if (res.tapIndex === 2) {
				uni.showModal({
					title: '删除方案',
					content: `确认解散搭配方案「${item.name}」吗？衣服单品不会被删除。`,
					success: (deleteRes) => {
						if (deleteRes.confirm) {
							actions.deleteOutfit(item.id);
							uni.showToast({ title: '已解散', icon: 'none' });
						}
					}
				});
			}
		}
	});
};

const onCreateSuccess = () => {
	uni.showToast({ title: '搭配保存成功～', icon: 'success' });
};

const deleteRecord = (id) => {
	uni.showModal({
		title: '删除记录',
		content: '确定要删除这条穿搭日记记录吗？',
		success: (res) => {
			if (res.confirm) {
				actions.deleteRecord(id);
				uni.showToast({ title: '已删除', icon: 'none' });
			}
		}
	});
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

/* 导航选择胶囊 */
.sub-tab-bar {
	display: flex;
	background-color: rgba(139, 126, 116, 0.05);
	padding: 6rpx;
	border-radius: 24rpx;
	position: relative;
	margin-bottom: 30rpx;
}

.sub-tab-item {
	flex: 1;
	font-size: 26rpx;
	text-align: center;
	padding: 16rpx 0;
	z-index: 2;
	color: var(--text-muted);
	font-weight: 700;
	transition: color 0.3s;
}

.sub-tab-item.active {
	color: var(--text-dark);
}

.tab-indicator {
	position: absolute;
	top: 6rpx;
	bottom: 6rpx;
	width: calc(50% - 8rpx);
	background-color: var(--card-bg);
	border-radius: 20rpx;
	z-index: 1;
	box-shadow: 0 4rpx 12rpx rgba(139, 126, 116, 0.05);
	transition: left 0.3s cubic-bezier(0.25, 1, 0.5, 1);
}

/* 搭配部分 */
.top-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.count-text {
	font-size: 22rpx;
	color: var(--text-light);
	font-weight: 500;
}

.btn-create {
	font-size: 24rpx;
	color: var(--primary-color);
	font-weight: 700;
	background-color: var(--card-bg);
	border: 1px solid rgba(139, 126, 116, 0.1);
	padding: 10rpx 24rpx;
	border-radius: 30rpx;
}

.outfits-list {
	display: flex;
	flex-direction: column;
	gap: 30rpx;
}

.outfit-large-card {
	background: var(--card-bg);
	border-radius: 32rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 24rpx rgba(139, 126, 116, 0.03);
	border: 1px solid rgba(139, 126, 116, 0.05);
	transition: all 0.2s;
}

.outfit-large-card:active {
	transform: scale(0.99);
}

.puzzle-grid {
	height: 380rpx;
	background-color: var(--bg-color);
	display: grid;
	gap: 4rpx;
	overflow: hidden;
	position: relative;
}

.puzzle-img {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.clothing-count-overlay {
	position: absolute;
	right: 16rpx;
	bottom: 16rpx;
	background-color: rgba(58, 53, 50, 0.7);
	color: #FFFFFF;
	font-size: 24rpx;
	font-weight: bold;
	padding: 6rpx 16rpx;
	border-radius: 14rpx;
	backdrop-filter: blur(2px);
}

.empty-puzzle {
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	color: var(--text-light);
	height: 100%;
}

.grid-1 {
	grid-template-columns: 1fr;
}

.grid-2 {
	grid-template-columns: 1fr 1fr;
}

.grid-3 {
	grid-template-columns: 1.2fr 1fr;
	grid-template-rows: 1fr 1fr;
}

.grid-3 .puzzle-img:first-child {
	grid-row: span 2;
}

.grid-4 {
	grid-template-columns: 1fr 1fr;
	grid-template-rows: 1fr 1fr;
}

.outfit-card-info {
	padding: 24rpx 30rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.outfit-title {
	font-size: 28rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
	margin-bottom: 6rpx;
}

.outfit-tag {
	font-size: 20rpx;
	color: var(--text-muted);
}

.info-right {
	display: flex;
	gap: 20rpx;
}

.action-icon-btn {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background-color: var(--bg-color);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	box-shadow: 0 4rpx 10rpx rgba(0,0,0,0.02);
}

/* 穿戴分析 */
.stats-card {
	padding: 30rpx;
	border-radius: 24rpx;
	margin-bottom: 40rpx;
}

.stats-title {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
	margin-bottom: 8rpx;
}

.stats-desc {
	font-size: 22rpx;
	color: var(--text-muted);
	line-height: 1.5;
}

.highlight {
	color: var(--primary-color);
	font-weight: 700;
}

/* 时间轴 */
.timeline-box {
	position: relative;
	padding-left: 20rpx;
}

.timeline-item {
	display: flex;
	margin-bottom: 40rpx;
	position: relative;
}

.timeline-left {
	width: 90rpx;
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: flex-start;
	padding-top: 10rpx;
}

.date-num {
	font-size: 40rpx;
	font-weight: 800;
	color: var(--text-dark);
	line-height: 1;
}

.date-month {
	font-size: 16rpx;
	color: var(--text-light);
	font-weight: 700;
	margin-top: 6rpx;
}

.timeline-line-box {
	width: 40rpx;
	flex-shrink: 0;
	position: relative;
	display: flex;
	justify-content: center;
}

.timeline-dot {
	width: 14rpx;
	height: 14rpx;
	border-radius: 50%;
	background-color: var(--primary-color);
	margin-top: 26rpx;
	z-index: 2;
	border: 4rpx solid var(--bg-color);
	box-shadow: 0 0 0 4rpx var(--primary-light);
}

.timeline-line {
	position: absolute;
	top: 30rpx;
	bottom: -40rpx;
	width: 2rpx;
	background-color: rgba(139, 126, 116, 0.15);
	z-index: 1;
}

.timeline-item:last-child .timeline-line {
	display: none;
}

.timeline-right-card {
	flex: 1;
	background: var(--card-bg);
	border-radius: 24rpx;
	padding: 24rpx;
	box-shadow: 0 4rpx 16rpx rgba(139, 126, 116, 0.02);
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.diary-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16rpx;
}

.diary-weather {
	font-size: 20rpx;
	color: var(--text-light);
	font-weight: 500;
}

.diary-del-btn {
	font-size: 36rpx;
	color: var(--text-light);
	line-height: 1;
	padding: 4rpx 10rpx;
}

.diary-cloths {
	display: flex;
	gap: 12rpx;
	margin-bottom: 16rpx;
}

.diary-cloth-img {
	width: 80rpx;
	height: 80rpx;
	border-radius: 12rpx;
	background-color: var(--bg-color);
}

.diary-text {
	font-size: 22rpx;
	color: var(--text-dark);
	line-height: 1.5;
	font-style: italic;
	border-left: 4rpx solid var(--primary-light);
	padding-left: 14rpx;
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
</style>
