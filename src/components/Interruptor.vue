<script setup>
defineProps({ modelValue: Boolean, etiqueta: String, ayuda: String })
defineEmits(['update:modelValue'])
</script>

<template>
  <label class="sw">
    <span class="sw__txt">
      <strong>{{ etiqueta }}</strong>
      <small v-if="ayuda">{{ ayuda }}</small>
    </span>
    <input type="checkbox" role="switch" class="sr" :checked="modelValue" @change="$emit('update:modelValue', $event.target.checked)" />
    <span class="sw__pista" aria-hidden="true"><span class="sw__bola"></span></span>
  </label>
</template>

<style scoped>
.sw { display: flex; align-items: center; gap: 14px; cursor: pointer; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--linea); background: #fff; }
.sw__txt { flex: 1; display: grid; gap: 2px; }
.sw__txt strong { font-size: 15px; color: var(--tinta); }
.sw__txt small { font-size: 13px; color: var(--suave); }
.sw__pista { width: 48px; height: 28px; flex: none; border-radius: 99px; background: #d4d4e0; position: relative; transition: background .2s ease; }
.sw__bola { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25); transition: transform .2s ease; }
input:checked + .sw__pista { background: var(--primario); }
input:checked + .sw__pista .sw__bola { transform: translateX(20px); }
input:focus-visible + .sw__pista { outline: 3px solid var(--estrella); outline-offset: 2px; }
</style>
