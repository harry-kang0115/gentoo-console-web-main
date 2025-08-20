/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'not-to-node_modules',
      severity: 'error',
      from: { path: '^src' },
      to:   { path: 'node_modules' }
    }
  ],
  options: {
    // -------- 범위 & 분석 옵션 --------
    doNotFollow: { path: 'node_modules' },
    tsConfig: {
      fileName: './tsconfig.json' // ← alias 추적을 위해 반드시 필요
    },
    exclude: 'node_modules|\\.test\\.|\\.stories\\.|^src/i18n\\.|^src/hooks/usePostHogTracking.js|^src/reportWebVitals.js',
    tsPreCompilationDeps: true,
    combinedDependencies: true,          // ✅ options 루트에만

    // -------- 리포터 옵션 --------
    reporterOptions: {
      dot: {
        collapsePattern: 'node_modules/[^/]+'
      }
    }
  }
};
