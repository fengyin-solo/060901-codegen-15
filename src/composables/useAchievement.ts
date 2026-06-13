import { ref } from 'vue'
import type { Room, Member, Topic, TopicType, Achievement, MemberAchievement, MemberStats } from '@/types'
import { ACHIEVEMENTS } from '@/types'
import { getRoomById, saveRoom } from '@/utils/storage'

const newlyUnlocked = ref<Achievement | null>(null)
const showUnlockModal = ref(false)
const achievementUpdateVersion = ref(0)

export function useAchievement() {
  const createInitialStats = (): MemberStats => ({
    topicsAdded: 0,
    topicsFlipped: 0,
    topicsByType: {
      trouble: 0,
      music: 0,
      gossip: 0,
      recommend: 0,
      deep: 0,
      silly: 0
    },
    firstFlipByType: {
      trouble: false,
      music: false,
      gossip: false,
      recommend: false,
      deep: false,
      silly: false
    },
    truthsChosen: 0,
    daresChosen: 0
  })

  const initMemberStats = (room: Room): Room => {
    room.members.forEach(member => {
      if (!member.stats) {
        member.stats = createInitialStats()
      }
    })
    if (!room.achievements) {
      room.achievements = []
    }
    return room
  }

  const getMemberById = (room: Room, memberId: string): Member | undefined => {
    return room.members.find(m => m.id === memberId)
  }

  const getMemberByName = (room: Room, name: string): Member | undefined => {
    return room.members.find(m => m.name === name)
  }

  const hasAchievement = (room: Room, memberId: string, achievementId: string): boolean => {
    return room.achievements.some(
      a => a.memberId === memberId && a.achievementId === achievementId
    )
  }

  const unlockAchievement = (
    room: Room,
    memberId: string,
    achievement: Achievement
  ): boolean => {
    if (hasAchievement(room, memberId, achievement.id)) {
      return false
    }

    const member = getMemberById(room, memberId)
    if (!member) return false

    const memberAchievement: MemberAchievement = {
      achievementId: achievement.id,
      memberId,
      memberName: member.name,
      unlockedAt: new Date().toISOString(),
      roomId: room.id
    }

    room.achievements.push(memberAchievement)
    saveRoom(room)

    newlyUnlocked.value = achievement
    showUnlockModal.value = true
    achievementUpdateVersion.value++

    setTimeout(() => {
      checkPartyLegendAchievement(room, memberId)
    }, 100)

    return true
  }

  const checkPartyLegendAchievement = (room: Room, memberId: string) => {
    const memberAchievements = room.achievements.filter(a => a.memberId === memberId)
    if (memberAchievements.length >= 10) {
      const legendAchievement = ACHIEVEMENTS.find(a => a.id === 'party_legend')
      if (legendAchievement && !hasAchievement(room, memberId, 'party_legend')) {
        unlockAchievement(room, memberId, legendAchievement)
      }
    }
  }

  const checkFirstFlipAchievements = (
    room: Room,
    memberId: string,
    topicType: TopicType
  ): Achievement[] => {
    const unlocked: Achievement[] = []
    const member = getMemberById(room, memberId)
    if (!member) return unlocked

    if (!member.stats.firstFlipByType[topicType]) {
      member.stats.firstFlipByType[topicType] = true
      
      const achievement = ACHIEVEMENTS.find(
        a => a.condition.type === 'first_flip' && a.condition.topicType === topicType
      )
      if (achievement && unlockAchievement(room, memberId, achievement)) {
        unlocked.push(achievement)
      }
    }

    return unlocked
  }

  const checkFlipCountAchievements = (
    room: Room,
    memberId: string,
    topicType: TopicType
  ): Achievement[] => {
    const unlocked: Achievement[] = []
    const member = getMemberById(room, memberId)
    if (!member) return unlocked

    member.stats.topicsFlipped++
    member.stats.topicsByType[topicType]++

    const typeCount = member.stats.topicsByType[topicType]
    const typeMasterAchievement = ACHIEVEMENTS.find(
      a => a.condition.type === 'flip_count' && 
           a.condition.topicType === topicType && 
           a.condition.count === typeCount
    )
    if (typeMasterAchievement && unlockAchievement(room, memberId, typeMasterAchievement)) {
      unlocked.push(typeMasterAchievement)
    }

    const totalCount = member.stats.topicsFlipped
    const milestoneAchievement = ACHIEVEMENTS.find(
      a => a.condition.type === 'flip_count' && 
           !a.condition.topicType && 
           a.condition.count === totalCount
    )
    if (milestoneAchievement && unlockAchievement(room, memberId, milestoneAchievement)) {
      unlocked.push(milestoneAchievement)
    }

    return unlocked
  }

  const checkAllTypesAchievement = (room: Room, memberId: string): Achievement | null => {
    const member = getMemberById(room, memberId)
    if (!member) return null

    const allTypesFlipped = Object.values(member.stats.firstFlipByType).every(v => v)
    if (allTypesFlipped) {
      const achievement = ACHIEVEMENTS.find(a => a.id === 'all_types')
      if (achievement && unlockAchievement(room, memberId, achievement)) {
        return achievement
      }
    }
    return null
  }

  const onTopicFlipped = (roomId: string, memberName: string, topic: Topic): Achievement[] => {
    const room = getRoomById(roomId)
    if (!room) return []

    initMemberStats(room)
    const member = getMemberByName(room, memberName)
    if (!member) return []

    const unlocked: Achievement[] = []

    const firstFlipAchievements = checkFirstFlipAchievements(room, member.id, topic.type)
    unlocked.push(...firstFlipAchievements)

    const flipCountAchievements = checkFlipCountAchievements(room, member.id, topic.type)
    unlocked.push(...flipCountAchievements)

    const allTypesAchievement = checkAllTypesAchievement(room, member.id)
    if (allTypesAchievement) {
      unlocked.push(allTypesAchievement)
    }

    saveRoom(room)
    return unlocked
  }

  const onTopicAdded = (roomId: string, memberName: string): Achievement[] => {
    const room = getRoomById(roomId)
    if (!room) return []

    initMemberStats(room)
    const member = getMemberByName(room, memberName)
    if (!member) return []

    member.stats.topicsAdded++

    const unlocked: Achievement[] = []
    const addCount = member.stats.topicsAdded

    const achievement = ACHIEVEMENTS.find(
      a => a.condition.type === 'add_count' && a.condition.count === addCount
    )
    if (achievement && unlockAchievement(room, member.id, achievement)) {
      unlocked.push(achievement)
    }

    saveRoom(room)
    return unlocked
  }

  const onTruthDareChosen = (roomId: string, memberName: string, choice: 'truth' | 'dare'): Achievement[] => {
    const room = getRoomById(roomId)
    if (!room) return []

    initMemberStats(room)
    const member = getMemberByName(room, memberName)
    if (!member) return []

    if (choice === 'truth') {
      member.stats.truthsChosen++
    } else {
      member.stats.daresChosen++
    }

    const unlocked: Achievement[] = []
    const count = choice === 'truth' ? member.stats.truthsChosen : member.stats.daresChosen

    const achievement = ACHIEVEMENTS.find(
      a => a.condition.type === 'truth_dare' && 
           a.condition.choice === choice && 
           a.condition.count === count
    )
    if (achievement && unlockAchievement(room, member.id, achievement)) {
      unlocked.push(achievement)
    }

    saveRoom(room)
    return unlocked
  }

  const getMemberAchievements = (room: Room, memberId: string): Achievement[] => {
    const memberAchievementIds = room.achievements
      .filter(a => a.memberId === memberId)
      .map(a => a.achievementId)
    
    return ACHIEVEMENTS.filter(a => memberAchievementIds.includes(a.id))
  }

  const getRoomAchievements = (room: Room): MemberAchievement[] => {
    return room.achievements || []
  }

  const getAchievementById = (id: string): Achievement | undefined => {
    return ACHIEVEMENTS.find(a => a.id === id)
  }

  const closeUnlockModal = () => {
    showUnlockModal.value = false
    newlyUnlocked.value = null
  }

  return {
    newlyUnlocked,
    showUnlockModal,
    achievementUpdateVersion,
    createInitialStats,
    initMemberStats,
    onTopicFlipped,
    onTopicAdded,
    onTruthDareChosen,
    getMemberAchievements,
    getRoomAchievements,
    getAchievementById,
    hasAchievement,
    closeUnlockModal
  }
}
