export interface Room {
  id: string
  name: string
  code: string
  createdAt: string
  expiresAt: string
  status: 'preparing' | 'playing' | 'ended'
  currentTurn: number
  members: Member[]
  topics: Topic[]
  shuffledTopics: string[]
  achievements: MemberAchievement[]
}

export interface Member {
  id: string
  roomId: string
  name: string
  avatar: string
  isHost: boolean
  stats: MemberStats
}

export interface MemberStats {
  topicsAdded: number
  topicsFlipped: number
  topicsByType: Record<TopicType, number>
  firstFlipByType: Record<TopicType, boolean>
  truthsChosen: number
  daresChosen: number
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  type: 'topic_type' | 'milestone' | 'special'
  topicType?: TopicType
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  condition: AchievementCondition
}

export interface AchievementCondition {
  type: 'first_flip' | 'flip_count' | 'add_count' | 'truth_dare' | 'all_types' | 'special'
  topicType?: TopicType
  count?: number
  choice?: 'truth' | 'dare'
}

export interface MemberAchievement {
  achievementId: string
  memberId: string
  memberName: string
  unlockedAt: string
  roomId: string
}

export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary'

export interface Topic {
  id: string
  roomId: string
  content: string
  type: TopicType
  author: string
  isAnonymous: boolean
  isFlipped: boolean
  flippedBy?: string
  createdAt: string
  color: string
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_trouble',
    name: '首次爆料',
    description: '第一次翻到「最近烦心事」话题',
    icon: '💥',
    type: 'topic_type',
    topicType: 'trouble',
    rarity: 'common',
    condition: { type: 'first_flip', topicType: 'trouble' }
  },
  {
    id: 'first_music',
    name: '音乐先锋',
    description: '第一次翻到「想安利的歌」话题',
    icon: '🎵',
    type: 'topic_type',
    topicType: 'music',
    rarity: 'common',
    condition: { type: 'first_flip', topicType: 'music' }
  },
  {
    id: 'first_gossip',
    name: '八卦先锋',
    description: '第一次翻到「八卦时间」话题',
    icon: '☕',
    type: 'topic_type',
    topicType: 'gossip',
    rarity: 'common',
    condition: { type: 'first_flip', topicType: 'gossip' }
  },
  {
    id: 'first_recommend',
    name: '安利先锋',
    description: '第一次翻到「求推荐」话题',
    icon: '💡',
    type: 'topic_type',
    topicType: 'recommend',
    rarity: 'common',
    condition: { type: 'first_flip', topicType: 'recommend' }
  },
  {
    id: 'first_deep',
    name: '深度探索者',
    description: '第一次翻到「深度话题」',
    icon: '🤔',
    type: 'topic_type',
    topicType: 'deep',
    rarity: 'common',
    condition: { type: 'first_flip', topicType: 'deep' }
  },
  {
    id: 'first_silly',
    name: '搞怪先锋',
    description: '第一次翻到「搞怪话题」',
    icon: '🤪',
    type: 'topic_type',
    topicType: 'silly',
    rarity: 'common',
    condition: { type: 'first_flip', topicType: 'silly' }
  },
  {
    id: 'trouble_master',
    name: '树洞达人',
    description: '累计翻到5个烦心事话题',
    icon: '🌳',
    type: 'milestone',
    topicType: 'trouble',
    rarity: 'rare',
    condition: { type: 'flip_count', topicType: 'trouble', count: 5 }
  },
  {
    id: 'music_master',
    name: '最会安利',
    description: '累计翻到5个音乐话题',
    icon: '🎸',
    type: 'milestone',
    topicType: 'music',
    rarity: 'rare',
    condition: { type: 'flip_count', topicType: 'music', count: 5 }
  },
  {
    id: 'gossip_master',
    name: '瓜田王者',
    description: '累计翻到5个八卦话题',
    icon: '🍉',
    type: 'milestone',
    topicType: 'gossip',
    rarity: 'rare',
    condition: { type: 'flip_count', topicType: 'gossip', count: 5 }
  },
  {
    id: 'recommend_master',
    name: '种草达人',
    description: '累计翻到5个推荐话题',
    icon: '🌱',
    type: 'milestone',
    topicType: 'recommend',
    rarity: 'rare',
    condition: { type: 'flip_count', topicType: 'recommend', count: 5 }
  },
  {
    id: 'deep_master',
    name: '灵魂拷问官',
    description: '累计翻到5个深度话题',
    icon: '🔮',
    type: 'milestone',
    topicType: 'deep',
    rarity: 'rare',
    condition: { type: 'flip_count', topicType: 'deep', count: 5 }
  },
  {
    id: 'silly_master',
    name: '快乐源泉',
    description: '累计翻到5个搞怪话题',
    icon: '🎉',
    type: 'milestone',
    topicType: 'silly',
    rarity: 'rare',
    condition: { type: 'flip_count', topicType: 'silly', count: 5 }
  },
  {
    id: 'all_types',
    name: '全能玩家',
    description: '翻遍所有6种题型',
    icon: '🏆',
    type: 'special',
    rarity: 'epic',
    condition: { type: 'all_types' }
  },
  {
    id: 'flip_10',
    name: '翻牌达人',
    description: '累计翻牌10次',
    icon: '🎴',
    type: 'milestone',
    rarity: 'rare',
    condition: { type: 'flip_count', count: 10 }
  },
  {
    id: 'flip_20',
    name: '翻牌大师',
    description: '累计翻牌20次',
    icon: '👑',
    type: 'milestone',
    rarity: 'epic',
    condition: { type: 'flip_count', count: 20 }
  },
  {
    id: 'add_5',
    name: '话题贡献者',
    description: '累计添加5个话题',
    icon: '✍️',
    type: 'milestone',
    rarity: 'rare',
    condition: { type: 'add_count', count: 5 }
  },
  {
    id: 'add_10',
    name: '话题生产者',
    description: '累计添加10个话题',
    icon: '📝',
    type: 'milestone',
    rarity: 'epic',
    condition: { type: 'add_count', count: 10 }
  },
  {
    id: 'truth_5',
    name: '真心英雄',
    description: '选择5次真心话',
    icon: '💝',
    type: 'milestone',
    rarity: 'rare',
    condition: { type: 'truth_dare', choice: 'truth', count: 5 }
  },
  {
    id: 'dare_5',
    name: '冒险家',
    description: '选择5次大冒险',
    icon: '🎲',
    type: 'milestone',
    rarity: 'rare',
    condition: { type: 'truth_dare', choice: 'dare', count: 5 }
  },
  {
    id: 'party_legend',
    name: '聚会传奇',
    description: '解锁10个以上成就',
    icon: '🌟',
    type: 'special',
    rarity: 'legendary',
    condition: { type: 'special' }
  }
]

