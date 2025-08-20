import { t } from "i18next";

export const NAV_ITEMS = {
  home: {
    id: 'home',
    position: 'top',
    path: '/home',
    name: t('sidebar.agentBuilder.agentBuilder'),
    imgSrc: '/img/main/main-gentoo-agent.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
    child: [
      {
        parentId: 'home',
        id: 'home-agent',
        path: '/home?mode=agent',
        name: t('sidebar.agentBuilder.guidelines'),
        accessLevel: 0,
        exceptPartnerType: [] as string[],
        mode: 'agent',
        action: 'navigate' as const,
      },
      {
        parentId: 'home',
        id: 'home-admin',
        path: '/home?mode=admin',
        name: t('sidebar.agentBuilder.createGuideline'),
        accessLevel: 0,
        exceptPartnerType: [] as string[],
        mode: 'admin',
        action: 'navigate' as const,    
      },
    ],
  },
  designMode: {
    id: 'designMode',
    position: 'top',
    path: '/home/agent/custom',
    name: t('sidebar.designMode'),
    imgSrc: '/img/main/main-designmode.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
  },
  dashboard: {
    id: 'dashboard',
    position: 'top',
    path: '/home/dashboard',
    name: t('sidebar.dashboard'),
    imgSrc: '/img/main/main-dashboard.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
  },
  analytics: {
    id: 'analytics',
    position: 'top',
    path: '/home/analytics',
    name: t('sidebar.analytics.analytics'),
    imgSrc: '/img/main/main-analytics.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
    child: [
      {
        parentId: 'analytics',
        id: 'analytics-conversations',
        path: '/home/analytics/conversations',
        name: t('sidebar.analytics.conversations'),
        accessLevel: 0,
        exceptPartnerType: [] as string[],
        action: 'navigate' as const,
      },
      {
        parentId: 'analytics',
        id: 'analytics-insights',
        path: '/home/analytics/insights',
        name: t('sidebar.analytics.insights'),
        accessLevel: 0,
        exceptPartnerType: [] as string[],
        action: 'navigate' as const,
      },
      {
        parentId: 'analytics',
        id: 'analytics-insights-test',
        path: '/home/analytics/insights/test',
        name: t('sidebar.analytics.insights'),
        accessLevel: 0,
        exceptPartnerType: [] as string[],
        action: 'navigate' as const,
      }
    ]
  },
  tutorial: {
    id: 'tutorial',
    position: 'bottom',
    path: '/home/tutorial',
    name: t('sidebar.tutorial'),
    imgSrc: '/img/main/main-tutorial.png',
    accessLevel: 0,
    exceptPartnerType: ['shopifyTest'] as string[],
    action: 'openTutorial' as const,
  },
  zendesk: {
    id: 'zendesk',
    position: 'bottom',
    path: '#',
    name: t('other.zendesk.subTitle'),
    imgSrc: '/img/main/main-zendesk.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'openZendesk' as const,
  },
  setting: {
    id: 'setting',
    position: 'bottom',
    path: '/setting',
    name: t('sidebar.settings.title'),
    imgSrc: '/img/main/main-setting.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
  },
};

export const TOP_NAV_ITEMS = {
  '/home': {
    title: t('sidebar.agentBuilder.agentBuilder'),
    iconUrl: '/img/main/main-gentoo-agent.png',
  },
  '/home/agent/custom': {
          title: t('sidebar.designMode'),
          iconUrl: '/img/main/main-designmode.png',
  },
  '/home/dashboard': {
          title: t('sidebar.dashboard'),
          iconUrl: '/img/main/main-dashboard.png',
  },
  '/home/analytics/conversations': {
          title: t('sidebar.analytics.analytics'),
          iconUrl: '/img/main/main-analytics.png',
  },
  '/home/analytics/insights': {
          title: t('sidebar.analytics.analytics'),
          iconUrl: '/img/main/main-analytics.png',
  },
  '/home/analytics/insights/test': {
          title: t('sidebar.analytics.analytics'),
          iconUrl: '/img/main/main-analytics.png',
  },
  '/setting/plans': {
          title: t('sidebar.settings.plan'),
          iconUrl: '/img/main/main-plans.png',  
  },
  '/setting/experiment': {
          title: t('sidebar.lab'),
          iconUrl: '/img/main/main-experiment.png',
  },
  '/home/tutorial': {
          title: t('sidebar.tutorial'),
          iconUrl: '/img/main/main-tutorial.png',
  },
  '/setting/usage': {
          title: t('sidebar.settings.usage'),
          iconUrl: '/img/main/main-usage.png',
  },
  '/setting/billing': {
          title: t('sidebar.settings.billing'),
          iconUrl: '/img/main/main-billing.png',
  },
  '/setting': {
          title: t('sidebar.settings.general'),
          iconUrl: '/img/main/main-general.png',
  },
}