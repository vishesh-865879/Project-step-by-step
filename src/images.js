// Photos live in /public/images as photo-1.jpg ... photo-8.jpg (made by scripts/prepare-assets.mjs).
// To change which photo appears where, just change the numbers below. Edit the alt text once you know what each photo shows.
const photo = (n, alt = '') => ({ src: `/images/photo-${n}.jpg`, alt })
export const images = {
  hero: photo(1, 'A moment from a Step By Step community session'),
  mind: photo(2, 'A moment from a Step By Step community session'),
  learn: photo(3, 'A moment from a Step By Step community session'),
  join: photo(4, 'A moment from a Step By Step community session'),
  resources: photo(5, ''),
}
// Photos shown in the "Moments from the ground" gallery on the home page.
export const moments = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => photo(n))
