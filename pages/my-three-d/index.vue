<template>
  <main class="my-three-d-page">
    <header class="page-heading">
      <p class="eyebrow">THƯ VIỆN CỦA BẠN</p>
      <h1>Mô hình 3D</h1>
      <p class="intro">Một góc nhỏ để lưu và khám phá các mô hình của bạn.</p>
    </header>

    <section class="object-grid" aria-label="Danh sách mô hình 3D">
      <article
        v-for="object in listObjectThreeD"
        :key="object.id"
        class="object-card"
        :aria-label="object.name || 'Ô trống'"
      >
        <component :is="object.component" v-if="object.component" />
        <div v-else class="empty-object" aria-hidden="true"></div>
      </article>
    </section>
  </main>
</template>

<script setup lang="ts">
import Banana from '~/components/ThreeDObject/Banana.vue';
import CharacterFbx from '~/components/ThreeDObject/CharacterFbx.vue';

const listObjectThreeD = [
  { id: 'banana', name: 'Nải chuối', component: Banana },
  { id: 'character', name: 'Karakter', component: CharacterFbx },
  { id: 'empty-2', name: '', component: null },
  { id: 'empty-3', name: '', component: null },
  { id: 'empty-4', name: '', component: null },
  { id: 'empty-5', name: '', component: null },
  { id: 'empty-6', name: '', component: null },
  { id: 'empty-7', name: '', component: null },
  { id: 'empty-8', name: '', component: null },
]
</script>

<style scoped>
.my-three-d-page {
  min-height: 100vh;
  padding: clamp(2rem, 6vw, 5rem);
  color: #26351f;
  background: #f7f8f3;
}

.page-heading {
  max-width: 720px;
  margin: 0 auto 2.5rem;
  text-align: center;
}

.eyebrow {
  margin: 0 0 0.75rem;
  color: #82906f;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

h1 {
  margin: 0;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(2.25rem, 5vw, 3.5rem);
  font-weight: 500;
}

.intro {
  margin: 0.8rem 0 0;
  color: #798170;
  font-size: 0.98rem;
}

.object-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(250px, 1fr));
  gap: 1.5rem;
  width: min(100%, 1500px);
  margin: 0 auto;
  overflow-x: auto;
  padding: 0.75rem;
}

.object-card {
  min-width: 250px;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 1.25rem;
  background: #fff;
  box-shadow: 0 12px 32px rgb(47 61 37 / 9%), 0 2px 8px rgb(47 61 37 / 4%);
}

.empty-object {
  width: 100%;
  height: 100%;
}

@media (max-width: 560px) {
  .my-three-d-page {
    padding: 2.5rem 1rem;
  }

  .object-grid {
    grid-template-columns: repeat(4, minmax(250px, 1fr));
  }
}
</style>
