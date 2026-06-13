<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRoom } from '@/composables/useRoom'
import { useGame } from '@/composables/useGame'
import { useExpire } from '@/composables/useExpire'
import { useAchievement } from '@/composables/useAchievement'
import FlipCard from '@/components/FlipCard.vue'
import MemberAvatar from '@/components/MemberAvatar.vue'
import AchievementBadge from '@/components/AchievementBadge.vue'
import AchievementUnlockModal from '@/components/AchievementUnlockModal.vue'
import type { Topic, Achievement } from '@/types'
import { ACHIEVEMENTS } from '@/types'

const route = useRoute()
const router = useRouter()
const { currentRoom, resetGame, endGame, loadRooms, loadRoom } = useRoom()
const { 
  currentTopic, 
  isFlipping, 
  isShuffling, 
  showTruthOrDare, 
  currentPlayer,
  progress,
  flipNextCard, 
  emergencyPick, 
  shuffleCards,
  getCurrentPlayer,
  handleTruthDareChoice,
  closeTruthOrDare
} = useGame()
const { isRoomExpired } = useExpire()
const { newlyUnlocked, showUnlockModal, closeUnlockModal, getMemberAchievements, getRoomAchievements, achievementUpdateVersion } = useAchievement()

const showAchievements = ref(false)
const selectedMemberId = ref<string | null>(null)

const roomId = computed(() => route.params.id as string)
const showEndConfirm = ref(false)
const showResetConfirm = ref(false)

const currentPlayerName = computed(() => {
  if (currentRoom.value) {
    return getCurrentPlayer(currentRoom.value)
  }
  return ''
})

const hasUnflippedTopics = computed(() => {
  if (!currentRoom.value) return false
  return currentRoom.value.topics.some((t: Topic) => !t.isFlipped)
})

const totalAchievements = computed(() => ACHIEVEMENTS.length)

const unlockedAchievementsCount = computed(() => {
  if (!currentRoom.value) return 0
  return getRoomAchievements(currentRoom.value).length
})

const selectedMemberAchievements = computed(() => {
  if (!currentRoom.value || !selectedMemberId.value) return []
  return getMemberAchievements(currentRoom.value, selectedMemberId.value)
})

const selectedMember = computed(() => {
  if (!currentRoom.value || !selectedMemberId.value) return null
  return currentRoom.value.members.find(m => m.id === selectedMemberId.value)
})

const isMemberUnlocked = (achievement: Achievement): boolean => {
  if (!selectedMemberId.value) return false
  return selectedMemberAchievements.value.some(a => a.id === achievement.id)
}

const viewMemberAchievements = (memberId: string) => {
  selectedMemberId.value = memberId
  showAchievements.value = true
}

onMounted(() => {
  loadRooms()
  const success = loadRoom(roomId.value)
  if (!success) {
    router.push('/')
    return
  }
  
  if (currentRoom.value && isRoomExpired(currentRoom.value.expiresAt)) {
    alert('房间已过期，话题已自动消失')
    router.push('/')
    return
  }
})

watch(achievementUpdateVersion, () => {
  loadRoom(roomId.value)
})

const handleFlipCard = () => {
  if (isFlipping.value || isShuffling.value) return
  
  const topic = flipNextCard(roomId.value)
  if (!topic) {
    alert('所有话题都聊完了！点急救试试吧～')
  }
}

const handleEmergency = () => {
  if (isFlipping.value || isShuffling.value) return
  
  const topic = emergencyPick(roomId.value)
  if (topic) {
    currentTopic.value = topic
    showTruthOrDare.value = true
  }
}

const handleShuffle = () => {
  if (isFlipping.value || isShuffling.value) return
  
  if (confirm('重新洗牌会重置所有话题，确定吗？')) {
    shuffleCards(roomId.value)
  }
}

const handleEndGame = () => {
  if (confirm('确定要结束游戏吗？')) {
    endGame(roomId.value)
    showEndConfirm.value = false
    router.push(`/room/${roomId.value}`)
  }
}

