<template>
	<view class="app-container" :style="{ paddingTop: contentPaddingTop + 'px' }">
		<!-- 全局自定义导航栏 -->
		<custom-nav-bar></custom-nav-bar>
		
		<!-- 页面内容 -->
		<view class="tab-content animate-fade">
			<!-- 1. 今日数据速报 (Today's Hub) 整合看板 -->
			<view class="today-hub-card glass-card">
				<view class="hub-header">
					<view class="hub-left">
						<text class="hub-greeting">{{ greetingText }}，{{ currentCharacter.name }}</text>
						<text class="hub-weather">{{ todayWeatherInfo.weather }}</text>
					</view>
					
					<!-- 右侧洗衣提醒小气泡状态指示 -->
					<view 
						class="hub-laundry-badge animate-scale" 
						:class="{ 'warning': laundryInfo.isTriggered, 'clean': laundryInfo.dirtyCount === 0 }"
						@tap="laundryInfo.dirtyCount > 0 ? showLaundryModalFlag = true : null"
					>
						<text class="badge-icon">{{ laundryInfo.dirtyCount > 0 ? '🧺' : '👕' }}</text>
						<text class="badge-text">
							{{ laundryInfo.dirtyCount > 0 ? laundryInfo.dirtyCount + '件待洗' : '干净在库' }}
						</text>
					</view>
				</view>

				<!-- 天气穿搭小贴士 -->
				<view class="hub-tip-row">
					<text class="hub-tip-text">💡 {{ todayWeatherInfo.tip }}</text>
				</view>

				<!-- 高频出镜撞衫警告 -->
				<view v-if="highFrequencyClothing" class="hub-notice-bar animate-fade">
					<text class="notice-icon">⚠️</text>
					<text class="notice-text">
						「{{ highFrequencyClothing.name }}」近七日已出镜 {{ highFrequencyClothing.count }} 次，今天不妨换个风格？
					</text>
				</view>
			</view>
			<!-- 4. 本周穿搭日程滑轨 -->
			<view class="week-calendar-section">
				<view class="section-header">
					<view class="header-left">
						<text class="section-title">本周穿搭日程</text>
						<text class="section-subtitle">每天出行前，点点看~</text>
					</view>
				</view>
				<view class="week-calendar">
					<view 
						v-for="day in weekDays" 
						:key="day.dayOfWeek"
						class="calendar-day-card"
						:class="{ active: selectedDay === day.dayOfWeek, today: day.isToday }"
						@tap="selectedDay = day.dayOfWeek"
					>
						<text class="cal-name">周{{ day.name }}</text>
						<text class="cal-date">{{ day.dateStr }}</text>
						<view class="cal-badge" :class="{ planned: day.hasPlan }"></view>
					</view>
				</view>
			</view>

			<!-- 5. 动态内容展示区（根据选中的日期动态改变展示） -->
			<view class="dynamic-schedule-section">
				<!-- 情况 A：用户选中的是今天 -->
				<block v-if="selectedDay === todayDayOfWeek">
					<!-- A1. 今天已经有了打卡记录（正常显示打卡成果，支持继续打卡） -->
					<view v-if="todayRecords.length > 0" class="today-records-box">
						<view class="section-header detail-header">
							<text class="detail-sec-title">今日已打卡穿搭 ({{ todayRecords.length }}套)</text>
							<view class="btn-punch-add animate-fade" @tap="showPunchDrawer = true">
								+ 记多一套
							</view>
						</view>
						<view class="outfit-records-list">
							<view 
								v-for="record in todayRecords" 
								:key="record.id" 
								class="outfit-detail-card"
							>
								<view class="outfit-meta">
									<view class="meta-left">
										<text class="tag-period">⏰ {{ record.period || '全天' }}</text>
										<text class="tag-weather">🌡️ {{ record.weather }}</text>
									</view>
									<view class="meta-right">
										<text class="btn-edit" @tap="editRecordItem(record)">编辑</text>
										<text class="btn-delete" @tap="deleteRecordItem(record)">删除</text>
									</view>
								</view>
								
								<!-- 穿搭衣物横向滚动展示 -->
								<scroll-view scroll-x class="cloth-images-scroll" :show-scrollbar="false" v-if="record.clothingIds.length > 0">
									<view class="cloth-scroll-list">
										<view 
											v-for="cId in record.clothingIds" 
											:key="cId" 
											class="grid-item-wrap"
										>
											<view class="grid-img-container" @tap="toggleClothingLaundry(cId)">
												<image 
													class="grid-img" 
													:src="getClothingImage(cId)" 
													mode="aspectFill"
												></image>
												<view class="laundry-overlay" :class="{ 'is-dirty': getClothingStatus(cId) === '脏衣篓' }">
													<text class="laundry-overlay-icon">🧺</text>
													<text class="laundry-overlay-text">
														{{ getClothingStatus(cId) === '脏衣篓' ? '已送洗' : '送洗' }}
													</text>
												</view>
											</view>
											<text class="grid-name">{{ getClothingName(cId) }}</text>
										</view>
									</view>
								</scroll-view>
								<view v-else class="no-cloth-tip">
									该时段没有添加单品，仅留下了日记
								</view>

								<view class="diary-note-box" v-if="record.note">
									<text class="diary-quote">“</text>
									<text class="diary-content">{{ record.note }}</text>
								</view>
							</view>
						</view>
					</view>

					<!-- A2. 今天还没有打卡记录，但已经提前做好了今日计划（展示计划并允许一键穿上打卡） -->
					<view v-else-if="currentDayPlan" class="today-plan-recommend-card">
						<view class="plan-card-header">
							<view class="plan-info-left">
								<text class="plan-title font-highlight">💫 已为你准备好今日穿搭</text>
								<text class="plan-sub">由 {{ currentDayPlannerName }} 贴心规划</text>
							</view>
							<view class="plan-actions">
								<text class="btn-action-text" @tap="editPlan(currentDayPlan)">修改计划</text>
							</view>
						</view>

						<!-- 冲突预警 -->
						<view v-if="currentDayPlanConflict" class="conflict-warning-card animate-swing">
							<text class="warning-emoji">⚠️</text>
							<text class="warning-msg">含有未清洗衣物，请先修改计划</text>
						</view>

						<!-- 衣服滚动展示 -->
						<scroll-view scroll-x class="plan-cloths-scroll" :show-scrollbar="false">
							<view class="plan-cloths-list">
								<view 
									v-for="cId in currentDayPlan.clothingIds" 
									:key="cId"
									class="plan-cloth-item"
								>
									<image class="plan-cloth-img" :src="getClothingImage(cId)" mode="aspectFill"></image>
									<view v-if="getClothingStatus(cId) === '脏衣篓'" class="plan-dirty-badge">待洗</view>
									<text class="plan-cloth-name">{{ getClothingName(cId) }}</text>
								</view>
							</view>
						</scroll-view>

						<!-- 规划留言 -->
						<view class="partner-note-card" v-if="currentDayPlan.note">
							<view class="note-header">
								<text class="note-avatar-emoji">💬</text>
								<text class="note-label">本期小贴士 / 留言：</text>
							</view>
							<text class="note-text">“{{ currentDayPlan.note }}”</text>
						</view>

						<!-- 一键同步为今日穿上 -->
						<button class="btn btn-wear-now animate-scale" @tap="wearPlanNow(currentDayPlan)">
							🏃 一键同步打卡
						</button>
					</view>

					<!-- A3. 今天既没有打卡也没有任何穿戴计划（正常显示空白添加大卡片） -->
					<view v-else class="outfit-empty-card" @tap="showPunchDrawer = true">
						<view class="empty-plus">+</view>
						<text class="empty-title">今天穿了什么？</text>
						<text class="empty-desc">一键记录穿搭，开启美好一天</text>
					</view>
				</block>

				<!-- 情况 B：用户选中的是非今天 -->
				<block v-else>
					<!-- B1. 这天已经规划了周计划穿搭 -->
					<view v-if="currentDayPlan" class="plan-detail-card">
						<view class="plan-card-header">
							<view class="plan-info-left">
								<text class="plan-title">周{{ currentDayPlanName }} · 穿衣日程</text>
								<text class="plan-sub">由 {{ currentDayPlannerName }} 规划</text>
							</view>
							<view class="plan-actions">
								<text class="btn-action-text" @tap="editPlan(currentDayPlan)">修改</text>
								<text class="btn-action-text delete" @tap="confirmDeletePlan(currentDayPlan)">删除</text>
							</view>
						</view>

						<!-- 冲突预警 -->
						<view v-if="currentDayPlanConflict" class="conflict-warning-card animate-swing">
							<text class="warning-emoji">⚠️</text>
							<text class="warning-msg">含有待洗单品，建议清洗或更改</text>
						</view>

						<!-- 衣服滚动展示 -->
						<scroll-view scroll-x class="plan-cloths-scroll" :show-scrollbar="false">
							<view class="plan-cloths-list">
								<view 
									v-for="cId in currentDayPlan.clothingIds" 
									:key="cId"
									class="plan-cloth-item"
								>
									<image class="plan-cloth-img" :src="getClothingImage(cId)" mode="aspectFill"></image>
									<view v-if="getClothingStatus(cId) === '脏衣篓'" class="plan-dirty-badge">待洗</view>
									<text class="plan-cloth-name">{{ getClothingName(cId) }}</text>
								</view>
							</view>
						</scroll-view>

						<!-- 规划留言 -->
						<view class="partner-note-card" v-if="currentDayPlan.note">
							<view class="note-header">
								<text class="note-avatar-emoji">💬</text>
								<text class="note-label">本期留言 / 备忘：</text>
							</view>
							<text class="note-text">“{{ currentDayPlan.note }}”</text>
						</view>
					</view>

					<!-- B2. 这天还没有做任何穿戴规划 -->
					<view v-else class="plan-empty-card" @tap="addNewPlan(selectedDay)">
						<view class="empty-plus">+</view>
						<text class="empty-title">周{{ currentDayPlanName }} 尚未规划</text>
						<text class="empty-desc">点击快速规划这天的穿着~</text>
					</view>
				</block>
			</view>
		</view>
		
		<!-- 本地子弹窗组件 -->
		<punch-drawer :show="showPunchDrawer" :edit-record="editingRecord" @close="onPunchClose" @success="onPunchSuccess"></punch-drawer>
		<plan-drawer :show="showPlanDrawer" :day-of-week="selectedDay" :edit-plan="editingPlan" @close="onPlanClose" @success="onPlanSuccess"></plan-drawer>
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
const editingRecord = ref(null);

// 周计划响应式状态
const showPlanDrawer = ref(false);
const editingPlan = ref(null);

const getTodayDayOfWeek = () => {
	const day = new Date().getDay();
	return day === 0 ? 7 : day;
};
const todayDayOfWeek = getTodayDayOfWeek();
const selectedDay = ref(todayDayOfWeek);

// 计算当前这一周的日期字符串
const weekDays = computed(() => {
	const names = ['一', '二', '三', '四', '五', '六', '日'];
	const today = new Date();
	const todayDay = today.getDay() === 0 ? 7 : today.getDay();
	
	return Array.from({ length: 7 }, (_, i) => {
		const dayNum = i + 1;
		const offset = dayNum - todayDay;
		const targetDate = new Date(today);
		targetDate.setDate(today.getDate() + offset);
		
		const month = targetDate.getMonth() + 1;
		const date = targetDate.getDate();
		
		// 预先判断该天是否已规划，避免 wxml 在 v-for 内部高频执行 JS
		const hasPlan = state.weeklyPlans.some(p => p.characterId === state.currentCharacterId && p.dayOfWeek === Number(dayNum));
		
		return {
			dayOfWeek: dayNum,
			name: names[i],
			dateStr: `${month}.${date}`,
			isToday: dayNum === todayDay,
			hasPlan
		};
	});
});

// 针对 selectedDay 聚合计算属性，彻底避免在模板 (WXML) 逻辑表达式里执行函数
const currentDayPlan = computed(() => {
	return getDayPlan(selectedDay.value);
});

const currentDayPlanName = computed(() => {
	return getDayName(selectedDay.value);
});

const currentDayPlannerName = computed(() => {
	if (!currentDayPlan.value) return '我';
	return getPlannerName(currentDayPlan.value);
});

const currentDayPlanConflict = computed(() => {
	if (!currentDayPlan.value) return false;
	return checkPlanDirtyConflict(currentDayPlan.value);
});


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

const todayWeatherInfo = computed(() => {
	const suggestions = [
		{ weather: '☀️ 晴天 24℃', tip: '适合舒适T恤或轻薄衬衫，出门记得防晒哦' },
		{ weather: '☁️ 多云转晴 22℃', tip: '温差适中，针织开衫或轻薄风衣是完美搭档' },
		{ weather: '🌧️ 小雨 18℃', tip: '天雨微凉，带风雨具，防风夹克是不错的选择' },
		{ weather: '🍂 微风 21℃', tip: '气候清爽，卫衣搭配直筒裤，感受温柔秋意' },
		{ weather: '💨 阴天有风 19℃', tip: '风稍大，不妨搭配一件质感风衣，利落又保暖' }
	];
	const d = new Date();
	const index = (d.getFullYear() + d.getMonth() + d.getDate() + 3) % suggestions.length;
	return suggestions[index];
});

const currentCharacter = computed(() => getters.currentCharacter);
const laundryInfo = computed(() => laundryReminder.check());

const todayRecords = computed(() => {
	const d = new Date();
	const month = String(d.getMonth() + 1).padStart(2, '0');
	const date = String(d.getDate()).padStart(2, '0');
	const todayStr = `${d.getFullYear()}-${month}-${date}`;
	return state.records.filter(r => r.characterId === state.currentCharacterId && r.date === todayStr);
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

const getClothingStatus = (id) => {
	const c = state.clothings.find(item => item.id === id);
	return c ? c.status : '在库';
};

const toggleClothingLaundry = (id) => {
	const c = state.clothings.find(item => item.id === id);
	if (c) {
		const newStatus = c.status === '在库' ? '脏衣篓' : '在库';
		actions.updateClothingStatus(id, newStatus);
		uni.showToast({
			title: newStatus === '脏衣篓' ? '🧺 已丢入脏衣篓' : '👕 已收回在库',
			icon: 'none'
		});
		// #ifdef MP-WEIXIN
		uni.vibrateShort({ type: 'light' });
		// #endif
	}
};

const editRecordItem = (record) => {
	editingRecord.value = record;
	showPunchDrawer.value = true;
};

const onPunchSuccess = () => {
	uni.showToast({ title: '记录已保存', icon: 'success' });
	editingRecord.value = null;
};

const onPunchClose = () => {
	showPunchDrawer.value = false;
	editingRecord.value = null;
};

const onWashSuccess = () => {
	// 刷新或弹窗提示已清空
};

// 周穿衣规划 JS 逻辑
const getDayPlan = (dayOfWeek) => {
	return getters.currentWeeklyPlans.find(p => p.dayOfWeek === Number(dayOfWeek));
};

const getDayName = (dayOfWeek) => {
	const names = ['一', '二', '三', '四', '五', '六', '日'];
	return names[dayOfWeek - 1] || '一';
};

const getPlannerName = (plan) => {
	if (!plan.plannerId) return '我';
	const char = state.characters.find(c => c.id === plan.plannerId);
	return char ? char.name : '我';
};

const checkPlanDirtyConflict = (plan) => {
	if (!plan) return false;
	return plan.clothingIds.some(id => getClothingStatus(id) === '脏衣篓');
};

const addNewPlan = (day) => {
	editingPlan.value = null;
	showPlanDrawer.value = true;
};

const editPlan = (plan) => {
	editingPlan.value = plan;
	showPlanDrawer.value = true;
};

const confirmDeletePlan = (plan) => {
	uni.showModal({
		title: '删除规划',
		content: `确认删除周${getDayName(plan.dayOfWeek)}的穿衣规划吗？`,
		success: (res) => {
			if (res.confirm) {
				actions.deleteWeeklyPlan(plan.id);
				uni.showToast({ title: '已删除规划', icon: 'none' });
			}
		}
	});
};

const wearPlanNow = (plan) => {
	if (checkPlanDirtyConflict(plan)) {
		uni.showToast({
			title: '规划中包含待洗衣物，请先清洗或调整计划',
			icon: 'none'
		});
		return;
	}
	
	const d = new Date();
	const month = String(d.getMonth() + 1).padStart(2, '0');
	const date = String(d.getDate()).padStart(2, '0');
	const todayStr = `${d.getFullYear()}-${month}-${date}`;
	
	actions.addRecord({
		date: todayStr,
		period: '全天',
		outfitId: plan.outfitId,
		clothingIds: plan.clothingIds,
		weather: todayWeatherInfo.value.weather, 
		note: plan.note ? `【周穿搭日程同步】${plan.note}` : '穿戴了周穿搭日程'
	});
	
	uni.showToast({
		title: '今日穿戴成功，已同步打卡！',
		icon: 'success'
	});
};

const onPlanSuccess = () => {
	uni.showToast({
		title: '周规划保存成功',
		icon: 'success'
	});
	editingPlan.value = null;
};

const onPlanClose = () => {
	showPlanDrawer.value = false;
	editingPlan.value = null;
};

const deleteRecordItem = (record) => {
	uni.showModal({
		title: '取消穿搭记录',
		content: `确定要删除今日「${record.period || '全天'}」时段的穿搭打卡记录吗？`,
		success: (res) => {
			if (res.confirm) {
				actions.deleteRecord(record.id);
				uni.showToast({ title: '已取消打卡', icon: 'none' });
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

/* 今日数据速报 Today's Hub 看板 */
.today-hub-card {
	padding: 36rpx;
	border-radius: 32rpx;
	margin-bottom: 30rpx;
}

.hub-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16rpx;
}

.hub-left {
	display: flex;
	flex-direction: column;
}

.hub-greeting {
	font-size: 32rpx;
	font-weight: 800;
	color: var(--text-dark);
	margin-bottom: 6rpx;
}

.hub-weather {
	font-size: 22rpx;
	color: var(--text-muted);
}

/* 智能洗衣状态胶囊 */
.hub-laundry-badge {
	display: flex;
	align-items: center;
	gap: 8rpx;
	padding: 10rpx 20rpx;
	border-radius: 30rpx;
	background-color: var(--bg-color);
	border: 1px solid rgba(139, 126, 116, 0.08);
	box-shadow: 0 4rpx 10rpx rgba(139, 126, 116, 0.02);
}

.hub-laundry-badge.warning {
	background-color: rgba(200, 149, 149, 0.08);
	border-color: rgba(200, 149, 149, 0.15);
}

.hub-laundry-badge.warning .badge-text {
	color: var(--status-dirty);
	font-weight: 700;
}

.hub-laundry-badge.clean {
	background-color: rgba(149, 200, 162, 0.08);
	border-color: rgba(149, 200, 162, 0.15);
}

.hub-laundry-badge.clean .badge-text {
	color: #658F75;
	font-weight: 700;
}

.badge-icon {
	font-size: 26rpx;
}

.badge-text {
	font-size: 20rpx;
	color: var(--text-muted);
}

/* 穿搭贴士与撞衫预警小条 */
.hub-tip-row {
	font-size: 22rpx;
	color: var(--primary-color);
	background-color: var(--primary-light);
	padding: 10rpx 18rpx;
	border-radius: 16rpx;
	line-height: 1.4;
	font-weight: 500;
}

.hub-notice-bar {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-top: 20rpx;
	padding-top: 16rpx;
	border-top: 1px dashed rgba(139, 126, 116, 0.1);
}

.notice-icon {
	font-size: 24rpx;
}

.notice-text {
	font-size: 20rpx;
	color: #B08D79;
	font-weight: 600;
	line-height: 1.3;
}

.reminder-arrow.warning-arrow {
	color: var(--status-dirty);
}



/* 今日打卡与日程日程中心 */
.week-calendar-section {
	margin-top: 30rpx;
	margin-bottom: 24rpx;
}

.week-calendar {
	display: flex;
	justify-content: space-between;
	background-color: rgba(139, 126, 116, 0.04);
	padding: 10rpx;
	border-radius: 28rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.calendar-day-card {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 16rpx 0;
	border-radius: 20rpx;
	transition: all 0.25s cubic-bezier(0.25, 1, 0.5, 1);
	position: relative;
}

.calendar-day-card.active {
	background-color: var(--card-bg);
	color: var(--text-dark);
	box-shadow: 0 6rpx 16rpx rgba(139, 126, 116, 0.06);
	transform: scale(1.04);
}

.calendar-day-card.today {
	border: 1px solid rgba(139, 126, 116, 0.2);
}

.calendar-day-card.today::before {
	content: '今';
	position: absolute;
	top: -6rpx;
	right: -6rpx;
	font-size: 14rpx;
	font-weight: bold;
	background-color: var(--primary-color);
	color: #FFFFFF;
	width: 24rpx;
	height: 24rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transform: scale(0.85);
}

.cal-name {
	font-size: 20rpx;
	font-weight: 700;
	color: var(--text-muted);
	margin-bottom: 6rpx;
}

.calendar-day-card.active .cal-name {
	color: var(--text-dark);
}

.cal-date {
	font-size: 16rpx;
	color: var(--text-light);
	font-weight: bold;
}

.cal-badge {
	width: 8rpx;
	height: 8rpx;
	border-radius: 50%;
	background-color: transparent;
	margin-top: 10rpx;
}

.cal-badge.planned {
	background-color: #7D8F7B;
}

/* 详情头部微调 */
.detail-header {
	margin-bottom: 20rpx;
	margin-top: 10rpx;
}

.detail-sec-title {
	font-size: 26rpx;
	font-weight: 700;
	color: var(--text-dark);
}

/* 今日计划推荐卡 */
.today-plan-recommend-card {
	background-color: var(--card-bg);
	border-radius: 32rpx;
	padding: 30rpx;
	box-shadow: 0 10rpx 30rpx rgba(139, 126, 116, 0.06);
	border: 1px solid rgba(139, 126, 116, 0.08);
	display: flex;
	flex-direction: column;
}

.font-highlight {
	background: linear-gradient(to right, var(--primary-color), #7D8F7B);
	-webkit-background-clip: text;
	color: transparent;
}

/* 计划详情卡 */
.plan-detail-card {
	background-color: var(--card-bg);
	border-radius: 32rpx;
	padding: 30rpx;
	box-shadow: 0 8rpx 24rpx rgba(139, 126, 116, 0.03);
	border: 1px solid rgba(139, 126, 116, 0.05);
	display: flex;
	flex-direction: column;
}

.plan-card-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	border-bottom: 1px solid rgba(139, 126, 116, 0.08);
	padding-bottom: 20rpx;
	margin-bottom: 24rpx;
}

.plan-title {
	font-size: 28rpx;
	font-weight: 700;
	color: var(--text-dark);
	display: block;
}

.plan-sub {
	font-size: 20rpx;
	color: var(--text-light);
	margin-top: 4rpx;
	display: block;
}

.plan-actions {
	display: flex;
	gap: 20rpx;
}

.btn-action-text {
	font-size: 22rpx;
	color: var(--primary-color);
	font-weight: 700;
}

.btn-action-text.delete {
	color: var(--status-dirty);
}

/* 冲突预警卡 */
.conflict-warning-card {
	display: flex;
	background-color: rgba(200, 149, 149, 0.1);
	border: 1px dashed rgba(200, 149, 149, 0.3);
	border-radius: 16rpx;
	padding: 16rpx 20rpx;
	align-items: center;
	gap: 16rpx;
	margin-bottom: 24rpx;
}

.warning-emoji {
	font-size: 26rpx;
}

.warning-msg {
	font-size: 20rpx;
	color: var(--status-dirty);
	font-weight: bold;
}

/* 衣服滚动展示 */
.plan-cloths-scroll {
	width: 100%;
	margin-bottom: 24rpx;
	white-space: nowrap;
}

.plan-cloths-list {
	display: flex;
	gap: 20rpx;
	padding: 4rpx 0;
}

.plan-cloth-item {
	flex-shrink: 0;
	width: 140rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;
}

.plan-cloth-img {
	width: 100%;
	height: 140rpx;
	border-radius: 16rpx;
	background-color: var(--bg-color);
}

.plan-dirty-badge {
	position: absolute;
	top: -6rpx;
	right: -6rpx;
	background-color: var(--status-dirty);
	color: #FFFFFF;
	font-size: 16rpx;
	padding: 2rpx 8rpx;
	border-radius: 8rpx;
	font-weight: bold;
	transform: scale(0.9);
}

.plan-cloth-name {
	font-size: 18rpx;
	color: var(--text-dark);
	margin-top: 8rpx;
	text-align: center;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 100%;
}

/* 伴侣留言卡 */
.partner-note-card {
	background-color: var(--bg-color);
	border-radius: 20rpx;
	padding: 24rpx;
	margin-bottom: 30rpx;
	border: 1px solid rgba(139, 126, 116, 0.05);
}

.note-header {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 8rpx;
}

.note-avatar-emoji {
	font-size: 24rpx;
}

.note-label {
	font-size: 20rpx;
	color: var(--text-muted);
	font-weight: 700;
}

.note-text {
	font-size: 22rpx;
	color: var(--text-dark);
	line-height: 1.5;
	font-style: italic;
	display: block;
}

/* 按钮 */
.btn-wear-now {
	background-color: var(--primary-color);
	color: #FFFFFF;
	height: 84rpx;
	border-radius: 20rpx;
	font-size: 26rpx;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	border: none;
	box-shadow: 0 8rpx 20rpx rgba(139, 126, 116, 0.2);
}

.btn-wear-now::after {
	border: none;
}

/* 空白规划卡 */
.plan-empty-card {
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

.plan-empty-card:active {
	background-color: rgba(139, 126, 116, 0.02);
	transform: scale(0.99);
}

/* 今日打卡区 */
.today-outfit-section {
	margin-top: 20rpx;
}

.section-header {
	margin-bottom: 24rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.header-left {
	display: flex;
	align-items: center;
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

.btn-punch-add {
	font-size: 22rpx;
	color: var(--primary-color);
	font-weight: 700;
	background-color: var(--card-bg);
	border: 1px solid rgba(139, 126, 116, 0.1);
	padding: 10rpx 24rpx;
	border-radius: 30rpx;
	transition: all 0.2s;
}

.btn-punch-add:active {
	transform: scale(0.95);
	background-color: rgba(139, 126, 116, 0.03);
}

.outfit-records-list {
	display: flex;
	flex-direction: column;
	gap: 30rpx;
}

.tag-period {
	font-size: 22rpx;
	background-color: rgba(139, 126, 116, 0.06);
	padding: 4rpx 16rpx;
	border-radius: 12rpx;
	color: var(--primary-color);
	font-weight: 600;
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

.meta-right {
	display: flex;
	align-items: center;
	gap: 24rpx;
}

.btn-edit {
	font-size: 22rpx;
	color: var(--primary-color);
	padding: 8rpx 0;
	font-weight: 700;
}

.btn-delete {
	font-size: 22rpx;
	color: var(--status-dirty);
	padding: 8rpx 0;
	font-weight: 600;
}

.cloth-images-scroll {
	width: 100%;
	margin-bottom: 24rpx;
	white-space: nowrap;
}

.cloth-scroll-list {
	display: flex;
	gap: 20rpx;
	padding: 4rpx 0;
}

.grid-item-wrap {
	flex-shrink: 0;
	width: 160rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.grid-img-container {
	width: 100%;
	height: 160rpx;
	border-radius: 20rpx;
	overflow: hidden;
	position: relative;
}

.grid-img {
	width: 100%;
	height: 100%;
	background-color: var(--bg-color);
}

.laundry-overlay {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
	opacity: 0.8;
}

/* 如果未送洗，平日处于半隐形状态，点按时显示送洗诱导 */
.laundry-overlay:not(.is-dirty) {
	background-color: rgba(58, 53, 50, 0.0);
	opacity: 0;
}

.grid-img-container:active .laundry-overlay:not(.is-dirty) {
	opacity: 1;
	background-color: rgba(58, 53, 50, 0.45);
	backdrop-filter: blur(1px);
}

.grid-img-container:active .laundry-overlay:not(.is-dirty) .laundry-overlay-text {
	color: #FFFFFF;
}

.grid-img-container:active .laundry-overlay:not(.is-dirty) .laundry-overlay-icon {
	transform: scale(1.2);
}

/* 已经送入脏衣篓的样式：暖红色磨砂质感 */
.laundry-overlay.is-dirty {
	background-color: rgba(200, 149, 149, 0.6);
	backdrop-filter: blur(2px);
	opacity: 1;
}

.laundry-overlay-icon {
	font-size: 32rpx;
	margin-bottom: 2rpx;
	transition: transform 0.2s;
}

.laundry-overlay.is-dirty .laundry-overlay-icon {
	/* 🧺 摇晃微动效 */
	animation: swing 1.2s ease-in-out infinite alternate;
}

.laundry-overlay-text {
	font-size: 18rpx;
	color: var(--text-dark);
	font-weight: 700;
}

.laundry-overlay.is-dirty .laundry-overlay-text {
	color: #FFFFFF;
	text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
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
