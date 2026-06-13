<script setup lang="ts">
import { computed } from 'vue'
import type { Achievement } from '@/types'
import { RARITY_GRADIENTS, RARITY_NAMES, RARITY_COLORS } from '@/types'

const props = defineProps<{
  achievement: Achievement | null
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const gradientClass = computed(() => {
  if (!props.achievement) return ''
  return RARITY_GRADIENTS[props.achievement.rarity]
})

const borderColor = computed(() => {
  if (!props.achievement) return ''
  return RARITY_COLORS[props.achievement.rarity]
})

const rarityLabel = computed(() => {
  if (!props.achievement) return ''
  return RARITY_NAMES[props.achievement.rarity]
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div 
        v-if="visible && achievement"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click.self="emit('close')"
      >
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
        
        <div class="relative z-10 text-center">
          <div class="absolute -top-20 left-1/2 -translate-x-1/2 flex gap-4">
            <span class="text-4xl animate-bounce" style="animation-delay: 0s">✨</span>
            <span class="text-5xl animate-bounce" style="animation-delay: 0.1s">🌟</span>
            <span class="text-4xl animate-bounce" style="animation-delay: 0.2s">✨</span>
          </div>
          
          <div 
            class="bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full animate-bounce-in"
            :style="{ borderTop: `4px solid ${borderColor}` }"
          >
            <div class="text-sm text-gray-500 mb-2">🎉 恭喜获得新成就！</div>
            
            <div class="mb-4">
              <div 
                class="w-24 h-24 mx-auto rounded-full flex items-center justify-center text-5xl bg-gradient-to-br shadow-xl animate-pulse-slow"
                :class="gradientClass"
                :style="{ border: `4px solid ${borderColor}` }"
              >
                {{ achievement.icon }}
              </div>
            </div>
            
            <h2 
              class="text-2xl font-bold mb-2"
              :style="{ color: borderColor }"
            >
              {{ achievement.name }}
            </h2>
            
            <p class="text-gray-600 mb-4">{{ achievement.description }}</p>
            
            <div 
              class="inline-block px-3 py-1 rounded-full text-sm font-medium text-white bg-gradient-to-r mb-6"
              :class="gradientClass"
            >
              {{ rarityLabel }}成就
            </div>
            
            <div class="flex justify-center gap-2 mb-4">
              <span class="text-2xl animate-spin-slow">🎊</span>
              <span class="text-2xl animate-spin-slow" style="animation-direction: reverse">🎊</span>
              <span class="text-2xl animate-spin-slow">🎊</span>
            </div>
            
            <button 
              class="w-full py-3 bg-gradient-to-r text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
              :class="gradientClass"
              @click="emit('close')"
            >
              太棒了！
            </button>
          </div>
          
          <div class="absolute -bottom-16 left-1/2 -translate-x-1/2 flex gap-4">
            <span class="text-3xl animate-bounce" style="animation-delay: 0.3s">🎉</span>
            <span class="text-4xl animate-bounce" style="animation-delay: 0.4s">🏆</span>
            <span class="text-3xl animate-bounce" style="animation-delay: 0.5s">🎉</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .animate-bounce-in,
.modal-leave-to .animate-bounce-in {
  transform: scale(0.5);
  opacity: 0;
}

.animate-bounce-in {
  animation: bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@keyframes bounceIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.animate-pulse-slow {
  animation: pulseSlow 2s ease-in-out infinite;
}

@keyframes pulseSlow {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 30px 10px rgba(255, 255, 255, 0.2);
  }
}

.animate-spin-slow {
  animation: spinSlow 3s linear infinite;
}

@keyframes spinSlow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
