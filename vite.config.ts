import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  // Cache the large catalogs independently. Keep the portable HTML in one piece.
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: mode === 'standalone' ? false : {
          groups: [
            { name: 'ratings', test: /ratings\.csv\?raw/ },
            { name: 'studies', test: /evidence\.csv\?raw/ },
            { name: 'pair-coverage', test: /pair_coverage\.csv\?raw/ },
          ],
        },
      },
    },
  },
}))
