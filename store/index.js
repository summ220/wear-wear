import { reactive, watch } from 'vue';

// 默认初始数据
const DEFAULT_CHARACTERS = [
  { id: 'char_1', name: '小拾(我)', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', gender: '女' },
  { id: 'char_2', name: '小衣(伴侣)', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', gender: '男' }
];

const DEFAULT_CLOTHINGS = [
  // 小拾的衣服
  {
    id: 'cloth_1',
    characterId: 'char_1',
    name: '莫兰迪燕麦色风衣',
    imageUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400',
    category: '外套',
    season: '秋',
    status: '在库',
    dirtyTime: null,
    price: 699,
    createTime: Date.now() - 10 * 24 * 3600 * 1000
  },
  {
    id: 'cloth_2',
    characterId: 'char_1',
    name: '简约白打底T恤',
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400',
    category: '上装',
    season: '春',
    status: '在库',
    dirtyTime: null,
    price: 99,
    createTime: Date.now() - 9 * 24 * 3600 * 1000
  },
  {
    id: 'cloth_3',
    characterId: 'char_1',
    name: '复古高腰直筒牛仔裤',
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
    category: '下装',
    season: '四季',
    status: '脏衣篓',
    dirtyTime: Date.now() - 4 * 24 * 3600 * 1000, // 4天前扔进脏衣篓的，触发超时提醒
    price: 299,
    createTime: Date.now() - 8 * 24 * 3600 * 1000
  },
  {
    id: 'cloth_4',
    characterId: 'char_1',
    name: '温柔针织开衫',
    imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400',
    category: '外套',
    season: '春',
    status: '在库',
    dirtyTime: null,
    price: 199,
    createTime: Date.now() - 7 * 24 * 3600 * 1000
  },
  {
    id: 'cloth_5',
    characterId: 'char_1',
    name: '德训运动鞋',
    imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400',
    category: '鞋履',
    season: '四季',
    status: '脏衣篓',
    dirtyTime: Date.now() - 1 * 24 * 3600 * 1000,
    createTime: Date.now() - 6 * 24 * 3600 * 1000
  },

  // 小衣的衣服
  {
    id: 'cloth_6',
    characterId: 'char_2',
    name: '经典黑色卫衣',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400',
    category: '上装',
    season: '秋',
    status: '在库',
    dirtyTime: null,
    createTime: Date.now() - 5 * 24 * 3600 * 1000
  },
  {
    id: 'cloth_7',
    characterId: 'char_2',
    name: '工装束脚裤',
    imageUrl: 'https://images.unsplash.com/photo-1517423568366-8b83523034fd?w=400',
    category: '下装',
    season: '春',
    status: '在库',
    dirtyTime: null,
    createTime: Date.now() - 4 * 24 * 3600 * 1000
  }
];

const DEFAULT_OUTFITS = [
  {
    id: 'outfit_1',
    characterId: 'char_1',
    name: '日常春季出游装',
    clothingIds: ['cloth_2', 'cloth_4'],
    season: '春',
    isFavorite: true,
    creatorId: 'char_1',
    createTime: Date.now() - 5 * 24 * 3600 * 1000
  },
  {
    id: 'outfit_2',
    characterId: 'char_1',
    name: '秋日质感风衣穿搭',
    clothingIds: ['cloth_1', 'cloth_2', 'cloth_3'],
    season: '秋',
    isFavorite: false,
    creatorId: 'char_2', // 伴侣帮忙搭配的
    createTime: Date.now() - 3 * 24 * 3600 * 1000
  }
];

const DEFAULT_RECORDS = [
  {
    id: 'rec_1',
    characterId: 'char_1',
    date: getOffsetDateString(-2),
    outfitId: 'outfit_1',
    clothingIds: ['cloth_2', 'cloth_4'],
    weather: '晴 22℃',
    note: '去公园散步，这套针织开衫很温柔～',
    createTime: Date.now() - 2 * 24 * 3600 * 1000
  },
  {
    id: 'rec_2',
    characterId: 'char_1',
    date: getOffsetDateString(-1),
    outfitId: null,
    clothingIds: ['cloth_2', 'cloth_3'], // 临时搭配
    weather: '多云 18℃',
    note: '随便穿的一天，直筒牛仔裤百搭。',
    createTime: Date.now() - 1 * 24 * 3600 * 1000
  }
];

const DEFAULT_WISHLIST = [
  {
    id: 'wish_1',
    characterId: 'char_1',
    name: '赫本风小黑裙',
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400',
    category: '上装',
    season: '夏',
    price: 299,
    isBought: false,
    createTime: Date.now()
  },
  {
    id: 'wish_2',
    characterId: 'char_2',
    name: '复古老爹鞋',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    category: '鞋履',
    season: '四季',
    price: 499,
    isBought: false,
    createTime: Date.now()
  }
];

const DEFAULT_LAUNDRY_CONFIG = {
  maxDirtyCount: 3,         // 脏衣服达到3件提醒
  dirtyDaysThreshold: 3      // 脏衣服超过3天未洗提醒
};

const DEFAULT_WEEKLY_PLANS = [
  {
    id: 'plan_default_1',
    characterId: 'char_1',
    dayOfWeek: 1, // 周一
    outfitId: 'outfit_1',
    clothingIds: ['cloth_2', 'cloth_4'],
    plannerId: 'char_2', // 伴侣帮忙规划的
    note: '周一上班，记得穿暖和点哦 🧣'
  }
];

// 工具函数：获取相对当前日期偏移的日期字符串 YYYY-MM-DD
function getOffsetDateString(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const date = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${date}`;
}

// 从 LocalStorage 加载或初始化
const storageKey = 'wear_waer_data_v1';
const localData = uni.getStorageSync(storageKey);

const state = reactive(localData || {
  characters: DEFAULT_CHARACTERS,
  currentCharacterId: 'char_1',
  clothings: DEFAULT_CLOTHINGS,
  outfits: DEFAULT_OUTFITS,
  records: DEFAULT_RECORDS,
  wishlist: DEFAULT_WISHLIST,
  weeklyPlans: DEFAULT_WEEKLY_PLANS,
  dashboardCategories: ['外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居'],
  laundryConfig: DEFAULT_LAUNDRY_CONFIG,
  shareCode: 'W8A3R9' // 模拟云端共享码
});

// 兼容老数据结构
if (!state.weeklyPlans) {
  state.weeklyPlans = DEFAULT_WEEKLY_PLANS;
}
if (!state.dashboardCategories) {
  state.dashboardCategories = ['外套', '上装', '下装', '裙装', '鞋履', '包袋', '配饰', '帽子', '内衣/家居'];
}
state.clothings.forEach(c => {
  if (c.price === undefined) {
    c.price = 0;
  }
});

// 监听 state 自动保存到 Storage
watch(() => state, (newVal) => {
  uni.setStorageSync(storageKey, JSON.parse(JSON.stringify(newVal)));
}, { deep: true });

// 辅助 Getter
const getters = {
  // 当前选择的角色对象
  get currentCharacter() {
    return state.characters.find(c => c.id === state.currentCharacterId) || state.characters[0];
  },
  // 当前角色的衣服
  get currentClothings() {
    return state.clothings.filter(c => c.characterId === state.currentCharacterId);
  },
  // 当前角色的脏衣物
  get currentDirtyClothings() {
    return getters.currentClothings.filter(c => c.status === '脏衣篓');
  },
  // 当前角色在库（可穿）的衣物
  get currentAvailableClothings() {
    return getters.currentClothings.filter(c => c.status === '在库');
  },
  // 当前角色的穿搭方案
  get currentOutfits() {
    return state.outfits.filter(o => o.characterId === state.currentCharacterId);
  },
  // 当前角色的心愿单
  get currentWishlist() {
    return state.wishlist.filter(w => w.characterId === state.currentCharacterId && !w.isBought);
  },
  // 当前角色的穿搭历史
  get currentRecords() {
    return state.records.filter(r => r.characterId === state.currentCharacterId);
  },
  // 获取所有单品的穿搭次数映射表
  get clothingWearCounts() {
    const counts = {};
    state.clothings.forEach(c => {
      counts[c.id] = 0;
    });
    state.records.forEach(r => {
      if (r.clothingIds) {
        r.clothingIds.forEach(id => {
          counts[id] = (counts[id] || 0) + 1;
        });
      }
    });
    return counts;
  },
  // 当前角色的周穿搭计划
  get currentWeeklyPlans() {
    return state.weeklyPlans.filter(p => p.characterId === state.currentCharacterId);
  },
  // 衣服性价比与断舍离分析看板数据
  get cpwAnalysis() {
    const currentClothings = getters.currentClothings || [];
    const counts = getters.clothingWearCounts;
    
    let totalSpend = 0;
    const valuableList = [];
    const coldClothings = [];
    const now = Date.now();
    const thirtyDays = 30 * 24 * 3600 * 1000;
    
    currentClothings.forEach(c => {
      const price = Number(c.price) || 0;
      totalSpend += price;
      
      const wearCount = counts[c.id] || 0;
      
      if (price > 0 && wearCount > 0) {
        valuableList.push({
          id: c.id,
          name: c.name,
          imageUrl: c.imageUrl,
          price,
          wearCount,
          cpw: Number((price / wearCount).toFixed(1))
        });
      }
      
      if (c.status === '在库' && wearCount === 0 && (now - c.createTime) > thirtyDays) {
        const daysInWardrobe = Math.floor((now - c.createTime) / (24 * 3600 * 1000));
        coldClothings.push({
          id: c.id,
          name: c.name,
          imageUrl: c.imageUrl,
          price,
          days: daysInWardrobe
        });
      }
    });
    
    const topValuable = valuableList
      .sort((a, b) => a.cpw - b.cpw)
      .slice(0, 3);
      
    return {
      totalSpend,
      topValuable,
      coldClothings
    };
  }
};

// 操作 Actions
const actions = {
  // 切换角色
  switchCharacter(id) {
    if (state.characters.some(c => c.id === id)) {
      state.currentCharacterId = id;
    }
  },

  // 添加新角色
  addCharacter({ name, avatar, gender }) {
    const newChar = {
      id: 'char_' + Date.now(),
      name: name || '新成员',
      avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      gender: gender || '保密',
      spaceId: 'space_1'
    };
    state.characters.push(newChar);
    return newChar;
  },

  // 修改角色
  updateCharacter(id, updates) {
    const char = state.characters.find(c => c.id === id);
    if (char) {
      Object.assign(char, updates);
    }
  },

  // 删除角色
  deleteCharacter(id) {
    if (state.characters.length <= 1) {
      uni.showToast({ title: '至少保留一个角色', icon: 'none' });
      return;
    }
    state.characters = state.characters.filter(c => c.id !== id);
    state.clothings = state.clothings.filter(c => c.characterId !== id);
    state.outfits = state.outfits.filter(o => o.characterId !== id);
    state.records = state.records.filter(r => r.characterId !== id);
    state.wishlist = state.wishlist.filter(w => w.characterId !== id);
    if (state.currentCharacterId === id) {
      state.currentCharacterId = state.characters[0].id;
    }
  },

  // 添加衣服
  addClothing({ name, imageUrl, category, season, price }) {
    const newClothing = {
      id: 'cloth_' + Date.now(),
      characterId: state.currentCharacterId,
      name: name || '未命名衣物',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400', // 默认衣物图
      category: category || '上装',
      season: season || '四季',
      status: '在库',
      dirtyTime: null,
      price: Number(price) || 0,
      createTime: Date.now()
    };
    state.clothings.push(newClothing);
    return newClothing;
  },

  // 补录或修改衣服价格
  updateClothingPrice(id, price) {
    const item = state.clothings.find(c => c.id === id);
    if (item) {
      item.price = Number(price) || 0;
    }
  },

  // 编辑更新衣服基础信息
  updateClothingDetail(id, updates) {
    const item = state.clothings.find(c => c.id === id);
    if (item) {
      if (updates.name !== undefined) item.name = updates.name;
      if (updates.imageUrl !== undefined) item.imageUrl = updates.imageUrl;
      if (updates.category !== undefined) item.category = updates.category;
      if (updates.season !== undefined) item.season = updates.season;
      if (updates.price !== undefined) item.price = Number(updates.price) || 0;
    }
  },

  // 移进/移出脏衣篓、或改变衣服状态
  updateClothingStatus(id, status) {
    const item = state.clothings.find(c => c.id === id);
    if (item) {
      item.status = status;
      if (status === '脏衣篓') {
        item.dirtyTime = Date.now();
      } else {
        item.dirtyTime = null;
      }
    }
  },

  // 批量洗净当前角色的衣服
  washAllCurrentDirty() {
    state.clothings.forEach(c => {
      if (c.characterId === state.currentCharacterId && c.status === '脏衣篓') {
        c.status = '在库';
        c.dirtyTime = null;
      }
    });
    uni.showToast({ title: '已全部洗净归库～', icon: 'success' });
  },

  // 删除衣服
  deleteClothing(id) {
    state.clothings = state.clothings.filter(c => c.id !== id);
    // 同时更新包含该衣服的穿搭方案
    state.outfits.forEach(o => {
      o.clothingIds = o.clothingIds.filter(cid => cid !== id);
    });
  },

  // 添加穿搭方案
  addOutfit({ name, clothingIds, season }) {
    const newOutfit = {
      id: 'outfit_' + Date.now(),
      characterId: state.currentCharacterId,
      name: name || '新搭配方案',
      clothingIds: clothingIds || [],
      season: season || '春',
      isFavorite: false,
      creatorId: state.currentCharacterId,
      createTime: Date.now()
    };
    state.outfits.push(newOutfit);
    return newOutfit;
  },

  // 修改穿搭方案
  updateOutfit(id, updates) {
    const outfit = state.outfits.find(o => o.id === id);
    if (outfit) {
      if (updates.name !== undefined) outfit.name = updates.name;
      if (updates.clothingIds !== undefined) outfit.clothingIds = updates.clothingIds;
      if (updates.season !== undefined) outfit.season = updates.season;
    }
  },

  // 切换收藏状态
  toggleOutfitFavorite(id) {
    const outfit = state.outfits.find(o => o.id === id);
    if (outfit) {
      outfit.isFavorite = !outfit.isFavorite;
    }
  },

  // 删除搭配
  deleteOutfit(id) {
    state.outfits = state.outfits.filter(o => o.id !== id);
  },

  // 记录穿搭历史
  addRecord({ date, outfitId, clothingIds, weather, note, period }) {
    // 检查今天特定时段是否已有记录，若有则覆盖，若无则新建
    const targetDate = date || getOffsetDateString(0);
    const targetPeriod = period || '全天';
    const existingIndex = state.records.findIndex(r => r.characterId === state.currentCharacterId && r.date === targetDate && r.period === targetPeriod);
    
    const recordData = {
      id: 'rec_' + Date.now(),
      characterId: state.currentCharacterId,
      date: targetDate,
      period: targetPeriod,
      outfitId: outfitId || null,
      clothingIds: clothingIds || [],
      weather: weather || '晴 20℃',
      note: note || '',
      createTime: Date.now()
    };

    if (existingIndex > -1) {
      state.records[existingIndex] = recordData;
    } else {
      state.records.push(recordData);
    }
    return recordData;
  },

  // 删除穿搭记录
  deleteRecord(id) {
    state.records = state.records.filter(r => r.id !== id);
  },

  // 添加心愿单
  addWish({ name, imageUrl, category, season, price }) {
    const newWish = {
      id: 'wish_' + Date.now(),
      characterId: state.currentCharacterId,
      name: name || '想买的衣服',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400',
      category: category || '上装',
      season: season || '四季',
      price: Number(price) || 0,
      isBought: false,
      createTime: Date.now()
    };
    state.wishlist.push(newWish);
    return newWish;
  },

  // 买下心愿衣物（转入衣橱）
  buyWish(id) {
    const wish = state.wishlist.find(w => w.id === id);
    if (wish) {
      wish.isBought = true;
      // 自动转入衣橱
      this.addClothing({
        name: wish.name,
        imageUrl: wish.imageUrl,
        category: wish.category,
        season: wish.season
      });
      uni.showToast({ title: '已购入并归入衣橱！', icon: 'success' });
    }
  },

  // 删除心愿
  deleteWish(id) {
    state.wishlist = state.wishlist.filter(w => w.id !== id);
  },

  // 更新配置
  updateLaundryConfig(config) {
    Object.assign(state.laundryConfig, config);
  },

  // 保存周穿搭计划
  saveWeeklyPlan({ dayOfWeek, outfitId, clothingIds, note, plannerId }) {
    const existingIndex = state.weeklyPlans.findIndex(p => p.characterId === state.currentCharacterId && p.dayOfWeek === Number(dayOfWeek));
    
    const planData = {
      id: 'plan_' + Date.now(),
      characterId: state.currentCharacterId,
      dayOfWeek: Number(dayOfWeek),
      outfitId: outfitId || null,
      clothingIds: clothingIds || [],
      plannerId: plannerId || state.currentCharacterId,
      note: note || '',
      updateTime: Date.now()
    };

    if (existingIndex > -1) {
      state.weeklyPlans[existingIndex] = planData;
    } else {
      state.weeklyPlans.push(planData);
    }
    return planData;
  },

  // 删除周穿搭计划
  deleteWeeklyPlan(id) {
    state.weeklyPlans = state.weeklyPlans.filter(p => p.id !== id);
  },

  // 更新数据看板自定义展示品类
  updateDashboardCategories(list) {
    state.dashboardCategories = list || [];
  }
};

// 洗衣提醒检测引擎
const laundryReminder = {
  check() {
    const dirtyItems = getters.currentDirtyClothings;
    const config = state.laundryConfig;
    
    let isTriggered = false;
    let title = '';
    let message = '';
    let reasonType = ''; // 'count' | 'time' | 'both'

    // 1. 件数检测
    const countTrigger = dirtyItems.length >= config.maxDirtyCount;

    // 2. 超时检测 (最久脏衣未洗天数)
    let maxDays = 0;
    let oldestItemName = '';
    const now = Date.now();
    
    dirtyItems.forEach(item => {
      if (item.dirtyTime) {
        const days = (now - item.dirtyTime) / (24 * 3600 * 1000);
        if (days > maxDays) {
          maxDays = days;
          oldestItemName = item.name;
        }
      }
    });

    const timeTrigger = maxDays >= config.dirtyDaysThreshold;

    if (countTrigger && timeTrigger) {
      isTriggered = true;
      reasonType = 'both';
      title = '脏衣篓爆满 & 有衣服等不及啦';
      message = `当前已有 ${dirtyItems.length} 件脏衣，且“${oldestItemName}”已入篓 ${Math.floor(maxDays)} 天。快带它们去洗个热水澡吧～`;
    } else if (countTrigger) {
      isTriggered = true;
      reasonType = 'count';
      title = '脏衣积攒较多';
      message = `脏衣篓已有 ${dirtyItems.length} 件衣服，达到了您设置的提醒阈值（${config.maxDirtyCount}件）。今天抽空洗一下吧？`;
    } else if (timeTrigger) {
      isTriggered = true;
      reasonType = 'time';
      title = '衣服呼唤清洗';
      message = `“${oldestItemName}”已经在脏衣篓睡了 ${Math.floor(maxDays)} 天啦。它在呼唤阳光和香喷喷的泡泡～`;
    } else if (dirtyItems.length > 0) {
      isTriggered = false;
      reasonType = 'normal';
      title = '衣服等候清洗';
      message = `当前脏衣篓积攒了 ${dirtyItems.length} 件衣物。点击我查看脏衣明细，或一键洗净归库～`;
    }

    return {
      isTriggered,
      title,
      message,
      reasonType,
      dirtyCount: dirtyItems.length,
      oldestDays: Math.floor(maxDays)
    };
  }
};

export default {
  state,
  getters,
  actions,
  laundryReminder
};
