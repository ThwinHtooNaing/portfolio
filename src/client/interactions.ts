import { menus, preferences } from './preferences.ts'
import { navigation } from './navigation.ts'
import { heroMotion } from './hero.ts'
import { stories } from './stories.ts'
import { previews } from './previews.ts'

// Each navigation creates a fresh document. Keep listeners alive for bfcache restores.
menus()
preferences()
navigation()
heroMotion()
stories()
previews()
