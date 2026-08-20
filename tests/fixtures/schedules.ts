import { ScheduleCollection } from '@/utils/types';

// A minimal set of schedules used so that the tests don't depend on the real (frequently
// updated) contents of src/data/schedules.json
const schedules: ScheduleCollection[] = [
  {
    name: 'Standard Schedule',
    isSpecial: false,
    dates: ['weekdays'],
    modes: [
      {
        name: 'Normal',
        start: ['8:30', '9:26', '10:18'],
        end: ['9:21', '10:13', '11:05'],
        periods: ['1', '2', '3'],
      },
      {
        name: 'Half Periods',
        start: ['8:30', '9:01'],
        end: ['8:54', '9:21'],
        periods: ['1A', '1B'],
      },
    ],
  },
  {
    name: 'Finals',
    isSpecial: true,
    dates: ['12/19/2018-12/21/2018'],
    modes: [
      {
        name: 'Normal',
        start: ['8:30', '10:10', '11:50'],
        end: ['10:00', '11:40', '13:20'],
        periods: [['1', '2', '4'], ['3', '7', '5'], ['8', '6', '!Makeup']],
      },
    ],
  },
  {
    name: 'No School',
    isSpecial: false,
    dates: ['weekends', '1/1/2019'],
    modes: [], // an empty list of modes indicates there is no school
  },
];

export default schedules;
