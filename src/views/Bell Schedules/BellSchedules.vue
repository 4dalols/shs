<template>
  <div class="bellschedules">
    <div class="background-block" />

    <div class="main">
      <home-link class="home-link" :invert="false" />

      <div class="card">
        <schedule
          v-for="schedule in schedules.filter(schedule => schedule.modes.length > 0)"
          :key="schedule.name"
          :schedule="schedule"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia';
import HomeLink from '@/components/HomeLink.vue';
import useScheduleStore from '@/stores/schedules';
import Schedule from './Schedule.vue';

export default {
  components: { Schedule, HomeLink },
  computed: {
    ...mapState(useScheduleStore, ['schedules']),
  },
};
</script>

<style lang="sass" scoped>
@import '@/styles/style.sass'

.bellschedules
  .background-block
    +page-banner

  .main
    +page-content

    .home-link
      +page-home-link

    .card
      +page-content-card
      margin-bottom: 25px

</style>
