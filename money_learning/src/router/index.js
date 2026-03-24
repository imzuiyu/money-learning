import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'LoginPage', component: () => import('@/views/login/LoginPage.vue') },
    {
      path: '/', name: 'LayoutContainer',
      component: () => import('@/views/layout/LayoutContainer.vue'),
      redirect: '/homepage/coinbase',
      children: [
        {
          path: '/homepage/coinbase',
          component: () => import('@/views/coinbase/CoinBase.vue')
        },
        {
          path: '/homepage/timeline',
          component: () => import('@/views/timeline/TimeLine.vue')
        },
        {
          path: '/homepage/introduce',
          component: () => import('@/views/introduce/IntroducePage.vue')
        },
        // {
        //   path: '/user/avatar',
        //   component: () => import('@/views/user/UserAvatar.vue')
        // },
        // {
        //   path: '/user/password',
        //   component: () => import('@/views/user/UserPassword.vue')
        // }
      ]
    }
  ],
})

export default router