export const RARITY_COLORS: Record<AchievementRarity, string> = {
  common: '#9CA3AF',
  rare: '#3B82F6',
  epic: '#8B5CF6',
  legendary: '#F59E0B'
}

export const RARITY_GRADIENTS: Record<AchievementRarity, string> = {
  common: 'from-gray-400 to-gray-500',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-yellow-400 to-orange-500'
}

export const RARITY_NAMES: Record<AchievementRarity, string> = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说'
}

export type TopicType = 'trouble' | 'music' | 'gossip' | 'recommend' | 'deep' | 'silly'

export interface TopicTemplate {
  type: TopicType
  name: string
  emoji: string
  description: string
  questions: string[]
}

export const TOPIC_COLORS: Record<TopicType, string> = {
  trouble: '#FF6B6B',
  music: '#FFD93D',
  gossip: '#FF85A2',
  recommend: '#6BCB77',
  deep: '#9D4EDD',
  silly: '#4ECDC4'
}

export const TOPIC_EMOJIS: Record<TopicType, string> = {
  trouble: '😤',
  music: '🎵',
  gossip: '☕',
  recommend: '💡',
  deep: '🤔',
  silly: '🤪'
}

export const AVATAR_EMOJIS = [
  '😀', '😎', '🥳', '🤗', '😇', '🤩', '😜', '🤭',
  '🐱', '🐶', '🐼', '🦊', '🐨', '🐯', '🦁', '🐸'
]
