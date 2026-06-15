<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-800">
    <nav class="bg-white border-b border-neutral-200 py-4 px-6">
      <div class="max-w-xl mx-auto">
        <div class="font-semibold text-neutral-800 tracking-tight">
          Todo List
        </div>
      </div>
    </nav>

    <main class="py-6 px-4">
      <router-view />
    </main>
  </div>
</template>
