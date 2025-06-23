
export const tutorialDataShopify = [
    {
        stepId: 1,
        stepTitle: 'Training your store data...',
        stepSubText: 'This process typically takes 1 to 2 hours, but if you have a large amount of product data, it may take up to 24 hours. You will receive an email notification once Gentoo has finished training.',
        exploreCta: 'Explore the Console',
        skipCtaVisible: false,
    },
    {
        stepId: 2,
        stepTitle: 'Customize Gentoo to match your brand',
        stepSubText: 'Easily customize the colors, profile, carousel, welcome message, prompt suggestions and other elements customers will see — just the way you want.',
        exploreCta: 'Start Customizing',
        skipCtaVisible: false,
    },
    {
        stepId: 3,
        stepTitle: 'Turn Gentoo into your dedicated store concierge',
        stepSubText: 'Set up the guidlines to help Gentoo serve as a true concierge for your store.It will instantly learn from your input and tailor its responses accordingly.',
        exploreCta: 'Set up Guidelines',
        skipCtaVisible: true,
    },
    {
        stepId: 4,
        stepTitle: 'Activate the Gentoo on your store',
        stepSubText: 'To make Gentoo visible to visitors on your store, go to Settings to finish the setup.',
        exploreCta: 'Complete Gentoo Setup',
        skipCtaVisible: false,
    }, 
]

export const tutorialDataCafe24 = [
    {
        stepId: 1,
        stepTitle: '데이터 연동하기',
        stepSubText: '젠투가 데이터를 학습하고 있습니다.학습에는 1-2 영업일이 소요되며, 젠투 에이전트의 학습이 완료되면 이메일로 안내드리겠습니다.',
        exploreCta: '콘솔 둘러보기',
        exploreCtaRoute: '/home?mode=agent',
        skipCtaVisible: false,
    },
    {
        stepId: 2,
        stepTitle: '젠투를 내 쇼핑몰 전담 직원으로 키우기',
        stepSubText: '젠투가 내 쇼핑몰의 점원 역할을 잘 수행할 수 있도록, 기본 설정과 가이드라인을 등록해 주세요. 등록한 내용은 젠투 에이전트가 즉시 학습해 대화에 반영합니다.',
        exploreCta: '가이드라인 설정하기',
        exploreCtaRoute: '/home?mode=agent',
        skipCtaVisible: true,
    },
    {
        stepId: 3,
        stepTitle: '젠투 커스터마이징 및 배포하기',
        stepSubText: '우리 브랜드에 맞게 젠투의 색상, 캐러셀, 시작 문구, 예시 버튼 등을 자유롭게 설정해보세요. 설정을 마친 후 배포 버튼을 누르면, 쇼핑몰에 젠투가 적용되고 24시간 고객 응대가 시작됩니다.',
        exploreCta: '젠투 배포하기',
        exploreCtaRoute: '/home/agent/custom/:partnerId',
        skipCtaVisible: false,
    },
]