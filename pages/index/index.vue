<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 1. 治愈系问候卡片 -->
			<view class="welcome-card glass-card">
				<view class="left-info">
					<text class="greeting">{{ greetingText }}，{{ currentCharacter.name }}</text>
					<text class="weather-text">☁️ 多云转晴 22℃ · 适合针织开衫或风衣</text>
				</view>
				<view class="weather-icon">🏡</view>
			</view>

			<!-- 2. 防撞衫温馨提示（出镜高频单品） -->
			<view v-if="highFrequencyClothing" class="alert-tip-card">
				<text class="tip-icon">💡</text>
				<text class="tip-content">
					你的「{{ highFrequencyClothing.name }}」近七日已出镜 {{ highFrequencyClothing.count }} 次，今天不妨换个风格？
				</text>
			</view>

			<!-- 3. 洗衣催洗提醒（脏衣篓状态） -->
			<view v-if="laundryInfo.isTriggered" class="laundry-reminder-card animate-swing" @tap="showLaundryModalFlag = true">
				<view class="bell-box">🧺</view>
				<view class="reminder-text">
					<text class="reminder-title">{{ laundryInfo.title }}</text>
					<text class="reminder-desc">{{ laundryInfo.message }}</text>
				</view>
				<text class="reminder-arrow">→</text>
			</view>

			<!-- 4. 今日穿搭打卡核心区 -->
			<view class="today-outfit-section">
				<view class="section-header">
					<text class="section-title">今日穿搭</text>
					<text v-if="todayRecord" class="section-subtitle">记录生活温存</text>
				</view>

				<!-- 情况 A：已打卡 -->
				<view v-if="todayRecord" class="outfit-detail-card">
					<view class="outfit-meta">
						<view class="meta-left">
							<text class="tag-weather">🌡️ {{ todayRecord.weather }}</text>
							<text class="tag-time">{{ todayRecord.date }}</text>
						</view>
						<text class="btn-delete" @tap="deleteToday">取消打卡</text>
					</view>
					
					<!-- 穿搭衣物拼接图 -->
					<view class="cloth-images-grid">
						<view 
							v-for="cId in todayRecord.clothingIds" 
							:key="cId" 
							class="grid-item-wrap"
						>
							<image 
								class="grid-img" 
								:src="getClothingImage(cId)" 
								mode="aspectFill"
							></image>
							<text class="grid-name">{{ getClothingName(cId) }}</text>
						</view>
						<view v-if="todayRecord.clothingIds.length === 0" class="no-cloth-tip">
							今天没有添加单品，仅留下了日记
						</view>
					</view>

					<!-- 穿衣日记随笔 -->
					<view class="diary-note-box" v-if="todayRecord.note">
						<text class="diary-quote">“</text>
						<text class="diary-content">{{ todayRecord.note }}</text>
					</view>
				</view>

				<!-- 情况 B：未打卡 -->
				<view v-else class="outfit-empty-card" @tap="showPunchDrawer = true">
					<view class="empty-plus">+</view>
					<text class="empty-title">今天穿了什么？</text>
					<text class="empty-desc">一键记录穿搭，开启美好一天</text>
				</view>
			</view>
		</view>
		
		<!-- 本地子弹窗组件 -->
		<punch-drawer :show="showPunchDrawer" @close="showPunchDrawer = false" @success="onPunchSuccess"></punch-drawer>
		<laundry-modal :show="showLaundryModalFlag" @close="showLaundryModalFlag = false" @success="onWashSuccess"></laundry-modal>

		<!-- 全局自定义 TabBar -->
		<custom-tab-bar activeTab="today"></custom-tab-bar>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import store from '@/store/index.js';
import CustomNavBar from '@/components/custom-nav-bar.vue';
import CustomTabBar from '@/components/custom-tab-bar.vue';
import PunchDrawer from './components/punch-drawer.vue';
import LaundryModal from './components/laundry-modal.vue';

const { state, getters, actions, laundryReminder } = store;

