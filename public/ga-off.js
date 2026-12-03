// Served in place of /ga-gate.js (via a vercel.json rewrite on /ga.js) when
// Vercel geolocates the visitor to Singapore. Nearly all Singapore traffic was
// datacenter headless Chrome (Direct, 0% engaged), so GA never loads for it.
// The app's analytics helper calls window.gtag?.(), so leaving it undefined is safe.
