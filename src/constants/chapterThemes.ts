export interface ChapterPastelTheme {
  accentHex: string
  badgeBgLight: string
  badgeBgNight: string
  softGradLight: string
  softGradNight: string
  ringColor: string
  iconSymbol: string
}

export const CHAPTER_THEMES: Record<number, ChapterPastelTheme> = {
  1: {
    accentHex: '#EB86A8',
    badgeBgLight: 'rgba(255, 234, 242, 0.9)',
    badgeBgNight: 'rgba(235, 134, 168, 0.2)',
    softGradLight: 'linear-gradient(135deg, rgba(255, 241, 247, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(72, 46, 68, 0.65), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(235, 134, 168, 0.35)',
    iconSymbol: '회',
  },
  2: {
    accentHex: '#B5A8E6',
    badgeBgLight: 'rgba(241, 237, 255, 0.95)',
    badgeBgNight: 'rgba(181, 168, 230, 0.22)',
    softGradLight: 'linear-gradient(135deg, rgba(244, 240, 255, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(56, 48, 86, 0.68), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(181, 168, 230, 0.4)',
    iconSymbol: '높',
  },
  3: {
    accentHex: '#7DB9F0',
    badgeBgLight: 'rgba(232, 245, 255, 0.95)',
    badgeBgNight: 'rgba(125, 185, 240, 0.22)',
    softGradLight: 'linear-gradient(135deg, rgba(237, 247, 255, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(40, 56, 82, 0.68), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(125, 185, 240, 0.38)',
    iconSymbol: '대',
  },
  4: {
    accentHex: '#6CC4A1',
    badgeBgLight: 'rgba(230, 249, 241, 0.95)',
    badgeBgNight: 'rgba(108, 196, 161, 0.2)',
    softGradLight: 'linear-gradient(135deg, rgba(236, 251, 245, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(36, 62, 60, 0.65), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(108, 196, 161, 0.38)',
    iconSymbol: '추',
  },
  5: {
    accentHex: '#F0A28A',
    badgeBgLight: 'rgba(255, 241, 234, 0.95)',
    badgeBgNight: 'rgba(240, 162, 138, 0.2)',
    softGradLight: 'linear-gradient(135deg, rgba(255, 244, 238, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(72, 50, 54, 0.65), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(240, 162, 138, 0.38)',
    iconSymbol: '조',
  },
  6: {
    accentHex: '#C99AE2',
    badgeBgLight: 'rgba(249, 238, 255, 0.95)',
    badgeBgNight: 'rgba(201, 154, 226, 0.22)',
    softGradLight: 'linear-gradient(135deg, rgba(250, 241, 255, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(64, 46, 80, 0.66), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(201, 154, 226, 0.38)',
    iconSymbol: '인',
  },
  7: {
    accentHex: '#7BC2D6',
    badgeBgLight: 'rgba(232, 248, 252, 0.95)',
    badgeBgNight: 'rgba(123, 194, 214, 0.2)',
    softGradLight: 'linear-gradient(135deg, rgba(236, 250, 253, 0.92), rgba(255, 255, 255, 0.8))',
    softGradNight: 'linear-gradient(135deg, rgba(38, 60, 72, 0.66), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(123, 194, 214, 0.38)',
    iconSymbol: '이',
  },
  8: {
    accentHex: '#E597B8',
    badgeBgLight: 'rgba(255, 238, 246, 0.95)',
    badgeBgNight: 'rgba(229, 151, 184, 0.22)',
    softGradLight: 'linear-gradient(135deg, rgba(255, 242, 249, 0.92), rgba(246, 242, 255, 0.82))',
    softGradNight: 'linear-gradient(135deg, rgba(68, 45, 72, 0.66), rgba(39, 34, 58, 0.82))',
    ringColor: 'rgba(229, 151, 184, 0.38)',
    iconSymbol: '선',
  },
}
