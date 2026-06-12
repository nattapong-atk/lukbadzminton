// PROTOTYPE routes — throwaway, dev-only. Delete with the prototypes they serve.
import type { ComponentOptions } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

const PrototypeRouter: RouteRecordRaw[] = [
  {
    path: '/prototype/prepare',
    name: 'PreparePrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/prepare/PreparePrototypePage.vue'),
    meta: {
      title: 'Prototype — Prepare'
    }
  },
  {
    path: '/prototype/play-console',
    name: 'PlayConsolePrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/play-console/PlayConsolePrototypePage.vue'),
    meta: {
      title: 'Prototype — Play Console'
    }
  },
  {
    path: '/prototype/sessions',
    name: 'SessionListPrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/sessions/SessionListPrototypePage.vue'),
    meta: {
      title: 'Prototype — Sessions'
    }
  },
  {
    path: '/prototype/session-create',
    name: 'SessionCreatePrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/session-create/SessionCreatePrototypePage.vue'),
    meta: {
      title: 'Prototype — Create Session'
    }
  },
  {
    path: '/prototype/roster',
    name: 'RosterPrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/roster/RosterPrototypePage.vue'),
    meta: {
      title: 'Prototype — Roster'
    }
  },
  {
    path: '/prototype/scoreboard',
    name: 'ScoreboardPrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/scoreboard/ScoreboardPrototypePage.vue'),
    meta: {
      title: 'Prototype — Scoreboard'
    }
  },
  {
    path: '/prototype/settlement',
    name: 'SettlementPrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/settlement/SettlementPrototypePage.vue'),
    meta: {
      title: 'Prototype — Settlement'
    }
  },
  {
    path: '/prototype/rank',
    name: 'RankPrototypePage',
    component: (): ComponentOptions => import('@/pages/prototype/rank/RankPrototypePage.vue'),
    meta: {
      title: 'Prototype — Rank'
    }
  }
]

export default PrototypeRouter
