<script setup lang="ts">
import { computed } from 'vue'
import type { Achievement } from '@/types'
import { RARITY_COLORS, RARITY_GRADIENTS, RARITY_NAMES } from '@/types'

const props = defineProps<{
  achievement: Achievement
  unlocked?: boolean
  size?: 'sm' | 'md' | 'lg'
  showName?: boolean
  showDescription?: boolean
}>()

const emit = defineEmits<{
  click: [achievement: Achievement]
}>()

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm': return 'w-10 h-10 text-lg'
    case 'lg': return 'w-20 h-20 text-4xl'
    case 'md':
    default: return 'w-14 h-14 text-2xl'
  }
})

const gradientClass = computed(() => {
  if (!props.unlocked) return 'from-gray-300 to-gray-400'
  return RARITY_GRADIENTS[props.achievement.rarity]
})

const borderColor = computed(() => {
  if (!props.unlocked) return '#D1D5DB'
  return RARITY_COLORS[props.achievement.rarity]
})

const rarityLabel = computed(() => RARITY_NAMES[props.achievement.rarity])
</script>

<template>
  <div 
    class="achievement-badge flex flex-col items-center gap-1 cursor-pointer transition-transform hover:scale-105"
    @click="emit('click', achievement)"
  >
    <div 
      class="relative rounded-full flex items-center justify-center shadow-lg bg-gradient-to-br transition-all"
      :class="[sizeClasses, gradientClass]"
      :style="{ 
        border: `3px solid ${borderColor}`,
        opacity: unlocked ? 1 : 0.5,
        filter: unlocked ? 'none' : 'grayscale(100%)'
      }"
    >
      <span class="drop-shadow-md">{{ achievement.icon }}</span>
      <div 
        v-if="unlocked"
        class="absolute inset-0 rounded-full animate-ping opacity-20"
        :class="`bg-gradient-to-br ${gradientClass}`"
      ></div>
    </div>
    
    <div v-if="showName" class="text-center">
      <div 
        class="text-sm font-medium"
        :style="{ color: unlocked ? borderColor : '#9CA3AF' }"
      >
        {{ achievement.name }}
      </div>
      <div 
        v-if="showDescription" 
        class="text-xs text-gray-500 mt-0.5 max-w-[120px]"
      >
        {{ achievement.description }}
      </div>
      <div 
        class="text-xs mt-0.5 px-1.5 py-0.5 rounded-full inline-block"
        :class="unlocked ? `bg-gradient-to-r ${gradientClass} text-white` : 'bg-gray-200 text-gray-500'"
      >
        {{ rarityLabel }}
      </div>
    </div>
  </div>
</template>
