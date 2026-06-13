import { ref, computed } from 'vue'
import type { Room, Topic } from '@/types'
import { getRoomById, saveRoom } from '@/utils/storage'
import { getRandomBackupQuestion } from '@/topics'
import { getRandomItem } from '@/utils/helpers'
import { useAchievement } from '@/composables/useAchievement'

export function useGame() {
  const { onTopicFlipped, onTruthDareChosen, initMemberStats } = useAchievement()
  
  const currentTopic = ref<Topic | null>(null)
  const isFlipping = ref(false)
  const isShuffling = ref(false)
  const showTruthOrDare = ref(false)
  const currentPlayer = ref<string>('')

  const getCurrentTopic = (room: Room): Topic | undefined => {
    if (room.shuffledTopics.length === 0) return undefined
    const topicId = room.shuffledTopics[room.currentTurn % room.shuffledTopics.length]
    return room.topics.find(t => t.id === topicId)
  }

  const getCurrentPlayer = (room: Room): string => {
    if (room.members.length === 0) return ''
    const memberIndex = room.currentTurn % room.members.length
    return room.members[memberIndex].name
  }

  const flipNextCard = (roomId: string): Topic | null => {
    const room = getRoomById(roomId)
    if (!room || room.status !== 'playing') return null

    const unflippedTopics = room.topics.filter(t => !t.isFlipped)
    if (unflippedTopics.length === 0) {
      return null
    }

    isFlipping.value = true
    
    const topic = getCurrentTopic(room)
    const playerName = getCurrentPlayer(room)
    
    if (topic) {
      topic.isFlipped = true
      topic.flippedBy = playerName
      currentTopic.value = topic
    }

    room.currentTurn++
    initMemberStats(room)
    saveRoom(room)
    
    currentPlayer.value = playerName
    showTruthOrDare.value = true

    if (topic) {
      setTimeout(() => {
        onTopicFlipped(roomId, playerName, topic)
      }, 800)
    }

    setTimeout(() => {
      isFlipping.value = false
    }, 600)

    return topic || null
  }

  const emergencyPick = (roomId: string): Topic | null => {
    const room = getRoomById(roomId)
    if (!room) return null

    const playerName = getCurrentPlayer(room)
    const unflippedTopics = room.topics.filter(t => !t.isFlipped)
    
    if (unflippedTopics.length > 0) {
      const randomTopic = getRandomItem(unflippedTopics)
      randomTopic.isFlipped = true
      randomTopic.flippedBy = playerName
      currentTopic.value = randomTopic
      currentPlayer.value = playerName
      initMemberStats(room)
      saveRoom(room)
      
      setTimeout(() => {
        onTopicFlipped(roomId, playerName, randomTopic)
      }, 800)
      
      return randomTopic
    } else {
      const backupQuestion = getRandomBackupQuestion()
      const emergencyTopic: Topic = {
        id: 'emergency-' + Date.now(),
        roomId,
        content: backupQuestion,
        type: 'silly',
        author: '急救箱',
        isAnonymous: true,
        isFlipped: true,
        flippedBy: playerName,
        createdAt: new Date().toISOString(),
        color: '#FFD93D'
      }
      currentTopic.value = emergencyTopic
      currentPlayer.value = playerName
      
      setTimeout(() => {
        onTopicFlipped(roomId, playerName, emergencyTopic)
      }, 800)
      
      return emergencyTopic
    }
  }

  const shuffleCards = (roomId: string): boolean => {
    const room = getRoomById(roomId)
    if (!room || room.status !== 'playing') return false

    isShuffling.value = true
    
    room.topics.forEach(t => t.isFlipped = false)
    const shuffledIds = [...room.topics].sort(() => Math.random() - 0.5).map(t => t.id)
    room.shuffledTopics = shuffledIds
    room.currentTurn = 0
    
    saveRoom(room)

    setTimeout(() => {
      isShuffling.value = false
    }, 1000)

    return true
  }

  const progress = computed(() => {
    if (!currentTopic.value) return { flipped: 0, total: 0, percentage: 0 }
    const room = getRoomById(currentTopic.value.roomId)
    if (!room) return { flipped: 0, total: 0, percentage: 0 }
    const flipped = room.topics.filter(t => t.isFlipped).length
    const total = room.topics.length
    return {
      flipped,
      total,
      percentage: total > 0 ? Math.round((flipped / total) * 100) : 0
    }
  })

  const handleTruthDareChoice = (roomId: string, choice: 'truth' | 'dare') => {
    if (currentPlayer.value) {
      onTruthDareChosen(roomId, currentPlayer.value, choice)
    }
    showTruthOrDare.value = false
  }

  const closeTruthOrDare = () => {
    showTruthOrDare.value = false
  }

  return {
    currentTopic,
    isFlipping,
    isShuffling,
    showTruthOrDare,
    currentPlayer,
    progress,
    flipNextCard,
    emergencyPick,
    shuffleCards,
    getCurrentTopic,
    getCurrentPlayer,
    handleTruthDareChoice,
    closeTruthOrDare
  }
}
