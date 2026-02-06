// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

// 虚拟歌手索引站主题
const vocaloidTheme = {
  dark: false,
  colors: {
    background: '#fef7ff',
    surface: '#fef7ff',
    primary: '#7c3aed',
    'primary-darken-1': '#6d28d9',
    'primary-lighten-1': '#8b5cf6',
    secondary: '#625b71',
    'secondary-darken-1': '#4a4458',
    'secondary-lighten-1': '#7a7289',
    error: '#ba1a1a',
    info: '#006a6a',
    success: '#0d904f',
    warning: '#e65100',
    'on-primary': '#ffffff',
    'on-secondary': '#ffffff',
    'on-surface': '#1d1b20',
    'on-surface-variant': '#49454f',
    'on-background': '#1d1b20',
    'on-error': '#ffffff',
    'on-info': '#ffffff',
    'on-success': '#ffffff',
    'on-warning': '#ffffff'
  }
}

export default createVuetify({
  theme: {
    defaultTheme: 'vocaloidTheme',
    themes: {
      vocaloidTheme
    }
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi
    }
  },
  defaults: {
    VBtn: {
      rounded: 'lg',
      variant: 'flat'
    },
    VCard: {
      rounded: 'lg',
      variant: 'flat'
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable'
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable'
    },
    VTextarea: {
      variant: 'outlined',
      density: 'comfortable'
    }
  }
})