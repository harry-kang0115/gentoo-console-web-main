import { t } from "i18next";

export const NAV_ITEMS = {
  test: {
    id: 'test',
    position: 'top',
    path: '/test',
    name: t('sidebar.agentBuilder.agentBuilder'),
    imgSrc: '/img/main/main-gentoo-agent.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
    child: [
      {
        parentId: 'test',
        id: 'test-agent',
        path: '/test?mode=agent',
        name: t('sidebar.agentBuilder.guidelines'),
        accessLevel: 0,
        exceptPartnerType: [] as string[],
        mode: 'agent',
        action: 'navigate' as const,
      },
      {
        parentId: 'test',
        id: 'test-admin',
        path: '/test?mode=admin',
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
    path: '/test/agent/custom',
    name: t('sidebar.designMode'),
    imgSrc: '/img/main/main-designmode.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
  },
  dashboard: {
    id: 'dashboard',
    position: 'top',
    path: '/test/dashboard',
    name: t('sidebar.dashboard'),
    imgSrc: '/img/main/main-dashboard.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
  },
  analytics: {
    id: 'analytics',
    position: 'top',
    path: '/test/analytics',
    name: t('sidebar.analytics'),
    imgSrc: '/img/main/main-analytics.png',
    accessLevel: 0,
    exceptPartnerType: [] as string[],
    action: 'navigate' as const,
  },
  tutorial: {
    id: 'tutorial',
    position: 'bottom',
    path: '/test/tutorial',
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
  '/test': {
    title: t('sidebar.agentBuilder.agentBuilder'),
    iconUrl: '/img/main/main-gentoo-agent.png',
  },
  '/test/agent/custom': {
          title: t('sidebar.designMode'),
          iconUrl: '/img/main/main-designmode.png',
  },
  '/test/dashboard': {
          title: t('sidebar.dashboard'),
          iconUrl: '/img/main/main-dashboard.png',
  },
  '/test/analytics': {
          title: t('sidebar.analytics'),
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
  '/test/tutorial': {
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