const handleResetGame = () => {
  if (confirm('确定要重新开始吗？所有话题会被重置。')) {
    resetGame(roomId.value)
    showResetConfirm.value = false
    router.push(`/room/${roomId.value}`)
  }
}

const goBack = () => {
  router.push(`/room/${roomId.value}`)
}

const handleChoice = (choice: 'talk' | 'truth' | 'dare') => {
  if (choice === 'dare') {
    handleTruthDareChoice(roomId.value, 'dare')
    alert('大胆去做吧！记得拍视频留证据 📸')
  } else if (choice === 'truth') {
    handleTruthDareChoice(roomId.value, 'truth')
    alert('说真话的孩子运气不会太差 👀')
  } else {
    closeTruthOrDare()
  }
}
</script>

<template>
  <div 
    v-if="currentRoom"
    class="game-page min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white"
  >
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-10 left-10 text-6xl opacity-20 animate-pulse">✨</div>
      <div class="absolute top-20 right-20 text-5xl opacity-20 animate-pulse" style="animation-delay: 0.5s">🌟</div>
      <div class="absolute bottom-20 left-20 text-5xl opacity-20 animate-pulse" style="animation-delay: 1s">💫</div>
      <div class="absolute bottom-10 right-10 text-6xl opacity-20 animate-pulse" style="animation-delay: 1.5s">🎆</div>
    </div>

    <div class="relative z-10 max-w-4xl mx-auto px-4 py-6">
      <div class="flex items-center justify-between mb-6">
        <button 
          class="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          @click="goBack"
        >
          <span>←</span>
          <span>返回房间</span>
        </button>
        
        <div class="text-center">
          <h1 class="text-xl font-bold">{{ currentRoom.name }}</h1>
          <div class="text-sm text-white/60">🎴 游戏进行中</div>
        </div>
        
        <button 
          class="flex items-center gap-1 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          @click="showAchievements = true; selectedMemberId = null"
        >
          <span>🏆</span>
          <span class="text-sm">{{ unlockedAchievementsCount }}/{{ totalAchievements }}</span>
        </button>
      </div>

      <div class="bg-white/10 backdrop-blur-md rounded-2xl p-4 mb-6">
        <div class="flex justify-between items-center mb-2">
          <span class="text-sm text-white/80">游戏进度</span>
          <span class="text-sm font-mono">{{ progress.flipped }} / {{ progress.total }}</span>
        </div>
        <div class="h-3 bg-white/20 rounded-full overflow-hidden">
          <div 
            class="h-full bg-gradient-to-r from-green-400 to-teal-400 rounded-full transition-all duration-500"
            :style="{ width: `${progress.percentage}%` }"
          ></div>
        </div>
        <div class="mt-2 text-right text-xs text-white/60">
          {{ progress.percentage }}% 完成
        </div>
      </div>

      <div class="mb-8">
        <h3 class="text-sm font-medium text-white/80 mb-3 text-center flex items-center justify-center gap-2">
          <span>👥</span> 轮流顺序
          <span class="text-xs text-white/60">(点击头像查看成就)</span>
        </h3>
        <div class="flex justify-center flex-wrap gap-2">
          <div 
            v-for="(member, index) in currentRoom.members" 
            :key="member.id"
            class="relative cursor-pointer"
            @click="viewMemberAchievements(member.id)"
          >
            <div 
              class="transition-all duration-300 hover:scale-105"
              :class="{
                'scale-110': index === (currentRoom.currentTurn % currentRoom.members.length)
              }"
            >
              <MemberAvatar 
                :name="member.name"
                :avatar="member.avatar"
                :is-host="member.isHost"
                size="sm"
              />
            </div>
            <div 
              v-if="index === (currentRoom.currentTurn % currentRoom.members.length)"
              class="absolute -top-2 left-1/2 transform -translate-x-1/2 text-lg animate-bounce"
            >
              👇
            </div>
            <div 
              v-if="member.stats && getMemberAchievements(currentRoom, member.id).length > 0"
              class="absolute -bottom-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center text-xs font-bold text-gray-800 shadow"
            >
              {{ getMemberAchievements(currentRoom, member.id).length }}
            </div>
          </div>
        </div>
      </div>

      <div 
        class="relative mb-8 cursor-pointer select-none"
        @click="handleFlipCard"
        :class="{ 'pointer-events-none': isFlipping || isShuffling }"
      >
        <FlipCard 
          :topic="currentTopic"
          :is-flipping="isFlipping"
          :player-name="currentPlayerName"
        />
        
        <div 
          v-if="isShuffling"
          class="absolute inset-0 flex items-center justify-center bg-black/50 rounded-3xl"
        >
          <div class="text-center">
            <div class="text-5xl animate-spin mb-2">🎴</div>
            <div class="text-xl font-bold">洗牌中...</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-3 mb-6">
        <button 
          class="px-4 py-4 bg-white/10 backdrop-blur-md rounded-2xl hover:bg-white/20 transition-all flex flex-col items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!hasUnflippedTopics || isFlipping || isShuffling"
          @click="handleFlipCard"
        >
          <span class="text-3xl">🎴</span>
          <span class="text-sm font-medium">翻牌</span>
        </button>
        
        <button 
          class="px-4 py-4 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl hover:opacity-90 transition-all flex flex-col items-center gap-1 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="isFlipping || isShuffling"
          @click="handleEmergency"
        >
          <span class="text-3xl animate-pulse">🆘</span>
          <span class="text-sm font-medium">急救</span>
        </button>
        
        <button 
          class="px-4 py-4 bg-white/10 backdrop-blur-md rounded-2xl hover:bg-white/20 transition-all flex flex-col items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="isFlipping || isShuffling"
          @click="handleShuffle"
        >
          <span class="text-3xl">🔄</span>
          <span class="text-sm font-medium">重洗</span>
        </button>
      </div>

      <div class="flex gap-3">
        <button 
          class="flex-1 px-4 py-3 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-all text-sm"
          @click="showResetConfirm = true"
        >
          🔄 重新开始
        </button>
        <button 
          class="flex-1 px-4 py-3 bg-red-500/80 hover:bg-red-500 rounded-xl transition-all text-sm"
          @click="showEndConfirm = true"
        >
          ⏹️ 结束游戏
        </button>
      </div>
    </div>

    <div 
      v-if="showTruthOrDare && currentTopic"
      class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl text-center">
        <div class="text-5xl mb-4">🎯</div>
        <h3 class="text-xl font-bold text-gray-800 mb-2">
          轮到 {{ currentPlayer }} 啦！
        </h3>
        <p class="text-gray-600 mb-6">
          翻到了：<span class="font-medium">{{ currentTopic.content }}</span>
        </p>
        
        <p class="text-sm text-gray-500 mb-4">请选择：</p>
        
        <div class="space-y-3">
          <button 
            class="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            @click="handleChoice('talk')"
          >
            <span class="text-xl">💬</span>
            聊聊这个话题
          </button>
          
          <button 
            class="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            @click="handleChoice('truth')"
          >
            <span class="text-xl">🤥</span>
            真心话
          </button>
          
          <button 
            class="w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            @click="handleChoice('dare')"
          >
            <span class="text-xl">🎲</span>
            大冒险
          </button>
        </div>
        
        <button 
          class="mt-4 text-sm text-gray-400 hover:text-gray-600"
          @click="closeTruthOrDare"
        >
          跳过
        </button>
      </div>
    </div>

    <div 
      v-if="showEndConfirm"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="showEndConfirm = false"
    >
      <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center">
        <div class="text-5xl mb-4">😢</div>
        <h3 class="text-xl font-bold text-gray-800 mb-2">结束游戏？</h3>
        <p class="text-gray-500 text-sm mb-6">
          结束后可以回到房间查看聊过的话题
        </p>
        
        <div class="flex gap-3">
          <button 
            class="flex-1 px-4 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            @click="showEndConfirm = false"
          >
            继续玩
          </button>
          <button 
            class="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            @click="handleEndGame"
          >
            结束
          </button>
        </div>
      </div>
    </div>

    <div 
      v-if="showResetConfirm"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="showResetConfirm = false"
    >
      <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center">
        <div class="text-5xl mb-4">🔄</div>
        <h3 class="text-xl font-bold text-gray-800 mb-2">重新开始？</h3>
        <p class="text-gray-500 text-sm mb-6">
          所有话题会被重置，可以重新洗牌翻牌
        </p>
        
        <div class="flex gap-3">
          <button 
            class="flex-1 px-4 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            @click="showResetConfirm = false"
          >
            取消
          </button>
          <button 
            class="flex-1 px-4 py-3 bg-purple-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            @click="handleResetGame"
          >
            重新开始
          </button>
        </div>
      </div>
    </div>

    <div 
      v-if="showAchievements && currentRoom"
      class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      @click.self="showAchievements = false; selectedMemberId = null"
    >
      <div class="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[85vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span>🏆</span>
            {{ selectedMember ? `${selectedMember.name} 的成就` : '成就墙' }}
          </h2>
          <button 
            class="text-gray-400 hover:text-gray-600 text-xl"
            @click="showAchievements = false; selectedMemberId = null"
          >
            ✕
          </button>
        </div>

        <div v-if="!selectedMember" class="mb-4">
          <p class="text-sm text-gray-500 mb-3">选择成员查看其成就：</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="member in currentRoom.members"
              :key="member.id"
              class="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all"
              :class="selectedMemberId === member.id 
                ? 'bg-purple-500 text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'"
              @click="selectedMemberId = member.id"
            >
              <span>{{ member.avatar }}</span>
              <span class="text-sm">{{ member.name }}</span>
              <span 
                v-if="getMemberAchievements(currentRoom, member.id).length > 0"
                class="text-xs px-1.5 py-0.5 rounded-full"
                :class="selectedMemberId === member.id ? 'bg-white/30' : 'bg-yellow-400 text-gray-800'"
              >
                {{ getMemberAchievements(currentRoom, member.id).length }}
              </span>
            </button>
          </div>
        </div>

        <div v-if="selectedMember" class="text-center mb-4">
          <div class="text-4xl mb-1">{{ selectedMember.avatar }}</div>
          <div class="font-bold text-gray-800">{{ selectedMember.name }}</div>
          <div class="text-sm text-gray-500">
            已解锁 {{ selectedMemberAchievements.length }}/{{ totalAchievements }} 个成就
          </div>
        </div>

        <div class="grid grid-cols-4 gap-3">
          <AchievementBadge
            v-for="achievement in ACHIEVEMENTS"
            :key="achievement.id"
            :achievement="achievement"
            :unlocked="selectedMember ? isMemberUnlocked(achievement) : false"
            size="md"
            show-name
            :show-description="false"
          />
        </div>

        <div v-if="selectedMember && selectedMemberAchievements.length === 0" class="text-center py-8">
          <div class="text-5xl mb-3">🔒</div>
          <p class="text-gray-500">还没有解锁任何成就，继续加油！</p>
        </div>

        <div v-if="!selectedMember" class="mt-4 pt-4 border-t border-gray-100">
          <h3 class="text-sm font-medium text-gray-700 mb-3">最近解锁</h3>
          <div v-if="getRoomAchievements(currentRoom).length > 0" class="space-y-2">
            <div 
              v-for="ma in getRoomAchievements(currentRoom).slice(-5).reverse()"
              :key="ma.achievementId + ma.unlockedAt"
              class="flex items-center gap-3 p-2 bg-gray-50 rounded-lg"
            >
              <span class="text-xl">{{ ACHIEVEMENTS.find(a => a.id === ma.achievementId)?.icon }}</span>
              <div class="flex-1">
                <div class="text-sm font-medium text-gray-800">
                  {{ ACHIEVEMENTS.find(a => a.id === ma.achievementId)?.name }}
                </div>
                <div class="text-xs text-gray-500">{{ ma.memberName }}</div>
              </div>
            </div>
          </div>
          <div v-else class="text-center py-4 text-gray-500 text-sm">
            还没有人解锁成就
          </div>
        </div>
      </div>
    </div>

    <AchievementUnlockModal
      :achievement="newlyUnlocked"
      :visible="showUnlockModal"
      @close="closeUnlockModal"
    />
  </div>
</template>
