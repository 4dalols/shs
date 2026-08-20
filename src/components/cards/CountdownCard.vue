<template>
  <card v-show="showCard">
    <div class="container">
      <div class="message">
        <br>
          <h3 style="margin-bottom: 0px">{{ message ?? `Countdown to ${untilDate}` }}</h3>
        <br>
      </div>
      <div class="time">
        <div v-for="(time, name) in timeLeft" :key="name" class="inner">
          <div class="number">{{ time }}</div>
          <p class="unit">{{ time === '01' ? name.slice(0, -1) : time === '00' ? name : name }}</p>
        </div>
      </div>
    </div>
  </card>
</template>

<script>
import Card from '@/components/Card.vue';
import { millisecondsToDuration, padTwoDigits } from '@/utils/util';

export default {
  components: { Card },
  props: {
    untilDate: { type: String, required: true }, // example "May 22, 2021"
    message: { type: String, required: false },
  },
  data() {
    return {
      formattedUntilDate: new Date(this.untilDate),
      timeLeft: {
        days: '00',
        hours: '00',
        minutes: '00',
      },
    };
  },
  mounted() {
    setInterval(() => {
      this.getTimeLeft();
    }, 1000);
  },
  methods: {
    getTimeLeft() {
      const untilDate = new Date(this.untilDate);
      untilDate.setHours(11, 40, 0, 0);
      const goalTime = untilDate.getTime();
      const now = new Date().getTime();
      const { days, hours, minutes } = millisecondsToDuration(goalTime - now);

      this.timeLeft.days = padTwoDigits(days);
      this.timeLeft.hours = padTwoDigits(hours);
      this.timeLeft.minutes = padTwoDigits(minutes);
    },
  },
  computed: {
    showCard() {
      const today = new Date().getTime();
      return today < this.formattedUntilDate.getTime();
    },
  },
};
</script>

<style lang="sass" scoped>
a
  color: var(--color)
.container
  display: flex
  align-items: center
  text-decoration: none
  justify-content: center
  flex-direction: column
  color: var(--primary)
  .message
    font-size: .85em
    text-align: left
    text-align: center
  .time
    display: flex
    .inner
      display: flex
      margin-left: 10px
      padding-bottom: 20px
      .number
        font-size: 2em
        font-weight: 600
        margin: 0 5px
        color: var(--color)
        background-color: rgba(var(--color), 100)
</style>