const contentPaddingTop = ref(64);
const showPunchDrawer = ref(false);
const showLaundryModalFlag = ref(false);

onShow(() => {
	// 在原生 tabBar 页面，一进入就立刻隐藏它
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

const greetingText = computed(() => {
	const hour = new Date().getHours();
	if (hour < 5) return '夜深了';
	if (hour < 9) return '早上好';
	if (hour < 12) return '上午好';
	if (hour < 14) return '中午好';
	if (hour < 19) return '下午好';
	return '晚上好';
});

const currentCharacter = computed(() => getters.currentCharacter);
const laundryInfo = computed(() => laundryReminder.check());

const todayRecord = computed(() => {
	const d = new Date();
	const month = String(d.getMonth() + 1).padStart(2, '0');
	const date = String(d.getDate()).padStart(2, '0');
	const todayStr = `${d.getFullYear()}-${month}-${date}`;
	return state.records.find(r => r.characterId === state.currentCharacterId && r.date === todayStr);
});

const highFrequencyClothing = computed(() => {
	const clothCounts = {};
	const currentRecords = getters.currentRecords;
	const now = Date.now();
	const sevenDaysAgo = now - 7 * 24 * 3600 * 1000;
	const recentRecords = currentRecords.filter(r => r.createTime >= sevenDaysAgo);
	
	recentRecords.forEach(rec => {
		rec.clothingIds.forEach(cId => {
			clothCounts[cId] = (clothCounts[cId] || 0) + 1;
		});
	});
	
	let maxCount = 0;
	let maxClothId = null;
	Object.keys(clothCounts).forEach(cId => {
		if (clothCounts[cId] > maxCount) {
			maxCount = clothCounts[cId];
			maxClothId = cId;
		}
	});
	
	if (maxCount >= 3 && maxClothId) {
		const cloth = state.clothings.find(c => c.id === maxClothId);
		if (cloth) {
			return { name: cloth.name, count: maxCount };
		}
	}
	return null;
});

const getClothingImage = (id) => {
	const c = state.clothings.find(item => item.id === id);
	return c ? c.imageUrl : '';
};

const getClothingName = (id) => {
	const c = state.clothings.find(item => item.id === id);
	return c ? c.name : '未知衣物';
};

const onPunchSuccess = () => {
	uni.showToast({ title: '打卡成功！', icon: 'success' });
};

const onWashSuccess = () => {
	// 刷新或弹窗提示已清空
};

const deleteToday = () => {
	uni.showModal({
		title: '取消打卡',
		content: '确定要删除今天的穿搭打卡记录吗？',
		success: (res) => {
			if (res.confirm) {
				const rec = todayRecord.value;
				if (rec) {
					actions.deleteRecord(rec.id);
					uni.showToast({ title: '已取消打卡', icon: 'none' });
				}
			}
		}
	});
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

/* 问候卡 */
.welcome-card {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 40rpx;
	border-radius: 32rpx;
	margin-bottom: 30rpx;
}

.greeting {
	font-size: 36rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
	margin-bottom: 10rpx;
}

.weather-text {
	font-size: 24rpx;
	color: var(--text-muted);
}

.weather-icon {
	font-size: 60rpx;
}

/* 警示卡 */
.alert-tip-card {
	display: flex;
	background-color: rgba(241, 222, 201, 0.3);
	border-radius: 20rpx;
	padding: 24rpx 30rpx;
	align-items: flex-start;
	margin-bottom: 30rpx;
	border: 1px dashed var(--primary-light);
}

.tip-icon {
	font-size: 32rpx;
	margin-right: 16rpx;
	line-height: 1;
}

.tip-content {
	font-size: 24rpx;
	color: var(--primary-color);
	line-height: 1.4;
	font-weight: 500;
}

/* 洗衣提醒卡 */
.laundry-reminder-card {
	display: flex;
	background: linear-gradient(135deg, rgba(200, 149, 149, 0.15) 0%, rgba(200, 149, 149, 0.05) 100%);
	border: 1px solid rgba(200, 149, 149, 0.2);
	border-radius: 24rpx;
	padding: 24rpx 30rpx;
	align-items: center;
	margin-bottom: 40rpx;
}

.bell-box {
	font-size: 44rpx;
	margin-right: 24rpx;
}

.reminder-text {
	flex: 1;
}

.reminder-title {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--status-dirty);
	display: block;
	margin-bottom: 4rpx;
}

.reminder-desc {
	font-size: 22rpx;
	color: var(--text-dark);
	line-height: 1.3;
}

.reminder-arrow {
	font-size: 28rpx;
	color: var(--status-dirty);
	margin-left: 20rpx;
	font-weight: bold;
}

/* 今日打卡区 */
.today-outfit-section {
	margin-top: 20rpx;
}

.section-header {
	margin-bottom: 24rpx;
}

.section-title {
	font-size: 32rpx;
	font-weight: 700;
	color: var(--text-dark);
}

.section-subtitle {
	font-size: 22rpx;
	color: var(--text-light);
	margin-left: 16rpx;
}

/* 打卡卡片 */
.outfit-empty-card {
	border: 2px dashed rgba(139, 126, 116, 0.2);
	background: var(--card-bg);
	border-radius: 32rpx;
	height: 380rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	transition: all 0.2s;
}

.outfit-empty-card:active {
	background-color: rgba(139, 126, 116, 0.02);
	transform: scale(0.99);
}

.empty-plus {
	width: 88rpx;
	height: 88rpx;
	border-radius: 50%;
	background-color: var(--bg-color);
	color: var(--text-muted);
	font-size: 48rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 24rpx;
	font-weight: 300;
}

.empty-title {
	font-size: 28rpx;
	font-weight: 700;
	color: var(--text-dark);
	margin-bottom: 8rpx;
}

.empty-desc {
	font-size: 22rpx;
	color: var(--text-light);
}

.outfit-detail-card {
	background: var(--card-bg);
	border-radius: 32rpx;
	padding: 30rpx;
	box-shadow: 0 8rpx 32rpx rgba(139, 126, 116, 0.04);
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.outfit-meta {
	display: flex;
	justify-content: space-between;
	align-items: center;
	border-bottom: 1px solid rgba(139, 126, 116, 0.08);
	padding-bottom: 20rpx;
	margin-bottom: 24rpx;
}

.meta-left {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.tag-weather {
	font-size: 22rpx;
	background-color: var(--bg-color);
	padding: 4rpx 16rpx;
	border-radius: 12rpx;
	color: var(--text-muted);
	font-weight: 500;
}

.tag-time {
	font-size: 22rpx;
	color: var(--text-light);
}

.btn-delete {
	font-size: 22rpx;
	color: var(--status-dirty);
	padding: 8rpx 0;
	font-weight: 500;
}

.cloth-images-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 20rpx;
	margin-bottom: 24rpx;
}

.grid-item-wrap {
	width: calc(33.33% - 14rpx);
	display: flex;
	flex-direction: column;
	align-items: center;
}

.grid-img {
	width: 100%;
	height: 180rpx;
	border-radius: 20rpx;
	background-color: var(--bg-color);
}

.grid-name {
	font-size: 20rpx;
	color: var(--text-dark);
	margin-top: 8rpx;
	text-align: center;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 100%;
	font-weight: 500;
}

.no-cloth-tip {
	font-size: 24rpx;
	color: var(--text-light);
	text-align: center;
	padding: 40rpx 0;
	width: 100%;
}

.diary-note-box {
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 24rpx;
	position: relative;
	margin-top: 20rpx;
}

.diary-quote {
	font-size: 40rpx;
	color: var(--text-light);
	line-height: 1;
	position: absolute;
	left: 16rpx;
	top: 10rpx;
	font-family: Georgia, serif;
}

.diary-content {
	font-size: 24rpx;
	color: var(--text-dark);
	line-height: 1.6;
	display: block;
	padding-left: 20rpx;
	font-style: italic;
}
</style>
