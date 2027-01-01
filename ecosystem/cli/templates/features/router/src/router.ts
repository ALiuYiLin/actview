import { createRouter, createWebHistory } from '@actview/router'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/about', name: 'about', component: AboutPage },
  ],
})
